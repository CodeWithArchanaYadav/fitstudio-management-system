import React, { useState } from 'react';
import axios from 'axios';

export default function MembershipCheckout() {
  const [loading, setLoading] = useState(false);

  const handlePayment = async (planAmount, planName) => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      // 1. Create the order on your Spring Boot backend
      const orderResponse = await axios.post('http://localhost:6967/api/payment/create-order', {
        amount: planAmount * 100, // Amount in paise
        currency: "INR"
      }, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        }
      });

      const orderData = typeof orderResponse.data === 'string' 
        ? JSON.parse(orderResponse.data) 
        : orderResponse.data;

      // 2. Configure Razorpay Checkout Options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "FitStudio",
        description: `${planName} Membership`,
        order_id: orderData.id,
        
        // 3. Handler triggered when Razorpay confirms payment success
        handler: async function (response) {
          try {
            // Send payment confirmation details to your backend to save in database
            await axios.post('http://localhost:6967/api/payment/verify', {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
              amount: planAmount,
              planName: planName,
              status: "SUCCESS"
            }, {
              headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
              }
            });

            alert("Payment Successful & Saved! Payment ID: " + response.razorpay_payment_id);
            
            // Redirect to Payment History page to see the updated record
            window.location.href = "/member/payments";

          } catch (err) {
            console.error("Failed to save payment to backend:", err);
            alert("Payment succeeded on Razorpay (ID: " + response.razorpay_payment_id + "), but failed to save to Payment History. Check your backend /api/payment/verify endpoint.");
          }
        },
        prefill: {
          name: localStorage.getItem('userName') || "Gym Member",
          email: localStorage.getItem('userEmail') || "member@fitstudio.com",
          contact: "9876123450"
        },
        theme: {
          color: "#2563eb"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error("Error initiating payment:", error);
      alert("Could not start payment. Check if you are logged in or if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <h3 className="card-title" style={{ marginBottom: '1rem' }}>Choose Membership Plan & Pay</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        
        <div style={{ border: '1px solid var(--color-border)', padding: '1rem', borderRadius: '8px' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Basic Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>₹1,500 / 30 Days</p>
          <button 
            onClick={() => handlePayment(1500, "Basic Plan")}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? "Processing..." : "Pay ₹1,500"}
          </button>
        </div>

        <div style={{ border: '1px solid var(--color-border)', padding: '1rem', borderRadius: '8px' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Standard Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>₹3,000 / 90 Days</p>
          <button 
            onClick={() => handlePayment(3000, "Standard Plan")}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? "Processing..." : "Pay ₹3,000"}
          </button>
        </div>

        <div style={{ border: '1px solid var(--color-border)', padding: '1rem', borderRadius: '8px' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Premium Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>₹5,000 / 180 Days</p>
          <button 
            onClick={() => handlePayment(5000, "Premium Plan")}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? "Processing..." : "Pay ₹5,000"}
          </button>
        </div>

      </div>
    </div>
  );
}