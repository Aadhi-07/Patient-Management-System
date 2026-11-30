import Loader from '../Loader';
import StatusBadge from '../StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

export default function BillDetails({ bill, loading }) {
  if (loading || !bill) return <Loader />;
  return (
    <>
      <table className="details">
        <tbody>
          <tr><th>Bill ID</th><td>{bill.id}</td></tr>
          <tr><th>Patient</th><td>{bill.patient?.name}</td></tr>
          <tr><th>Description</th><td>{bill.description}</td></tr>
          <tr><th>Amount</th><td>{formatCurrency(bill.amount)}</td></tr>
          <tr><th>Tax</th><td>{formatCurrency(bill.tax)}</td></tr>
          <tr><th>Total</th><td><strong>{formatCurrency(bill.totalAmount)}</strong></td></tr>
          <tr><th>Status</th><td><StatusBadge status={bill.paymentStatus} /></td></tr>
          <tr><th>Created</th><td>{formatDate(bill.createdAt)}</td></tr>
        </tbody>
      </table>

      <h4>Payment Details</h4>
      {bill.payments?.length ? (
        <table>
          <thead>
            <tr><th>ID</th><th>Order ID</th><th>Payment ID</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {bill.payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.razorpayOrderId}</td>
                <td>{p.razorpayPaymentId || '-'}</td>
                <td><StatusBadge status={p.paymentStatus} /></td>
                <td>{formatDate(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">No payment attempts yet.</p>
      )}
    </>
  );
}