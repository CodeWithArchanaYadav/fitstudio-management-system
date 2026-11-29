package com.fitstudio.service;

import com.fitstudio.dto.OrderRequest;
import com.fitstudio.dto.PaymentVerificationRequest;
import com.fitstudio.model.Payment;
import com.fitstudio.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
// import jakarta.annotation.PostConstruct;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fitstudio.repository.Repositories.MemberRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    /* @Value("${razorpay.key.id}")
    private String keyId;

    public PaymentService(
            @Value("${RAZORPAY_KEY_ID:rzp_test_dummy123}") String keyId,
            @Value("${RAZORPAY_KEY_SECRET:dummySecretKey123}") String keySecret) {
        this.keyId = keyId;
        this.keySecret = keySecret;
    } */

 private final String keyId;
    private final String keySecret;

    private final RazorpayClient razorpayClient;

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;

    @Autowired
    public PaymentService(
            @Value("${razorpay.key.id:${RAZORPAY_KEY_ID:rzp_test_dummy123}}")
            String keyId,

            @Value("${razorpay.key.secret:${RAZORPAY_KEY_SECRET:dummySecretKey123}}")
            String keySecret,

            PaymentRepository paymentRepository,
            MemberRepository memberRepository) throws Exception {

        this.keyId = keyId;
        this.keySecret = keySecret;

        this.paymentRepository = paymentRepository;
        this.memberRepository = memberRepository;

        this.razorpayClient = new RazorpayClient(keyId, keySecret);
    }

    // 1. Create order on Razorpay
    public Order createOrder(OrderRequest orderRequest) throws Exception {
        JSONObject options = new JSONObject();
        options.put("amount", orderRequest.getAmount()); // amount in the smallest currency unit (paise)
        options.put("currency", orderRequest.getCurrency());
        options.put("receipt", "txn_" + System.currentTimeMillis());

        return razorpayClient.orders.create(options);
    }

    // 2. Verify Razorpay signature
    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        try {
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", orderId);
            attributes.put("razorpay_payment_id", paymentId);
            attributes.put("razorpay_signature", signature);

            return Utils.verifyPaymentSignature(attributes, keySecret);
        } catch (Exception e) {
            System.err.println("Signature verification failed: " + e.getMessage());
            return false;
        }
    }

    // 3. Save successful payment to database
    public void saveSuccessfulPayment(PaymentVerificationRequest request, String username) {
        try {
            Payment payment = new Payment();
            payment.setRazorpayOrderId(request.getRazorpayOrderId());
            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setRazorpaySignature(request.getRazorpaySignature());
            
            payment.setAmount(BigDecimal.valueOf(request.getAmount()));
            payment.setPlanName(request.getPlanName() != null ? request.getPlanName() : "Membership Plan");
            payment.setStatus(request.getStatus() != null ? request.getStatus() : "Success");
            
            // Set payment method to prevent null constraint errors
            payment.setPaymentMethod("Razorpay");

            // Dynamically assign active user or fallback gracefully
            String activeUser = (username != null && !username.isBlank()) ? username : "Authenticated Member";
            payment.setUsername(activeUser);
            
            payment.setPaymentDate(LocalDateTime.now());
            payment.setInvoiceNumber("INV-" + System.currentTimeMillis());

            // Safely attempt to link member ID
            try {
                if (memberRepository != null && activeUser != null) {
                    Long memberId = memberRepository.findAll().stream()
                        .filter(m -> (m.getEmail() != null && m.getEmail().equalsIgnoreCase(activeUser)) || 
                                     (m.getName() != null && m.getName().equalsIgnoreCase(activeUser)))
                        .map(com.fitstudio.model.Member::getId)
                        .findFirst()
                        .orElse(null);

                    if (memberId != null) {
                        payment.setMemberId(memberId);
                    }
                }
            } catch (Exception lookupEx) {
                System.err.println("Non-critical member lookup warning: " + lookupEx.getMessage());
            }

            // Save payment record
            paymentRepository.save(payment);
            System.out.println(">>> Payment successfully saved and verified!");

        } catch (Exception e) {
            System.err.println(">>> Error in saveSuccessfulPayment: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error saving payment: " + e.getMessage());
        }
    }

    // 4. Fetch payment history for a user (Inclusive Fallback)
    public List<Payment> getPaymentsForUser(String username) {
        List<Payment> allPayments = paymentRepository.findAll();
        
        // If no records or guest, return everything
        if (username == null || username.equalsIgnoreCase("Guest") || username.isBlank()) {
            return allPayments;
        }

        // Filter payments matching the username/email
        List<Payment> userPayments = allPayments.stream()
                .filter(p -> (p.getUsername() != null && p.getUsername().equalsIgnoreCase(username)) ||
                             (p.getMemberId() != null))
                .toList();

        // Fallback: if filtering yields 0 results but table has records, return all so it displays immediately
        if (userPayments.isEmpty() && !allPayments.isEmpty()) {
            return allPayments;
        }

        return userPayments;
    }
}