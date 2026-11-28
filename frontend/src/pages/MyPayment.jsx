import React, { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MyPayment = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Retrieve logged-in user email/username from localStorage or fallback
  const username = localStorage.getItem('userEmail') || localStorage.getItem('username') || 'ananya@gmail.com';

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:6967/api/payment/history?username=${encodeURIComponent(username)}`);
      setPayments(response.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching payment history:', err);
      setError('Failed to load payment records. Please verify your backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const downloadReceiptPDF = (payment) => {
    const doc = new jsPDF();

    // Header Branding
    doc.setFillColor(29, 78, 216); // Blue header
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FITSTUDIO GYM & FITNESS', 14, 22);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Payment Receipt', 155, 22);

    // Reset text color for body
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE DETAILS', 14, 48);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const formattedDate = payment.paymentDate
      ? new Date(payment.paymentDate).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : new Date().toLocaleDateString('en-IN');

    doc.text(`Invoice Number: ${payment.invoiceNumber || `INV-${payment.id}`}`, 14, 56);
    doc.text(`Date & Time: ${formattedDate}`, 14, 63);
    doc.text(`Member Account: ${payment.username || username}`, 14, 70);
    doc.text(`Razorpay Payment ID: ${payment.razorpayPaymentId || 'N/A'}`, 14, 77);
    doc.text(`Order ID: ${payment.razorpayOrderId || 'N/A'}`, 14, 84);

    // Transaction Summary Table
    autoTable(doc, {
      startY: 94,
      head: [['Description', 'Payment Mode', 'Status', 'Amount (INR)']],
      body: [
        [
          payment.planName || 'Membership Fee',
          payment.paymentMethod || 'Razorpay',
          (payment.status || 'SUCCESS').toUpperCase(),
          `Rs. ${Number(payment.amount || 0).toLocaleString('en-IN')}`,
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
    const fileName = `${payment.invoiceNumber || 'FitStudio_Receipt'}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payment History & Invoices</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review past membership fees, invoices, and download official payment receipts in Indian Rupees (₹)
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Billing Transactions</h2>
            <p className="text-xs text-gray-500">Official record of payments processed via Razorpay</p>
          </div>
          <button
            onClick={fetchPayments}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition"
          >
            Refresh Records
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500 text-sm">Loading payment records...</div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-gray-500 text-sm">
            No payment records found for your account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th className="py-3.5 px-6 font-semibold">Invoice #</th>
                  <th className="py-3.5 px-6 font-semibold">Date & Time</th>
                  <th className="py-3.5 px-6 font-semibold">Description</th>
                  <th className="py-3.5 px-6 font-semibold">Amount (₹)</th>
                  <th className="py-3.5 px-6 font-semibold">Payment Mode</th>
                  <th className="py-3.5 px-6 font-semibold">Status</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {payments.map((payment) => (
                  <tr key={payment.id || payment.invoiceNumber} className="hover:bg-gray-50 transition">
                    <td className="py-4 px-6 font-semibold text-gray-900">
                      {payment.invoiceNumber || `INV-${payment.id}`}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Recent'}
                    </td>
                    <td className="py-4 px-6 text-gray-700">{payment.planName || 'Membership Fee'}</td>
                    <td className="py-4 px-6 font-semibold text-blue-600">
                      ₹{Number(payment.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 text-gray-700">{payment.paymentMethod || 'Razorpay'}</td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                        {(payment.status || 'SUCCESS').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => downloadReceiptPDF(payment)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-blue-600 hover:text-white rounded-md border border-gray-300 hover:border-blue-600 transition"
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPayment;