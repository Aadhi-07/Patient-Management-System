import { useState } from 'react';
import FormField from '../FormField';
import ErrorMessage from '../ErrorMessage';
import { validatePatient } from '../../utils/validators';

export default function PatientForm({ patient, onSubmit, onCancel, saving, error }) {
  const [form, setForm] = useState({
    name: patient?.name || '',
    age: patient?.age ?? '',
    gender: patient?.gender || '',
    phone: patient?.phone || '',
    email: patient?.email || '',
    address: patient?.address || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validatePatient(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    onSubmit({ ...form, name: form.name.trim(), email: form.email.trim(), age: Number(form.age) });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage message={error} />
      <FormField label="Patient Name" error={errors.name}>
        <input name="name" value={form.name} onChange={handleChange} />
      </FormField>
      <div className="row">
        <FormField label="Age" error={errors.age}>
          <input name="age" type="number" value={form.age} onChange={handleChange} />
        </FormField>
        <FormField label="Gender" error={errors.gender}>
          <select name="gender" value={form.gender} onChange={handleChange}>
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </FormField>
      </div>
      <FormField label="Phone Number" error={errors.phone}>
        <input name="phone" value={form.phone} onChange={handleChange} maxLength={10} />
      </FormField>
      <FormField label="Email" error={errors.email}>
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </FormField>
      <FormField label="Address" error={errors.address}>
        <textarea name="address" rows={3} value={form.address} onChange={handleChange} />
      </FormField>
      <div className="actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Saving...' : patient ? 'Update Patient' : 'Add Patient'}
        </button>
      </div>
    </form>
  );
}