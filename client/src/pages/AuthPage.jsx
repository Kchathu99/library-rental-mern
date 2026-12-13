import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../store.jsx';

export default function AuthPage({ mode }) {
  const isReg = mode === 'register';
  const { authSuccess } = useStore();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
      await authSuccess(data);
      nav(sp.get('next') || '/');
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  const on = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="card auth-card shadow mx-auto mt-3">
      <div className="card-body p-4 p-md-5">
        <div className="text-center mb-4">
          <i className="bi bi-book-half text-primary fs-1"></i>
          <h2 className="mt-2 mb-0">{isReg ? 'Create account' : 'Welcome back'}</h2>
          <div className="text-muted small">{isReg ? 'Join to rent books online' : 'Login to continue renting'}</div>
        </div>
        <form onSubmit={submit}>
          {isReg && (
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input className="form-control" value={form.name} onChange={on('name')} required />
            </div>
          )}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={on('email')} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" minLength={6} value={form.password} onChange={on('password')} required />
            {isReg && <div className="form-text">At least 6 characters.</div>}
          </div>
          {err && <div className="alert alert-danger py-2">{err}</div>}
          <div className="d-grid">
            <button className="btn btn-primary" disabled={busy}>
              {busy && <span className="spinner-border spinner-border-sm me-2"></span>}
              {isReg ? 'Register' : 'Login'}
            </button>
          </div>
        </form>
        <div className="text-center small mt-3">
          {isReg ? <>Already have an account? <Link to="/login">Login</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
        </div>
      </div>
    </div>
  );
}
