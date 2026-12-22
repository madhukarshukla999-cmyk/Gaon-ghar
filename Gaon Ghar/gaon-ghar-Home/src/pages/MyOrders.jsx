import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';
import RequireRole from '../components/RequireRole.jsx';

function MyOrdersList() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setOrders(await api('/api/orders/mine'));
    } catch (e) {
      setError(e.message);
      setOrders([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' });
    } catch (e) {
      window.alert(e.message);
    }
    load();
  };

  return (
    <main className="wrap">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">Customer</span>
          <h1 style={{ marginBottom: 0 }}>My orders</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href="/tiffin/">Book Tiffin</a>
          <a className="btn btn-primary" href="/home-services/">Book Home Services</a>
          <a className="btn btn-primary" href="/laundry/">Book Laundry</a>
          <button className="btn btn-outline" onClick={load}>Refresh</button>
        </div>
      </div>

      {error && <div className="form-msg error">Couldn't load your orders: {error}</div>}
      {orders === null && <p className="skeleton">Loading your orders…</p>}
      {orders && !error && orders.length === 0 && (
        <div className="empty-state">
          <span className="display" style={{ fontSize: '1.3rem' }}>No bookings yet</span>
          <p>Book a tiffin plan, a cook or cleaning, or a laundry pickup and it will show up here.</p>
        </div>
      )}
      {orders && orders.length > 0 && (
        <div className="order-list">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} view="customer">
              {o.status === 'new' && <button className="btn btn-danger" onClick={() => cancel(o.id)}>Cancel</button>}
            </OrderCard>
          ))}
        </div>
      )}
    </main>
  );
}

export default function MyOrders() {
  return <RequireRole role="customer"><MyOrdersList /></RequireRole>;
}
