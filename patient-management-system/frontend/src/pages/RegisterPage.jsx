import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, register } from '../features/auth/authSlice';
import { validateRegister } from '../utils/validators';
import FormField from '../components/FormField';
import ErrorMessage from '../components/ErrorMessage';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    const { name, email, password } = form;
    const res = await dispatch(register({ name, email, password }));
    if (register.fulfilled.match(res)) navigate('/dashboard');
  };

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={handleSubmit} noValidate>
        <h2>Create Account</h2>
        <ErrorMessage message={error} />
        <FormField label="Name" error={errors.name}>
          <input name="name" value={form.name} onChange={handleChange} />
        </FormField>
        <FormField label="Email" error={errors.email}>
          <input name="email" type="email" value={form.email} onChange={handleChange} />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <input name="password" type="password" value={form.password} onChange={handleChange} />
        </FormField>
        <FormField label="Confirm Password" error={errors.confirm}>
          <input name="confirm" type="password" value={form.confirm} onChange={handleChange} />
        </FormField>
        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
        <p className="muted center">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}