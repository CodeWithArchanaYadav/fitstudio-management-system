package com.fitstudio.dto;

public class PaymentVerificationRequest {
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private double amount;
    private String planName;
    private String status;

    // Getters
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public String getRazorpaySignature() { return razorpaySignature; }
    public double getAmount() { return amount; }
    public String getPlanName() { return planName; }
    public String getStatus() { return status; }

    // Setters
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }
    public void setRazorpayPaymentId(String razorpayPaymentId) { this.razorpayPaymentId = razorpayPaymentId; }
    public void setRazorpaySignature(String razorpaySignature) { this.razorpaySignature = razorpaySignature; }
    public void setAmount(double amount) { this.amount = amount; }
    public void setPlanName(String planName) { this.planName = planName; }
    public void setStatus(String status) { this.status = status; }
}