package com.fitstudio.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Razorpay fields
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private String planName;
    private String status;
    private String username;

    // Receptionist / General fields
    private Long memberId;
    private BigDecimal amount;
    private String paymentMethod;
    private String notes;
    private String invoiceNumber; // <-- Added here
    private LocalDateTime paymentDate;

    // Getters
    public Long getId() { return id; }
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public String getRazorpaySignature() { return razorpaySignature; }
    public String getPlanName() { return planName; }
    public String getStatus() { return status; }
    public String getUsername() { return username; }
    
    public Long getMemberId() { return memberId; }
    public BigDecimal getAmount() { return amount; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getNotes() { return notes; }
    public String getInvoiceNumber() { return invoiceNumber; } // <-- Added getter here
    public LocalDateTime getPaymentDate() { return paymentDate; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }
    public void setRazorpayPaymentId(String razorpayPaymentId) { this.razorpayPaymentId = razorpayPaymentId; }
    public void setRazorpaySignature(String razorpaySignature) { this.razorpaySignature = razorpaySignature; }
    public void setPlanName(String planName) { this.planName = planName; }
    public void setStatus(String status) { this.status = status; }
    public void setUsername(String username) { this.username = username; }

    public void setMemberId(Long memberId) { this.memberId = memberId; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public void setNotes(String notes) { this.notes = notes; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; } // <-- Added setter here
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
}