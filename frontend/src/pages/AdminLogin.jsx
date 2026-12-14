import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import Loader from '../components/common/Loader';

export default function AdminLogin() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <Loader fullPage label="Checking your session…" />;
  if (admin) return <Navigate to="/admin/dashboard" replace />;

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Enter your email address';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Enter your password';
    return e;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (submitting) return;
    const e = validate();
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) return;
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from?.pathname || '/admin/dashboard', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not sign in. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="adm adm-login">
      <div className="adm-login__card">
        <div className="adm-logo adm-logo--dark">
          Next<span>Gen</span>
          <small>BUSINESS TRANSFORMATION CONSULTING</small>
        </div>
        <h1>Admin sign in</h1>
        <p className="adm-muted">Sign in to manage website enquiries.</p>
        <form onSubmit={onSubmit} noValidate>
          <label htmlFor="adm-email">Email address</label>
          <input id="adm-email" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'adm-email-err' : undefined} />
          {errors.email && <p className="adm-field-error" id="adm-email-err">{errors.email}</p>}

          <label htmlFor="adm-password">Password</label>
          <div className="adm-password">
            <input id="adm-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} aria-invalid={!!errors.password} aria-describedby={errors.password ? 'adm-pw-err' : undefined} />
            <button type="button" className="adm-icon-btn" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="adm-field-error" id="adm-pw-err">{errors.password}</p>}

          {serverError && <div className="adm-alert adm-alert--error" role="alert">{serverError}</div>}

          <button className="adm-btn adm-btn--primary adm-btn--block" type="submit" disabled={submitting}>
            {submitting && <Loader2 className="adm-spin" size={16} aria-hidden="true" />} {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link className="adm-back" to="/"><ArrowLeft size={15} aria-hidden="true" /> Back to website</Link>
      </div>
    </div>
  );
}
