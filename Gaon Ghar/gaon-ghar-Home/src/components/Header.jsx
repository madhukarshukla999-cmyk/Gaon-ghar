import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const navClass = ({ isActive }) => (isActive ? 'active' : undefined);

export default function Header() {
  const { user, count, logout } = useAuth();
  const navigate = useNavigate();
  const isProvider = user && user.role === 'provider';
  const hasRooms = isProvider && user.services.includes('rooms');

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="wrap">
        <Link to="/" className="brand">
          <span className="display">Gaon Ghar</span>
          <span className="tagline-hi">गाँव घर</span>
        </Link>
        <nav className="site-nav">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/browse" className={navClass}>Find a Room</NavLink>
          {/* Plain links: Tiffin, Home Services and Laundry are separate pages. */}
          <a href="/tiffin/">Tiffin</a>
          <a href="/home-services/">Home Services</a>
          <a href="/laundry/">Laundry</a>

          {(!user || hasRooms) && <NavLink to="/list-room" className={navClass}>List a Room</NavLink>}
          {hasRooms && (
            <NavLink to="/my-listings" className={navClass}>
              My Listings{' '}
              {count > 0 && <span className="badge-count">{count}</span>}
            </NavLink>
          )}
          {user && user.role === 'customer' && <NavLink to="/my-orders" className={navClass}>My Orders</NavLink>}
          {isProvider && <NavLink to="/provider" className={navClass}>Dashboard</NavLink>}

          {user === null && (
            <>
              <NavLink to="/login" className={navClass}>Log in</NavLink>
              <NavLink to="/signup" className={({ isActive }) => (isActive ? 'active' : 'nav-cta')}>Sign up</NavLink>
            </>
          )}
          {user && (
            <button type="button" className="nav-logout" onClick={onLogout} title={`Logged in as ${user.name}`}>
              Log out ({user.name.split(' ')[0]})
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
