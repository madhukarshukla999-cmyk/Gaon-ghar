import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice, locationLine, telHref, waHref } from '../utils.js';

function Gallery({ images }) {
  if (!images || !images.length) {
    return (
      <div className="room-gallery">
        <div className="main-photo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-soft)' }}>
          No photos added
        </div>
      </div>
    );
  }
  const [first, ...rest] = images;
  return (
    <div className="room-gallery">
      <div className="main-photo" style={{ backgroundImage: `url('${first}')` }} />
      {rest.length > 0 && (
        <div className="thumb-col">
          {rest.slice(0, 2).map((img, i) => (
            <div key={i} style={{ backgroundImage: `url('${img}')` }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Room() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setListing(null);
    setError('');
    api(`/api/listings/${encodeURIComponent(id)}`)
      .then((l) => {
        if (cancelled) return;
        setListing(l);
        document.title = `${l.title} — Gaon Ghar`;
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [id]);

  const l = listing;
  const chips = l
    ? [l.roomType, l.listingType === 'Rent' ? 'For rent' : 'For sale', ...(l.amenities || [])].filter(Boolean)
    : [];

  return (
    <main className="wrap" style={{ maxWidth: 880 }}>
      <p><Link to="/browse">&larr; Back to listings</Link></p>

      {!l && !error && <p className="skeleton">Loading listing…</p>}
      {error && <div className="form-msg error">Couldn't load this listing: {error}</div>}

      {l && (
        <div>
          <Gallery images={l.images} />
          <span className="eyebrow">
            {locationLine(l)}{l.landmark ? ` · Near ${l.landmark}` : ''}
          </span>
          <h1>{l.title}</h1>
          <div className="price-tag" style={{ fontSize: '1.1rem' }}>
            {formatPrice(l.price)}{' '}
            <span className="unit">{l.listingType === 'Rent' ? '/ month' : 'total'}</span>
          </div>
          <div className="room-meta">
            {chips.map((c, i) => <span className="chip" key={i}>{c}</span>)}
          </div>
          <p>{l.description || 'No further description provided by the owner.'}</p>

          <div className="contact-box">
            <h3>Contact {l.contactName || 'the owner'}</h3>
            <p style={{ color: '#EAE2C8', marginBottom: 0 }}>
              Speak with the owner directly to ask questions and arrange a visit.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a className="btn btn-primary" href={telHref(l.contactPhone)}>Call {l.contactPhone}</a>
              <a
                className="btn btn-outline"
                style={{ borderColor: '#fff', color: '#fff' }}
                href={waHref(l.contactPhone, l.title)}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
