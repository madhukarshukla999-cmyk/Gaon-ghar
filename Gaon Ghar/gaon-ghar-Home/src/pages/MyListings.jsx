import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import RequireRole from '../components/RequireRole.jsx';
import { formatPrice, locationLine } from '../utils.js';

function OwnerCard({ listing: l, onDelete }) {
  const thumb = l.images && l.images[0];
  return (
    <div className="owner-card">
      {thumb ? (
        <img className="thumb" src={thumb} alt="" />
      ) : (
        <div className="thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'var(--ink-soft)' }}>
          No photo
        </div>
      )}
      <div className="info">
        <h3>{l.title}</h3>
        <div className="card-loc">{locationLine(l)}</div>
        <div className="price-tag">
          {formatPrice(l.price)}{' '}
          <span className="unit">{l.listingType === 'Rent' ? '/ month' : 'total'}</span>
        </div>
      </div>
      <div className="actions">
        <Link className="btn btn-outline" to={`/room/${l.id}`}>View</Link>
        <button className="btn btn-danger" onClick={() => onDelete(l.id)}>Delete</button>
      </div>
    </div>
  );
}

function MyListingsList() {
  const { refreshCount } = useAuth();
  const [mine, setMine] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setMine(await api('/api/listings?mine=1'));
    } catch (e) {
      setError(e.message);
      setMine([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this listing? This can't be undone.")) return;
    try {
      await api(`/api/listings/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await load();
      refreshCount();
    } catch (e) {
      window.alert('Could not delete listing: ' + e.message);
    }
  };

  return (
    <main className="wrap">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">Owner dashboard</span>
          <h1 style={{ marginBottom: 0 }}>My listings</h1>
        </div>
        <Link to="/list-room" className="btn btn-primary">+ Add a listing</Link>
      </div>
      <p style={{ maxWidth: 560 }}>
        These are the listings on your service provider account. Remove them any time below.
      </p>

      <div>
        {mine === null && <p className="skeleton">Loading your listings…</p>}
        {error && <div className="form-msg error">Couldn't load your listings: {error}</div>}
        {mine && !error && mine.length === 0 && (
          <div className="empty-state">
            <span className="display" style={{ fontSize: '1.3rem' }}>You haven't listed anything yet</span>
            <p>Add your room or home so seekers in your area can find it.</p>
            <Link className="btn btn-primary" to="/list-room">List a room</Link>
          </div>
        )}
        {mine && mine.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mine.map((l) => <OwnerCard key={l.id} listing={l} onDelete={handleDelete} />)}
          </div>
        )}
      </div>
    </main>
  );
}

export default function MyListings() {
  return <RequireRole role="provider" service="rooms"><MyListingsList /></RequireRole>;
}
