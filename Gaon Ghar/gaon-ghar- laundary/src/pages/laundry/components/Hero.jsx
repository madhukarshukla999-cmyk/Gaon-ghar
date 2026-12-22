import { WasherArt } from "./Icons.jsx";

export default function Hero({ onBook }) {
  return (
    <section className="hero container">
      <div className="hero-text">
        <h1>Fresh, folded clothes, at your door.</h1>
        <p className="lead">
          Laundry pickup and drop for tenants of our rented rooms. We wash, dry and fold, or iron too.
          No washing after work, no weekend drying. Pay by weight, starting at ₹150 for 6 kg.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => onBook("now")}>
            Book now
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onBook("schedule")}>
            Schedule booking
          </button>
        </div>
      </div>
      <div className="hero-art">
        <WasherArt />
      </div>
    </section>
  );
}
