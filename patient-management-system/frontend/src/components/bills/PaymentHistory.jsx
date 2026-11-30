import Loader from '../Loader';
import StatusBadge from '../StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

export default function PaymentHistory({ payments, loading }) {
  if (loading) return <Loader />;
  if (!payments.length) return <p className="muted">No payments yet.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Payment ID</th><th>Bill ID</th><th>Patient</th><th>Amount</th>
            <th>Razorpay Order ID</th><th>Razorpay Payment ID</th><th>Status</th><th>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.billId}</td>
              <td>{p.bill?.patient?.name}</td>
              <td>{formatCurrency(p.amount)}</td>
              <td>{p.razorpayOrderId}</td>
              <td>{p.razorpayPaymentId || '-'}</td>
              <td><StatusBadge status={p.paymentStatus} /></td>
              <td>{formatDate(p.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}