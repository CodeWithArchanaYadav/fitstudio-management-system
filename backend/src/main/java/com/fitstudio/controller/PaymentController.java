package com.fitstudio.controller;

import com.fitstudio.dto.OrderRequest;
import com.fitstudio.dto.PaymentVerificationRequest;
import com.fitstudio.model.Payment;
import com.fitstudio.service.PaymentService;
import com.razorpay.Order;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/payment", "/api/payments"})
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest orderRequest) {
        try {
            Order order = paymentService.createOrder(orderRequest);
            return ResponseEntity.ok(order.toString());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to create Razorpay order: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerificationRequest request, Principal principal) {
        boolean isVerified = paymentService.verifyPaymentSignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature()
        );

        if (!isVerified) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("status", "failure", "message", "Invalid payment signature!"));
        }

        try {
            String liveUser = (principal != null && principal.getName() != null && !principal.getName().isBlank())
                    ? principal.getName().trim()
                    : null;

            if (liveUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("status", "error", "message", "Authenticated user is required to save payment."));
            }

            paymentService.saveSuccessfulPayment(request, liveUser);
            return ResponseEntity.ok(Map.of("status", "success", "message", "Payment verified and saved successfully!"));
        } catch (Exception ex) {
            System.err.println("Error saving payment to DB: " + ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", "Payment verified but failed to save to database: " + ex.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getPaymentHistory(Principal principal) {
        try {
            String liveUser = (principal != null && principal.getName() != null && !principal.getName().isBlank())
                    ? principal.getName().trim()
                    : null;

            if (liveUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            List<Payment> history = paymentService.getPaymentsForUser(liveUser);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}