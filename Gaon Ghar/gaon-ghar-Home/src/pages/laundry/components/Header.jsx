export default function Header({ onBook }) {
  return (
    <header className="site-header container">
      <a href="#plans" className="brand">Laundry Service</a>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => onBook("now")}>
        Book now
      </button>
    </header>
  );
}
