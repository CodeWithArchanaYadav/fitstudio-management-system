import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/** Helper to format ISO date string */
function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    return iso;
  }
}

/**
- MemberPayments Page
- Dedicated view of the member's payment transactions, receipts, and invoices.
- Shows prices in Indian Rupees (₹).
- Connected to live backend /api/payments.
- Accessible at /member/payments under DashboardLayout.
 */
function MemberPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorNotice, setErrorNotice] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      const res = await api.getPayments();
      if (cancelled) return;

      if (res.success && Array.isArray(res.data)) {
        setPayments(res.data);
      } else if (res.status === 0) {
        setErrorNotice('Cannot connect to payment service. Please ensure the backend server is active.');
      }
      setLoading(false);
    };

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, []);

  const downloadReceiptPDF = (pay) => {
    const doc = new jsPDF();

    // Header Branding Background
    doc.setFillColor(29, 78, 216);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FITSTUDIO GYM & FITNESS', 14, 22);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Payment Receipt', 150, 22);

    // Invoice Details Section
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE DETAILS', 14, 48);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const formattedDate = formatDateTime(pay.paymentDate);

    doc.text(`Invoice Number: ${pay.invoiceNumber || `INV-${pay.id}`}`, 14, 56);
    doc.text(`Date & Time: ${formattedDate}`, 14, 63);
    doc.text(`Member Account: ${pay.username || localStorage.getItem('userEmail') || 'Authenticated Member'}`, 14, 70);
    doc.text(`Razorpay Payment ID: ${pay.razorpayPaymentId || 'N/A'}`, 14, 77);

    // Transaction Summary Table
    autoTable(doc, {
      startY: 86,
      head: [['Description', 'Payment Mode', 'Status', 'Amount (INR)']],
      body: [
        [
          pay.notes || 'Membership Fee',
          pay.paymentMethod || 'Razorpay',
          (pay.status || 'SUCCESS').toUpperCase(),
          `Rs. ${Number(pay.amount || 0).toLocaleString('en-IN')}`,
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 5 },
    });

    // Footer Note
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text('Thank you for training with FitStudio! This is a computer-generated receipt.', 14, finalY);

    // Save PDF
    doc.save(`${pay.invoiceNumber || 'FitStudio_Receipt'}.pdf`);
  };

  return (
    <div>
      <div className="flex-between mb-2">
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text)' }}>
            Payment History & Invoices
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            Review past membership fees, invoices, and download official payment receipts in Indian Rupees (₹)
          </p>
        </div>
      </div>

      {errorNotice && (
        <div className="notice-box notice-error mb-3">
          {errorNotice}
        </div>
      )}

      {/* Member Navigation Tabs */}
      <div className="card mb-3" style={{ padding: '0.85rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: '0.5rem' }}>
            Member Pages:
          </span>
          <Link to="/member/dashboard" className="btn btn-secondary btn-sm">
            Dashboard
          </Link>
          <Link to="/member/profile" className="btn btn-secondary btn-sm">
            My Profile
          </Link>
          <Link to="/member/workouts" className="btn btn-secondary btn-sm">
            My Workouts
          </Link>
          <Link to="/member/membership" className="btn btn-secondary btn-sm">
            My Membership
          </Link>
          <Link to="/member/payments" className="btn btn-primary btn-sm">
            My Payments
          </Link>
        </div>
      </div>

      {/* Transactions Table Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Billing Transactions</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
              Official record of payments processed in Indian Rupees (₹)
            </p>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date & Time</th>
                <th>Description</th>
                <th>Amount (₹)</th>
                <th>Payment Mode</th>
                <th>Status</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? (
                payments.map((pay) => (
                  <tr key={pay.id || pay.invoiceNumber}>
                    <td style={{ fontWeight: 600 }}>{pay.invoiceNumber}</td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{formatDateTime(pay.paymentDate)}</td>
                    <td>{pay.notes || 'Membership Fee'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      ₹{Number(pay.amount).toLocaleString('en-IN')}
                    </td>
                    <td>{pay.paymentMethod}</td>
                    <td>
                      <span className="badge badge-green">{pay.status || 'Paid'}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => downloadReceiptPDF(pay)}
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2.5rem' }}>
                    {loading ? 'Loading payment transactions…' : 'No payment records found for your account.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MemberPayments;