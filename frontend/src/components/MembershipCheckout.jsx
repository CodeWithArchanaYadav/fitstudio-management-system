import React, { useState } from 'react';
import api, { session } from "../services/api";

export default function MembershipCheckout() {
  const [loading, setLoading] = useState(false);

  const handlePayment = async (planAmount, planName) => {
    if (loading) return;

    try {
      setLoading(true);

      const currentUser = session.getUser();
      const token = session.getToken();

      if (!token || !currentUser) {
        alert('Please log in first before completing a membership payment.');
        return;
      }

      if (!window.Razorpay) {
        alert('Razorpay SDK failed to load. Please refresh the page and try again.');
        return;
      }

      // 1. Always create a fresh Razorpay order for this payment attempt
      const orderRes = await api.createPaymentOrder({
        amount: Math.round(Number(planAmount) * 100), // Amount in paise
        currency: 'INR',
        planName,
      });

      if (!orderRes.success || !orderRes.data) {
        alert(orderRes.error || 'Could not create payment order.');
        return;
      }

      const orderData =
        typeof orderRes.data === 'string' ? JSON.parse(orderRes.data) : orderRes.data;

      // 2. Configure Razorpay Checkout Options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'FitStudio',
        description: `${planName} Membership`,
        order_id: orderData.id,

        // 3. Handler triggered when Razorpay confirms payment success
        handler: async function (response) {
          const verifyRes = await api.verifyPayment({
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
            amount: Number(planAmount),
            planName,
            status: 'Success',
          });

          if (verifyRes.success) {
            alert('Payment Successful & Saved! Payment ID: ' + response.razorpay_payment_id);
            window.location.assign('/member/payments');
          } else {
            console.error('Failed to save payment to backend:', verifyRes.error);
            alert(
              'Payment succeeded on Razorpay (ID: ' +
                response.razorpay_payment_id +
                '), but failed to save to Payment History: ' +
                (verifyRes.error || 'Please check backend logs.')
            );
          }
        },
        prefill: {
          name: currentUser.name || 'Gym Member',
          email: currentUser.email || 'member@fitstudio.com',
          contact: '9876123450',
        },
        theme: {
          color: '#1f5a3f',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (resp) {
        alert(
          'Payment could not be completed: ' +
            (resp?.error?.description || 'Please try again with a fresh order.')
        );
      });
      paymentObject.open();
    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Could not start payment. Check if you are logged in or if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <h3 className="card-title" style={{ marginBottom: '1rem' }}>
        Choose Membership Plan & Pay
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}
      >
        <div
          style={{
            border: '1px solid var(--color-border)',
            padding: '1rem',
            borderRadius: '8px',
          }}
        >
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Basic Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            ₹1,500 / 30 Days
          </p>
          <button
            onClick={() => handlePayment(1500, 'Basic Plan')}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? 'Processing...' : 'Pay ₹1,500'}
          </button>
        </div>

        <div
          style={{
            border: '1px solid var(--color-border)',
            padding: '1rem',
            borderRadius: '8px',
          }}
        >
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Standard Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            ₹3,000 / 90 Days
          </p>
          <button
            onClick={() => handlePayment(3000, 'Standard Plan')}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? 'Processing...' : 'Pay ₹3,000'}
          </button>
        </div>

        <div
          style={{
            border: '1px solid var(--color-border)',
            padding: '1rem',
            borderRadius: '8px',
          }}
        >
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Premium Plan</h4>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            ₹5,000 / 180 Days
          </p>
          <button
            onClick={() => handlePayment(5000, 'Premium Plan')}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? 'Processing...' : 'Pay ₹5,000'}
          </button>
        </div>
      </div>
    </div>
  );
}