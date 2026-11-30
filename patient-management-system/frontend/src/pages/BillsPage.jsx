import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearBillSaveError, createBill, deleteBill, fetchBillById, fetchBills, updateBill,
} from '../features/bills/billsSlice';
import { fetchPatients } from '../features/patients/patientsSlice';
import {
  createOrder, fetchPayments, reportPaymentStatus, resetPaymentStatus, verifyPayment,
} from '../features/payments/paymentsSlice';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';
import BillForm from '../components/bills/BillForm';
import BillDetails from '../components/bills/BillDetails';
import PaymentHistory from '../components/bills/PaymentHistory';
import { formatCurrency, formatDate } from '../utils/format';

export default function BillsPage() {
  const dispatch = useDispatch();
  const { items, selected, loading, saving, error, saveError } = useSelector((s) => s.bills);
  const patients = useSelector((s) => s.patients.items);
  const payment = useSelector((s) => s.payments);
  const [modal, setModal] = useState(null); // { type: 'form' | 'view' | 'delete', bill? }

  useEffect(() => {
    dispatch(fetchBills());
    dispatch(fetchPatients());
    dispatch(fetchPayments());
    return () => dispatch(resetPaymentStatus());
  }, [dispatch]);

  const refreshAll = () => {
    dispatch(fetchBills());
    dispatch(fetchPayments());
  };

  const openModal = (type, bill = null) => {
    dispatch(clearBillSaveError());
    setModal({ type, bill });
    if (type === 'view') dispatch(fetchBillById(bill.id));
  };
  const closeModal = () => setModal(null);

  const handleSave = async (data) => {
    const action = modal.bill ? updateBill({ id: modal.bill.id, data }) : createBill(data);
    const res = await dispatch(action);
    if (res.meta.requestStatus === 'fulfilled') {
      closeModal();
      refreshAll();
    }
  };

  const handleDelete = async () => {
    const res = await dispatch(deleteBill(modal.bill.id));
    if (res.meta.requestStatus === 'fulfilled') {
      closeModal();
      refreshAll();
    }
  };

  // ---------- Razorpay flow ----------
  const handlePay = async (bill) => {
    dispatch(resetPaymentStatus());

    // 1. ask backend to create order
    const orderRes = await dispatch(createOrder(bill.id));
    if (createOrder.rejected.match(orderRes)) return;
    const { orderId, amount, currency, keyId } = orderRes.payload;

    if (!window.Razorpay) {
      alert('Razorpay checkout failed to load. Check your internet connection.');
      return;
    }

    // 2. open checkout
    const rzp = new window.Razorpay({
      key: keyId,
      amount,
      currency,
      order_id: orderId,
      name: 'Patient Management System',
      description: bill.description,
      prefill: { name: bill.patient?.name, email: bill.patient?.email, contact: bill.patient?.phone },
      theme: { color: '#2563eb' },
      // 3. success -> send details to backend for signature verification
      handler: async (response) => {
        await dispatch(verifyPayment(response));
        refreshAll();
      },
      // user closed the popup without paying
      modal: {
        ondismiss: async () => {
          await dispatch(reportPaymentStatus({ razorpay_order_id: orderId, status: 'Cancelled' }));
          refreshAll();
        },
      },
    });

    rzp.on('payment.failed', async (resp) => {
      await dispatch(
        reportPaymentStatus({
          razorpay_order_id: orderId,
          status: 'Failed',
          reason: resp.error?.description || 'Payment failed',
        }),
      );
      refreshAll();
    });

    rzp.open();
  };

  const busy = payment.status === 'processing';

  return (
    <>
      <div className="between">
        <h1>Billing</h1>
        <button className="btn" onClick={() => openModal('form')}>+ Create Bill</button>
      </div>

      {payment.status === 'processing' && <ErrorMessage type="info" message="Processing payment..." />}
      {payment.status === 'success' && <ErrorMessage type="success" message="Payment successful. Bill marked as Paid." />}
      {payment.status === 'failed' && <ErrorMessage message={payment.error || 'Payment failed. Please try again.'} />}
      {payment.status === 'cancelled' && <ErrorMessage type="warn" message="Payment cancelled." />}

      <ErrorMessage message={error} />
      {loading && !modal ? (
        <Loader />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bill ID</th><th>Patient</th><th>Description</th><th>Amount</th><th>Tax</th>
                <th>Total</th><th>Status</th><th>Created</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.patient?.name}</td>
                  <td>{b.description}</td>
                  <td>{formatCurrency(b.amount)}</td>
                  <td>{formatCurrency(b.tax)}</td>
                  <td>{formatCurrency(b.totalAmount)}</td>
                  <td><StatusBadge status={b.paymentStatus} /></td>
                  <td>{formatDate(b.createdAt)}</td>
                  <td className="row-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => openModal('view', b)}>View</button>
                    {b.paymentStatus !== 'Paid' && (
                      <>
                        <button className="btn btn-sm" onClick={() => openModal('form', b)}>Edit</button>
                        <button className="btn btn-sm btn-success" onClick={() => handlePay(b)} disabled={busy}>
                          Pay
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => openModal('delete', b)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr><td colSpan="9" className="center muted">No bills found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <h2>Payment History</h2>
      <div className="card">
        <PaymentHistory payments={payment.history} loading={payment.historyLoading} />
      </div>

      {modal?.type === 'form' && (
        <Modal title={modal.bill ? 'Edit Bill' : 'Create Bill'} onClose={closeModal}>
          <BillForm
            bill={modal.bill}
            patients={patients}
            onSubmit={handleSave}
            onCancel={closeModal}
            saving={saving}
            error={saveError}
          />
        </Modal>
      )}

      {modal?.type === 'view' && (
        <Modal title="Bill Details" onClose={closeModal}>
          <BillDetails bill={selected} loading={loading} />
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          message={`Delete bill #${modal.bill.id}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={closeModal}
          loading={saving}
          error={saveError}
        />
      )}
    </>
  );
}