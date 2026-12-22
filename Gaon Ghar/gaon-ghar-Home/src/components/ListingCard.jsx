import { Link } from 'react-router-dom';
import { formatPrice, locationLine, telHref } from '../utils.js';

export default function ListingCard({ listing: l }) {
  const cover = l.images && l.images[0];
  const tagClass = `card-type-tag ${l.listingType === 'Sale' ? 'sale' : ''}`;

  return (
    <article className="card">
      <div
        className="card-photo"
        style={cover ? { backgroundImage: `url('${cover}')` } : undefined}
      >
        <span className={tagClass}>{l.listingType}</span>
        {!cover && 'No photo yet'}
      </div>
      <div className="card-body">
        <h3>{l.title}</h3>
        <div className="card-loc">{locationLine(l)}</div>
        <div className="price-tag">
          {formatPrice(l.price)}{' '}
          <span className="unit">{l.listingType === 'Rent' ? '/ month' : 'total'}</span>
        </div>
        <div className="card-actions">
          <Link className="btn btn-outline" to={`/room/${l.id}`}>View</Link>
          <a className="btn btn-primary" href={telHref(l.contactPhone)}>Call</a>
        </div>
      </div>
    </article>
  );
}
