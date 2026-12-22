import { Link, NavLink } from 'react-router-dom';
import { useOwner } from '../OwnerContext.jsx';

const navClass = ({ isActive }) => (isActive ? 'active' : undefined);

export default function Header() {
  const { count } = useOwner();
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
          <NavLink to="/list-room" className={navClass}>List a Room</NavLink>
          <NavLink to="/my-listings" className={navClass}>
            My Listings{' '}
            {count > 0 && <span className="badge-count">{count}</span>}
          </NavLink>
          <a href="/tiffin/">Tiffin &amp; Cleaning</a>
          <a href="/laundry/">Laundry</a>
        </nav>
      </div>
    </header>
  );
}
