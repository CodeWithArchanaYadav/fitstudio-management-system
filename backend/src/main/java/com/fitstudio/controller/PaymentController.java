package com.fitstudio.controller;

import com.fitstudio.dto.OrderRequest;
import com.fitstudio.dto.PaymentVerificationRequest;
import com.fitstudio.model.Payment;
import com.fitstudio.repository.PaymentRepository;
import com.fitstudio.service.PaymentService;
import com.razorpay.Order;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
<<<<<<< HEAD
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:3000") // Adjust port if your React app runs on a different port
=======
@RequestMapping({"/api/payment", "/api/payments"}) // Handles both singular and plural paths
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"}, allowCredentials = "true")
>>>>>>> 9a35a3a (Fix front-desk payment POST endpoint and add PDF receipt download)
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private PaymentRepository paymentRepository;

    // 1. Endpoint to create a Razorpay order
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest orderRequest) {
        try {
            Order order = paymentService.createOrder(orderRequest);
            return ResponseEntity.ok(order.toString());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Something went wrong: " + e.getMessage()));
        }
    }

    // 2. Endpoint to verify payment signature and save to database
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerificationRequest request, Principal principal) {
        boolean isVerified = paymentService.verifyPaymentSignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature()
        );

        if (isVerified) {
            try {
                String username = (principal != null) ? principal.getName() : "Guest";
                paymentService.saveSuccessfulPayment(request, username);
            } catch (Exception ex) {
                System.err.println("Error saving payment to DB: " + ex.getMessage());
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("status", "error", "message", "Payment verified but failed to save to database: " + ex.getMessage()));
            }

            return ResponseEntity.ok(Map.of("status", "success", "message", "Payment verified and saved successfully!"));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("status", "failure", "message", "Invalid payment signature!"));
        }
    }

    // 3. Endpoint to record manual front-desk payments (Resolves HTTP 405 Method Not Allowed)
    @PostMapping
    public ResponseEntity<?> recordFrontDeskPayment(@RequestBody Payment payment, Principal principal) {
        try {
            String username = (principal != null) ? principal.getName() : "Receptionist";
            
            if (payment.getUsername() == null || payment.getUsername().isBlank()) {
                payment.setUsername(username);
            }
            if (payment.getPaymentMethod() == null || payment.getPaymentMethod().isBlank()) {
                payment.setPaymentMethod("Cash (Front Desk)");
            }
            if (payment.getStatus() == null || payment.getStatus().isBlank()) {
                payment.setStatus("Success");
            }
            if (payment.getInvoiceNumber() == null || payment.getInvoiceNumber().isBlank()) {
                payment.setInvoiceNumber("INV-" + System.currentTimeMillis());
            }
            if (payment.getPaymentDate() == null) {
                payment.setPaymentDate(LocalDateTime.now());
            }

            Payment saved = paymentRepository.save(payment);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            System.err.println("Error recording front-desk payment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", "Failed to record payment: " + e.getMessage()));
        }
    }

    // 4. Endpoint to fetch payment history
    @GetMapping
    public ResponseEntity<List<Payment>> getPaymentHistory(Principal principal) {
        try {
            String username = (principal != null) ? principal.getName() : null;
            List<Payment> history = paymentService.getPaymentsForUser(username);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}