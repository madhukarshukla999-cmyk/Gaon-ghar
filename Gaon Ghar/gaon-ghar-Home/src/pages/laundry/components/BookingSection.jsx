import { useEffect, useMemo, useState } from "react";
import { ITEMS, PAY_PER_PIECE, PLAN_OPTIONS, SLOTS, inr } from "../data.js";
import { bookNowPickup, saveBooking, upcomingDates } from "../booking.js";
import { submitOrder } from "../../../orders.js";
import { useAccount } from "../../../useCustomer.js";
import BookingLogin from "../../../components/BookingLogin.jsx";
import { CalendarIcon, VanIcon } from "./Icons.jsx";

const EMPTY = { name: "", phone: "", address: "", notes: "" };

const OPTIONS = [
  {
    key: "now",
    title: "Book now",
    Icon: VanIcon,
    points: ["Pickup within 2 hours", "Mon–Sat, 7 am to 6 pm"],
  },
  {
    key: "schedule",
    title: "Schedule booking",
    Icon: CalendarIcon,
    points: ["Any day in the coming week", "Morning or evening slot"],
  },
];

export default function BookingSection({ mode, onModeChange, plan, qty, total }) {
  const [form, setForm] = useState(EMPTY);
  const [invalid, setInvalid] = useState({});
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(null);
  const [sending, setSending] = useState(false);

  // Booking needs a customer account; fill in their details from it.
  const user = useAccount();
  const isCustomer = user?.role === "customer";
  const fromAccount = (f) => ({
    ...f,
    name: f.name || user.name,
    phone: f.phone || user.phone,
    address: f.address || user.address || "",
  });
  useEffect(() => {
    if (isCustomer) setForm(fromAccount);
  }, [isCustomer]); // run once, when we learn the user is a customer

  const dates = useMemo(() => upcomingDates(), []);
  const [dateKey, setDateKey] = useState(dates[0].key);
  const [slot, setSlot] = useState(SLOTS[0]);

  const nowPickup = bookNowPickup();
  const selectedDate = dates.find((d) => d.key === dateKey) ?? dates[0];
  const pickupText = mode === "now" ? nowPickup : `${selectedDate.label}, ${slot}`;

  const isPiece = plan === PAY_PER_PIECE;
  const planOption = PLAN_OPTIONS.find((p) => p.id === plan);
  const amount = isPiece ? total : planOption?.price ?? 0;
  const pieceCount = ITEMS.reduce((n, i) => n + qty[i.id], 0);
  const planLabel = isPiece
    ? `${PAY_PER_PIECE} (${pieceCount} item${pieceCount === 1 ? "" : "s"}, ${inr(total)})`
    : planOption?.label;

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "phone" ? value.replace(/\D/g, "") : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isCustomer) return setError("Please log in as a customer to book.");
    const bad = {};
    const missing = [];
    if (!form.name.trim()) { bad.name = true; missing.push("name"); }
    if (!/^[6-9]\d{9}$/.test(form.phone)) { bad.phone = true; missing.push("a valid 10-digit phone number"); }
    if (!form.address.trim()) { bad.address = true; missing.push("village / address"); }
    setInvalid(bad);

    if (missing.length) return setError(`Please enter your ${missing.join(", ")}.`);
    if (isPiece && total === 0) return setError("Add at least one item in “Pay per piece” above.");
    setError("");

    const details = {
      type: mode === "now" ? "Book now" : "Scheduled",
      pickup: pickupText,
      plan: planLabel,
      items: isPiece ? ITEMS.filter((i) => qty[i.id] > 0).map((i) => `${i.name} × ${qty[i.id]}`) : [],
      amount,
      name: form.name.trim(),
      phone: form.phone,
      address: form.address.trim(),
      notes: form.notes.trim(),
    };

    setSending(true);
    try {
      const { id } = await submitOrder({
        service: "laundry",
        name: details.name,
        phone: details.phone,
        address: details.address,
        total: amount,
        lines: [
          `Booking: ${details.type}`,
          `Pickup: ${details.pickup}`,
          `Plan: ${details.plan}`,
          details.items.length > 0 && `Items: ${details.items.join(", ")}`,
          details.notes && `Notes: ${details.notes}`,
        ].filter(Boolean),
      });
      // Also keep a copy on this device, under the ID the server gave us.
      setConfirmed(saveBooking({ ...details, id }));
      setForm(fromAccount({ ...EMPTY, address: details.address }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const cls = (field) => (invalid[field] ? "invalid" : undefined);

  if (confirmed) {
    return (
      <section id="book" className="section container">
        <h2>Booking confirmed</h2>
        <p className="sub">Keep your laundry bag ready at the door. Pickup and drop are free.</p>
        <div className="confirm-card" role="status">
          <span className="badge">{confirmed.type}</span>
          <h3>Thank you, {confirmed.name}!</h3>
          <p className="price">{inr(confirmed.amount)} <span>/ {confirmed.plan}</span></p>
          <dl className="summary">
            <dt>Booking ID</dt><dd>{confirmed.id}</dd>
            <dt>Pickup</dt><dd>{confirmed.pickup}</dd>
            <dt>Address</dt><dd>{confirmed.address}</dd>
            <dt>Phone</dt><dd>{confirmed.phone}</dd>
            {confirmed.items.length > 0 && (<><dt>Items</dt><dd>{confirmed.items.join(", ")}</dd></>)}
            {confirmed.notes && (<><dt>Notes</dt><dd>{confirmed.notes}</dd></>)}
          </dl>
          <button type="button" className="btn btn-outline" onClick={() => setConfirmed(null)}>
            Make another booking
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="book" className="section container">
      <h2>Book a pickup</h2>
      <p className="sub">
        Need it picked up today? Book now. Want a fixed day? Schedule it.
        <br />
        No login needed. Free pickup and drop.
      </p>

      <div className="plan-grid plan-grid-2">
        {OPTIONS.map(({ key, title, Icon, points }) => {
          const isSelected = mode === key;
          return (
            <article key={key} className={`plan-card${key === "now" ? " is-popular" : ""}`}>
              {key === "now" && <span className="badge">Fastest</span>}
              <div className="plan-icons"><Icon /></div>
              <h3>{title}</h3>
              <p className="when">{key === "now" ? nowPickup : "You pick the day & time"}</p>
              <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
              <button
                type="button"
                className={`btn btn-choose${isSelected ? " is-on" : ""}`}
                aria-pressed={isSelected}
                onClick={() => onModeChange(key)}
              >
                {isSelected ? "Selected" : "Choose"}
              </button>
            </article>
          );
        })}
      </div>

      <form className="book-card" onSubmit={handleSubmit} noValidate>
        <BookingLogin user={user} back="/laundry/#book" />
        {mode === "schedule" && (
          <>
            <div className="field field-full">
              <span className="field-label">Pickup day</span>
              <div className="day-tabs" role="radiogroup" aria-label="Pickup day">
                {dates.map((d) => (
                  <button key={d.key} type="button" role="radio" aria-checked={d.key === dateKey}
                    className={`day-tab${d.key === dateKey ? " active" : ""}`} onClick={() => setDateKey(d.key)}>
                    {d.pill}
                  </button>
                ))}
              </div>
            </div>
            <div className="field field-full">
              <span className="field-label">Time slot</span>
              <div className="day-tabs" role="radiogroup" aria-label="Time slot">
                {SLOTS.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={s === slot}
                    className={`day-tab${s === slot ? " active" : ""}`} onClick={() => setSlot(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" type="text" placeholder="e.g. Ramesh Kumar"
            value={form.name} onChange={update} className={cls("name")} />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone number</label>
          <input id="phone" name="phone" type="tel" inputMode="numeric" maxLength={10}
            placeholder="10-digit mobile number" value={form.phone} onChange={update} className={cls("phone")} />
        </div>
        {/* Plan comes automatically from the plan cards / pay-per-piece section. */}
        <div className="field">
          <span className="field-label">Selected plan</span>
          <div className="plan-chip" aria-live="polite">
            <span>{planLabel}</span>
            <a href={isPiece ? "#pay-per-piece" : "#plans"}>Change</a>
          </div>
        </div>
        <div className="field field-full">
          <label htmlFor="address">Village / Room address</label>
          <input id="address" name="address" type="text" placeholder="Village, block or nearby landmark"
            value={form.address} onChange={update} className={cls("address")} />
        </div>
        <div className="field field-full">
          <label htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" name="notes" rows={2} placeholder="e.g. Please use mild detergent for woollens"
            value={form.notes} onChange={update} />
        </div>

        <div className="field-full form-footer">
          <p className="form-summary">
            Pickup: <strong>{pickupText}</strong> · Total: <strong>{inr(amount)}</strong>
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={sending || !isCustomer}>
            {sending ? "Sending…" : mode === "now" ? "Book now" : "Schedule booking"}
          </button>
        </div>
      </form>
    </section>
  );
}
