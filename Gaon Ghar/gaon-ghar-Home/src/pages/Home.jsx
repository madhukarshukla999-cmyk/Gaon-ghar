import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main className="wrap">
      <section className="hero">
        <span className="eyebrow">Rooms &amp; homes, straight from the village</span>
        <h1>A room to rent, a home<br />to list — no middleman.</h1>
        <p className="lede">
          Gaon Ghar connects room seekers with room and home owners in rural India. Browse real
          listings, or put your spare room, home, or plot in front of people looking for exactly
          that.
        </p>

        <div className="doors">
          <Link to="/browse" className="door seeker-door">
            <span className="knob" aria-hidden="true" />
            <span className="door-icon" aria-hidden="true">🚪</span>
            <h2>I'm looking for a room</h2>
            <p>Search rooms and homes for rent or sale by village, district, or budget — then call or message the owner directly.</p>
          </Link>
          <Link to="/list-room" className="door owner-door">
            <span className="knob" aria-hidden="true" />
            <span className="door-icon" aria-hidden="true">🏡</span>
            <h2>I want to list my room</h2>
            <p>Add your room or home with photos and details in a few minutes. Manage or remove it any time from your dashboard.</p>
          </Link>
        </div>
      </section>

      <div className="stitch-label">How it works</div>

      <section className="steps">
        <div className="step">
          <span className="step-tag">01 · POST</span>
          <h3>Owners list a room</h3>
          <p>Add photos, rent or sale price, village and contact number. It goes live right away — no approval wait.</p>
        </div>
        <div className="step">
          <span className="step-tag">02 · SEARCH</span>
          <h3>Seekers browse nearby</h3>
          <p>Filter by village, district, room type or budget to find something that fits — no account needed to look around.</p>
        </div>
        <div className="step">
          <span className="step-tag">03 · CONNECT</span>
          <h3>Talk directly</h3>
          <p>Call the owner straight from the listing. Gaon Ghar doesn't take a cut or sit in the middle.</p>
        </div>
      </section>

      <div className="stitch-label">Services for tenants</div>

      {/* Plain <a> links: these are separate pages with their own styles. */}
      <section className="doors doors-3">
        <a href="/tiffin/" className="door">
          <span className="knob" aria-hidden="true" />
          <span className="door-icon" aria-hidden="true">🍱</span>
          <h2>Tiffin</h2>
          <p>Home-cooked veg meals delivered every day, with a weekly menu and one-time specials. Pay once a month.</p>
        </a>
        <a href="/home-services/" className="door">
          <span className="knob" aria-hidden="true" />
          <span className="door-icon" aria-hidden="true">🧹</span>
          <h2>Home services</h2>
          <p>A cook who makes fresh meals in your kitchen, and weekly or deep cleaning for your room.</p>
        </a>
        <a href="/laundry/" className="door">
          <span className="knob" aria-hidden="true" />
          <span className="door-icon" aria-hidden="true">🧺</span>
          <h2>Laundry pickup &amp; drop</h2>
          <p>We wash, dry and fold, or iron too. Pay by weight, starting at ₹150 for 6 kg.</p>
        </a>
      </section>
    </main>
  );
}
