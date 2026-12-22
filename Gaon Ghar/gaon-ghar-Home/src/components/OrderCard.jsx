import { SERVICE_NAMES } from '../session.js';

export const STATUS_LABEL = { new: 'Waiting for a provider', accepted: 'Accepted', done: 'Done', cancelled: 'Cancelled' };
const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const when = (iso) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const callLinks = (phone) => (
  <>
    <a href={`tel:+91${phone}`}>{phone}</a>{' · '}
    <a href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer">WhatsApp</a>
  </>
);

// One booking. `view` is "customer" or "provider"; `children` holds the action buttons.
export default function OrderCard({ order: o, view, children }) {
  return (
    <div className="owner-card order-card">
      <div className="info">
        <span className="eyebrow">{SERVICE_NAMES[o.service] || o.service} · {o.id} · {when(o.createdAt)}</span>
        <h3>
          {view === 'provider' ? o.name : SERVICE_NAMES[o.service]} · {inr(o.total)}{' '}
          <span className={`status-pill status-${o.status}`}>{STATUS_LABEL[o.status] || o.status}</span>
        </h3>
        <p style={{ margin: '0 0 6px' }}>
          📍 {o.address}
          {view === 'provider' && (
            <><br />📞 {o.phone ? callLinks(o.phone) : <em>Shown after you accept</em>}</>
          )}
          {view === 'customer' && o.providerName && (
            <><br />🧑‍🍳 {o.providerName} · {callLinks(o.providerPhone)}</>
          )}
        </p>
        <ul className="order-lines">
          {o.lines.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
