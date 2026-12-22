import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { loginUrl } from '../session.js';

const LABEL = { customer: 'customer', provider: 'service provider' };

// Shows `children` only to a logged-in user with this role (and service, if given).
export default function RequireRole({ role, service, children }) {
  const { user, loading, logout } = useAuth();
  const { pathname, search } = useLocation();
  const here = pathname + search;

  if (loading) return <main className="wrap"><p className="skeleton">Loading…</p></main>;

  if (!user || user.role !== role) {
    return (
      <main className="wrap">
        <div className="empty-state">
          <span className="display" style={{ fontSize: '1.3rem' }}>Please log in as a {LABEL[role]}</span>
          <p>
            {user
              ? `You're logged in as a ${LABEL[user.role]}. Log out and log in with your ${LABEL[role]} account.`
              : `This page needs a ${LABEL[role]} account.`}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {user && <button className="btn btn-outline" onClick={logout}>Log out</button>}
            {!user && <Link className="btn btn-primary" to={loginUrl(role, here)}>Log in</Link>}
            {!user && <Link className="btn btn-outline" to={loginUrl(role, here, 'signup')}>Sign up</Link>}
          </div>
        </div>
      </main>
    );
  }

  if (service && !user.services.includes(service)) {
    return (
      <main className="wrap">
        <div className="empty-state">
          <span className="display" style={{ fontSize: '1.3rem' }}>Your account doesn't offer this service</span>
          <p>You can add it under “Services you offer” on your dashboard.</p>
          <Link className="btn btn-outline" to="/provider">Go to dashboard</Link>
        </div>
      </main>
    );
  }

  return children;
}
