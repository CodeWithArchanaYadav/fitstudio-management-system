package com.fitstudio.service;

import com.fitstudio.dto.OrderRequest;
import com.fitstudio.dto.PaymentVerificationRequest;
import com.fitstudio.model.Member;
import com.fitstudio.model.Payment;
import com.fitstudio.repository.PaymentRepository;
import com.fitstudio.repository.Repositories.MemberRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import jakarta.annotation.PostConstruct;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private RazorpayClient razorpayClient;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private MemberRepository memberRepository;

    @PostConstruct
    public void init() {
        try {
            this.razorpayClient = new RazorpayClient(keyId, keySecret);
        } catch (Exception e) {
            System.err.println("Failed to initialize Razorpay client: " + e.getMessage());
        }
    }

    // 1. Create order on Razorpay
    public Order createOrder(OrderRequest orderRequest) throws Exception {
        JSONObject options = new JSONObject();
        options.put("amount", orderRequest.getAmount()); // amount in smallest currency unit (paise)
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

    // 3. Save successful payment to database with live user, actual amount, fresh timestamp, and unique invoice
    public void saveSuccessfulPayment(PaymentVerificationRequest request, String username) {
        try {
            if (username == null || username.isBlank() || username.equalsIgnoreCase("Guest")) {
                throw new IllegalArgumentException("Authenticated user identifier is required to save payment.");
            }

            String activeUser = username.trim();
            Payment payment = new Payment();

            payment.setUsername(activeUser);
            payment.setAmount(BigDecimal.valueOf(request.getAmount()));
            payment.setPlanName(
                    (request.getPlanName() != null && !request.getPlanName().isBlank())
                            ? request.getPlanName().trim()
                            : "Membership Plan"
            );
            payment.setStatus(
                    (request.getStatus() != null && !request.getStatus().isBlank())
                            ? request.getStatus().trim()
                            : "Success"
            );
            payment.setPaymentMethod("Razorpay");

            payment.setRazorpayOrderId(request.getRazorpayOrderId());
            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setRazorpaySignature(request.getRazorpaySignature());

            // Fresh timestamp and unique invoice number for every transaction
            payment.setPaymentDate(LocalDateTime.now());
            payment.setInvoiceNumber(generateUniqueInvoice());

            // Link memberId if a matching member record exists for this user
            findMemberByIdentifier(activeUser).ifPresent(member -> payment.setMemberId(member.getId()));

            paymentRepository.save(payment);
            System.out.println(
                    ">>> Saved payment | user=" + activeUser +
                    " | amount=" + payment.getAmount() +
                    " | invoice=" + payment.getInvoiceNumber() +
                    " | date=" + payment.getPaymentDate()
            );
        } catch (Exception e) {
            System.err.println(">>> Error in saveSuccessfulPayment: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error saving payment: " + e.getMessage());
        }
    }

    // 4. Fetch payment history strictly for the requested/authenticated user
    public List<Payment> getPaymentsForUser(String username) {
        if (username == null || username.isBlank() || username.equalsIgnoreCase("Guest")) {
            return Collections.emptyList();
        }

        String normalizedUser = username.trim();
        Long matchedMemberId = findMemberByIdentifier(normalizedUser)
                .map(Member::getId)
                .orElse(null);

        return paymentRepository.findAll().stream()
                .filter(p -> {
                    boolean usernameMatches = p.getUsername() != null
                            && p.getUsername().trim().equalsIgnoreCase(normalizedUser);
                    boolean memberIdMatches = matchedMemberId != null
                            && p.getMemberId() != null
                            && p.getMemberId().equals(matchedMemberId);
                    return usernameMatches || memberIdMatches;
                })
                .sorted(Comparator.comparing(
                        Payment::getPaymentDate,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .toList();
    }

    private Optional<Member> findMemberByIdentifier(String identifier) {
        if (memberRepository == null || identifier == null || identifier.isBlank()) {
            return Optional.empty();
        }
        try {
            String target = identifier.trim();
            return memberRepository.findAll().stream()
                    .filter(m -> (m.getEmail() != null && m.getEmail().trim().equalsIgnoreCase(target))
                            || (m.getName() != null && m.getName().trim().equalsIgnoreCase(target)))
                    .findFirst();
        } catch (Exception lookupEx) {
            System.err.println("Non-critical member lookup warning: " + lookupEx.getMessage());
            return Optional.empty();
        }
    }

    private String generateUniqueInvoice() {
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "INV-" + System.currentTimeMillis() + "-" + suffix;
    }
}