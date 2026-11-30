import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, login } from '../features/auth/authSlice';
import { validateLogin } from '../utils/validators';
import FormField from '../components/FormField';
import ErrorMessage from '../components/ErrorMessage';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateLogin(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    const res = await dispatch(login(form));
    if (login.fulfilled.match(res)) navigate('/dashboard');
  };

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={handleSubmit} noValidate>
        <h2>Patient Management System</h2>
        <p className="muted">Sign in to continue</p>
        <ErrorMessage message={error} />
        <FormField label="Email" error={errors.email}>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </FormField>
        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
        {/* <p className="muted center">
  New here? <Link to="/register">Create an account</Link>
</p> */}
      </form>
    </div>
  );
}