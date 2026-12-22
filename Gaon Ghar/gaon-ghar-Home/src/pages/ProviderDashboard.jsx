import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { SERVICE_NAMES } from '../session.js';
import OrderCard from '../components/OrderCard.jsx';
import RequireRole from '../components/RequireRole.jsx';
import { useOrderAlerts } from '../useOrderAlerts.js';

const TABS = [
  { id: 'open', label: 'New orders' },
  { id: 'active', label: 'Accepted by me' },
  { id: 'closed', label: 'Done / cancelled' },
];

function ServicesEditor() {
  const { user, setUser } = useAuth();
  const [picked, setPicked] = useState(user.services);
  const [msg, setMsg] = useState(null);
  const toggle = (id) => setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const changed = picked.length !== user.services.length || picked.some((s) => !user.services.includes(s));

  const save = async () => {
    setMsg(null);
    try {
      const { user: updated } = await api('/api/auth/me', { method: 'PATCH', body: JSON.stringify({ services: picked }) });
      setUser(updated);
      setMsg({ type: 'success', text: 'Services updated.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <details className="form-card" style={{ maxWidth: 520, padding: '14px 20px', marginBottom: 24 }}>
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Services you offer</summary>
      <div className="checkbox-grid" style={{ margin: '12px 0' }}>
        {Object.entries(SERVICE_NAMES).map(([id, label]) => (
          <label className="checkbox-item" key={id}>
            <input type="checkbox" checked={picked.includes(id)} onChange={() => toggle(id)} /> {label}
          </label>
        ))}
      </div>
      <button className="btn btn-primary" onClick={save} disabled={!changed || picked.length === 0}>Save</button>
      {msg && <div className={`form-msg ${msg.type}`}>{msg.text}</div>}
    </details>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('open');
  const takesOrders = user.services.some((s) => s === 'tiffin' || s === 'home' || s === 'laundry');

  const load = useCallback(async () => {
    setError('');
    try {
      setOrders(await api('/api/provider/orders'));
    } catch (e) {
      setError(e.message);
      setOrders([]);
    }
  }, []);

  useEffect(() => { if (takesOrders) load(); }, [load, takesOrders]);

  // Check for new orders every 15 seconds while the page is open.
  useEffect(() => {
    if (!takesOrders) return undefined;
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load, takesOrders]);

  const act = async (path, options, okTab) => {
    try {
      await api(path, options);
      if (okTab) setTab(okTab);
    } catch (e) {
      window.alert(e.message);
    }
    load();
  };
  const accept = (id) => act(`/api/provider/orders/${encodeURIComponent(id)}/accept`, { method: 'POST' }, 'active');
  const setStatus = (id, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order? Please tell the customer too.')) return;
    act(`/api/provider/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  };

  const groups = useMemo(() => ({
    open: (orders || []).filter((o) => o.status === 'new'),
    active: (orders || []).filter((o) => o.status === 'accepted'),
    closed: (orders || []).filter((o) => o.status === 'done' || o.status === 'cancelled'),
  }), [orders]);
  const shown = groups[tab];
  const alerts = useOrderAlerts(orders && takesOrders ? groups.open : null);

  return (
    <main className="wrap">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">Service provider · {user.services.map((s) => SERVICE_NAMES[s]).join(', ')}</span>
          <h1 style={{ marginBottom: 0 }}>Dashboard</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {user.services.includes('rooms') && (
            <>
              <Link className="btn btn-primary" to="/list-room">+ List a room</Link>
              <Link className="btn btn-outline" to="/my-listings">My listings</Link>
            </>
          )}
          {takesOrders && <button className="btn btn-outline" onClick={load}>Refresh</button>}
        </div>
      </div>

      <ServicesEditor />

      {!takesOrders && (
        <p>Your account offers Rooms only. Use <Link to="/list-room">List a room</Link> and{' '}
          <Link to="/my-listings">My listings</Link> to manage them.</p>
      )}

      {takesOrders && (
        <>
          <p style={{ maxWidth: 620 }}>
            New orders are shown to every provider who offers that service. The first one to press{' '}
            <strong>Accept</strong> gets the order and the customer's phone number.
          </p>
          <div className="alert-bar">
            {alerts.enabled ? (
              <>
                <span>🔔 Alerts are on: you'll hear a sound{alerts.permission === 'granted' ? ' and get a notification' : ''} for each new order while this page is open.</span>
                <button type="button" className="btn btn-outline" onClick={alerts.turnOff}>Turn off</button>
              </>
            ) : (
              <>
                <span>🔕 Get a sound and notification when a new order arrives.</span>
                <button type="button" className="btn btn-primary" onClick={alerts.turnOn}>Turn on alerts</button>
              </>
            )}
            {alerts.enabled && alerts.permission === 'denied' && (
              <small>Notifications are blocked in this browser. Allow them in the site settings (🔒 next to the address) to get pop-ups.</small>
            )}
          </div>

          <div className="role-tabs" role="tablist" aria-label="Orders">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
                className={tab === t.id ? 'active' : undefined} onClick={() => setTab(t.id)}>
                {t.label} {orders && <span className="tab-count">{groups[t.id].length}</span>}
              </button>
            ))}
          </div>

          {error && <div className="form-msg error">Couldn't load orders: {error}</div>}
          {orders === null && <p className="skeleton">Loading orders…</p>}
          {orders && shown.length === 0 && (
            <div className="empty-state">
              <span className="display" style={{ fontSize: '1.3rem' }}>
                {tab === 'open' ? 'No new orders right now' : 'Nothing here yet'}
              </span>
              <p>{tab === 'open' ? 'This page checks for new orders every 15 seconds.' : 'Orders you accept will show up here.'}</p>
            </div>
          )}
          {shown.length > 0 && (
            <div className="order-list">
              {shown.map((o) => (
                <OrderCard key={o.id} order={o} view="provider">
                  {o.status === 'new' && <button className="btn btn-primary" onClick={() => accept(o.id)}>Accept</button>}
                  {o.status === 'accepted' && (
                    <>
                      <button className="btn btn-primary" onClick={() => setStatus(o.id, 'done')}>Mark done</button>
                      <button className="btn btn-danger" onClick={() => setStatus(o.id, 'cancelled')}>Cancel</button>
                    </>
                  )}
                </OrderCard>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function ProviderDashboard() {
  return <RequireRole role="provider"><Dashboard /></RequireRole>;
}
