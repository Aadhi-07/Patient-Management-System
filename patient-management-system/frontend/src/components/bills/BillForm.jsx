import { useState } from 'react';
import FormField from '../FormField';
import ErrorMessage from '../ErrorMessage';
import { validateBill } from '../../utils/validators';
import { formatCurrency } from '../../utils/format';

export default function BillForm({ bill, patients, onSubmit, onCancel, saving, error }) {
  const [form, setForm] = useState({
    patientId: bill?.patientId || '',
    description: bill?.description || '',
    amount: bill?.amount ?? '',
    tax: bill?.tax ?? 0,
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const total = (Number(form.amount) || 0) + (Number(form.tax) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validateBill(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    onSubmit({
      patientId: Number(form.patientId),
      description: form.description.trim(),
      amount: Number(form.amount),
      tax: Number(form.tax),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage message={error} />
      <FormField label="Patient" error={errors.patientId}>
        <select name="patientId" value={form.patientId} onChange={handleChange}>
          <option value="">Select patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>#{p.id} - {p.name}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Service / Description" error={errors.description}>
        <input name="description" value={form.description} onChange={handleChange} />
      </FormField>
      <div className="row">
        <FormField label="Amount (₹)" error={errors.amount}>
          <input name="amount" type="number" step="0.01" value={form.amount} onChange={handleChange} />
        </FormField>
        <FormField label="Tax (₹)" error={errors.tax}>
          <input name="tax" type="number" step="0.01" value={form.tax} onChange={handleChange} />
        </FormField>
      </div>
      <p><strong>Total Amount: {formatCurrency(total)}</strong></p>
      <p className="muted">Payment status: {bill?.paymentStatus || 'Pending'}</p>
      <div className="actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Saving...' : bill ? 'Update Bill' : 'Create Bill'}
        </button>
      </div>
    </form>
  );
}