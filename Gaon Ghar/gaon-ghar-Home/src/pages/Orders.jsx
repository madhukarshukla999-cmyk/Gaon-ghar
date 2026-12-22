import { useCallback, useEffect, useState } from 'react';

// Admin page for Tiffin and Laundry bookings. Not linked in the menu: open /orders.
// The password is the ADMIN_KEY set on the server; it is kept only for this browser tab.

const KEY_STORE = 'gg_admin_key';
const STATUSES = ['new', 'confirmed', 'done', 'cancelled'];
const SERVICE_LABEL = { tiffin: 'Tiffin & Cleaning', laundry: 'Laundry' };
const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

async function adminApi(path, key, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key, ...(options.headers || {}) },
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    const err = new Error(data && data.error ? data.error : `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function OrderCard({ order: o, onStatus }) {
  return (
    <div className="owner-card" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <div className="info">
        <span className="eyebrow">
          {SERVICE_LABEL[o.service] || o.service} · {o.id} ·{' '}
          {new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
        </span>
        <h3>{o.name} · {inr(o.total)}</h3>
        <p style={{ margin: '0 0 6px' }}>
          📞 <a href={`tel:+91${o.phone}`}>{o.phone}</a>{' · '}
          <a href={`https://wa.me/91${o.phone}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <br />📍 {o.address}
        </p>
        <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-soft)', fontSize: '0.92rem' }}>
          {o.lines.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      </div>
      <div className="field" style={{ minWidth: 150 }}>
        <label htmlFor={`st-${o.id}`}>Status</label>
        <select id={`st-${o.id}`} value={o.status} onChange={(e) => onStatus(o.id, e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

export default function Orders() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORE) || '');
  const [input, setInput] = useState('');
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [service, setService] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    if (!key) return;
    setError('');
    try {
      setOrders(await adminApi('/api/orders', key));
    } catch (e) {
      if (e.status === 401) {
        sessionStorage.removeItem(KEY_STORE);
        setKey('');
      }
      setError(e.message);
      setOrders(null);
    }
  }, [key]);

  useEffect(() => { load(); }, [load]);

  const login = (e) => {
    e.preventDefault();
    sessionStorage.setItem(KEY_STORE, input);
    setKey(input);
    setInput('');
  };

  const logout = () => {
    sessionStorage.removeItem(KEY_STORE);
    setKey('');
    setOrders(null);
  };

  const changeStatus = async (id, next) => {
    try {
      const updated = await adminApi(`/api/orders/${encodeURIComponent(id)}`, key, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      setOrders((list) => list.map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      window.alert('Could not update order: ' + e.message);
    }
  };

  if (!key) {
    return (
      <main className="wrap">
        <span className="eyebrow">Admin</span>
        <h1>Orders</h1>
        <form className="form-card" onSubmit={login} style={{ maxWidth: 420 }}>
          <div className="field">
            <label htmlFor="admin-key">Admin password</label>
            <input id="admin-key" type="password" autoComplete="current-password" required
              value={input} onChange={(e) => setInput(e.target.value)} />
          </div>
          <button className="btn btn-primary" type="submit" style={{ marginTop: 14 }}>Show orders</button>
          {error && <div className="form-msg error">{error}</div>}
        </form>
      </main>
    );
  }

  const shown = (orders || []).filter((o) => (!service || o.service === service) && (!status || o.status === status));
  const newCount = (orders || []).filter((o) => o.status === 'new').length;

  return (
    <main className="wrap">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1 style={{ marginBottom: 0 }}>Orders {newCount > 0 && <span className="badge-count">{newCount} new</span>}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={load}>Refresh</button>
          <button className="btn btn-danger" onClick={logout}>Log out</button>
        </div>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="f-service">Service</label>
          <select id="f-service" value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">All services</option>
            <option value="tiffin">Tiffin &amp; Cleaning</option>
            <option value="laundry">Laundry</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-status">Status</label>
          <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="form-msg error">Couldn't load orders: {error}</div>}
      {orders === null && !error && <p className="skeleton">Loading orders…</p>}
      {orders && shown.length === 0 && (
        <div className="empty-state">
          <span className="display" style={{ fontSize: '1.3rem' }}>No orders here yet</span>
          <p>Bookings from the Tiffin and Laundry pages will show up on this page.</p>
        </div>
      )}
      {shown.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shown.map((o) => <OrderCard key={o.id} order={o} onStatus={changeStatus} />)}
        </div>
      )}
    </main>
  );
}
