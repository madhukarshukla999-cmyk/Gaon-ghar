import { useAccount } from "../useCustomer.js";
import { logout } from "../session.js";
import "./service-header.css";

// The main Gaon Ghar header, for the Tiffin / Home Services / Laundry pages.
// Those pages are separate from the main app, so this uses plain links and its own
// "ggh-" styles that can't clash with each page's stylesheet.

const LINKS = [
  ["/", "Home"],
  ["/browse", "Find a Room"],
  ["/tiffin/", "Tiffin"],
  ["/home-services/", "Home Services"],
  ["/laundry/", "Laundry"],
];

export default function ServiceHeader({ active }) {
  const user = useAccount();
  const here = typeof window !== "undefined" ? window.location.pathname : "/";

  const onLogout = async () => {
    try { await logout(); } catch { /* already logged out */ }
    window.location.reload();
  };

  return (
    <header className="ggh">
      <div className="ggh-wrap">
        <a href="/" className="ggh-brand">
          <span className="ggh-name">Gaon Ghar</span>
          <span className="ggh-hi">गाँव घर</span>
        </a>
        <div className="ggh-nav" role="navigation" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className={active === href ? "ggh-active" : undefined}
              aria-current={active === href ? "page" : undefined}>
              {label}
            </a>
          ))}
          {user === null && (
            <>
              <a href={`/login?role=customer&next=${encodeURIComponent(here)}`}>Log in</a>
              <a href={`/signup?role=customer&next=${encodeURIComponent(here)}`} className="ggh-cta">Sign up</a>
            </>
          )}
          {user?.role === "customer" && <a href="/my-orders">My Orders</a>}
          {user?.role === "provider" && <a href="/provider">Dashboard</a>}
          {user && (
            <button type="button" className="ggh-logout" onClick={onLogout} title={`Logged in as ${user.name}`}>
              Log out ({user.name.split(" ")[0]})
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
