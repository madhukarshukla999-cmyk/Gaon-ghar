import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ListingCard from '../components/ListingCard.jsx';

const ROOM_TYPES = ['Single Room', 'Shared Room', '1 BHK', '2 BHK', 'Independent House', 'Farm House', 'Plot / Land'];

export default function Browse() {
  const [filters, setFilters] = useState({ village: '', listingType: '', roomType: '', maxPrice: '' });
  const [listings, setListings] = useState(null); // null = loading
  const [error, setError] = useState('');

  const load = useCallback(async (params = {}) => {
    setListings(null);
    setError('');
    try {
      const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
      const qs = query.toString();
      setListings(await api(`/api/listings${qs ? '?' + qs : ''}`));
    } catch (e) {
      setError(e.message);
      setListings([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    load({ ...filters, village: filters.village.trim() });
  };

  return (
    <main className="wrap">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">Browse listings</span>
          <h1 style={{ marginBottom: 0 }}>Find a room or home</h1>
        </div>
      </div>

      <form className="filters" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="f-village">Village or district</label>
          <input type="text" id="f-village" placeholder="e.g. Barabanki" value={filters.village} onChange={set('village')} />
        </div>
        <div className="field">
          <label htmlFor="f-type">Listing type</label>
          <select id="f-type" value={filters.listingType} onChange={set('listingType')}>
            <option value="">Rent or sale</option>
            <option value="Rent">For rent</option>
            <option value="Sale">For sale</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-room">Room type</label>
          <select id="f-room" value={filters.roomType} onChange={set('roomType')}>
            <option value="">Any type</option>
            {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-price">Max price (₹)</label>
          <input type="number" id="f-price" min="0" placeholder="e.g. 3000" value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
        <div className="field">
          <button type="submit" className="btn btn-secondary btn-block">Search</button>
        </div>
      </form>

      <div>
        {listings === null && <p className="skeleton">Loading listings…</p>}
        {error && <div className="form-msg error">Couldn't load listings: {error}</div>}
        {listings && !error && listings.length === 0 && (
          <div className="empty-state">
            <span className="display" style={{ fontSize: '1.3rem' }}>No listings match yet</span>
            <p>Try clearing a filter, or be the first to <Link to="/list-room">list a room</Link> in this area.</p>
          </div>
        )}
        {listings && listings.length > 0 && (
          <div className="listing-grid">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </div>
    </main>
  );
}
