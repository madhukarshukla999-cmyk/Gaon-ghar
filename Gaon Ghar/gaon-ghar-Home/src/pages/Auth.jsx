import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { SERVICE_NAMES, login, signup } from '../session.js';

const ROLES = [
  { id: 'customer', label: 'Customer', hint: 'One account to book Tiffin, Home Services, Laundry and more.' },
  { id: 'provider', label: 'Service provider', hint: 'List rooms or take Tiffin, Home Services and Laundry orders.' },
];

// Only allow coming back to a page on this site.
const safeNext = (next, fallback) => (next && next.startsWith('/') && !next.startsWith('//') ? next : fallback);

// One page for both /login and /signup, with a Customer / Service provider switch.
export default function Auth() {
  const { pathname } = useLocation();
  const mode = pathname === '/signup' ? 'signup' : 'login';
  const [params, setParams] = useSearchParams();
  const role = params.get('role') === 'provider' ? 'provider' : 'customer';
  const next = params.get('next');
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = (s) => setServices((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));
  const switchRole = (r) => {
    setError('');
    setParams((p) => { p.set('role', r); return p; }, { replace: true });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && role === 'provider' && services.length === 0) {
      return setError('Choose at least one service you offer.');
    }
    setBusy(true);
    try {
      const user = mode === 'signup'
        ? await signup({ role, ...form, services })
        : await login(role, form.phone, form.password);
      setUser(user);
      const target = safeNext(next, user.role === 'provider' ? '/provider' : '/my-orders');
      // Tiffin, Home Services and Laundry are separate pages, so leave the React app to reach them.
      if (/^\/(tiffin|home-services|laundry)\b/.test(target)) window.location.assign(target);
      else navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const otherMode = mode === 'login' ? '/signup' : '/login';
  const keep = `?role=${role}${next ? `&next=${encodeURIComponent(next)}` : ''}`;

  return (
    <main className="wrap">
      <span className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Create your account'}</span>
      <h1>{mode === 'login' ? 'Log in' : 'Sign up'}</h1>

      <div className="role-tabs" role="tablist" aria-label="Account type">
        {ROLES.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={role === r.id}
            className={role === r.id ? 'active' : undefined} onClick={() => switchRole(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <p style={{ maxWidth: 520 }}>{ROLES.find((r) => r.id === role).hint}</p>

      <form className="form-card" onSubmit={onSubmit} style={{ maxWidth: 480 }}>
        <div className="form-grid">
          {mode === 'signup' && (
            <div className="field full">
              <label htmlFor="name">{role === 'provider' ? 'Your name or business name' : 'Your name'}</label>
              <input type="text" id="name" required autoComplete="name" value={form.name} onChange={set('name')} />
            </div>
          )}
          <div className="field full">
            <label htmlFor="phone">Mobile number</label>
            <input type="tel" id="phone" required inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number"
              value={form.phone} onChange={set('phone')} />
          </div>
          <div className="field full">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" required minLength={6}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={form.password} onChange={set('password')} />
          </div>
          {mode === 'signup' && role === 'provider' && (
            <div className="field full">
              <label>Services you offer</label>
              <div className="checkbox-grid">
                {Object.entries(SERVICE_NAMES).map(([id, label]) => (
                  <label className="checkbox-item" key={id}>
                    <input type="checkbox" checked={services.includes(id)} onChange={() => toggle(id)} /> {label}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {error && <div className="form-msg error" role="alert">{error}</div>}

        <div style={{ marginTop: 20, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
          <span>
            {mode === 'login' ? 'New here? ' : 'Already have an account? '}
            <Link to={otherMode + keep}>{mode === 'login' ? 'Sign up' : 'Log in'}</Link>
          </span>
        </div>
      </form>
    </main>
  );
}
