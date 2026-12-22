import { useState, useEffect } from "react";
import BookingLogin from "../../components/BookingLogin.jsx";
import ServiceHeader from "../../components/ServiceHeader.jsx";
import {
  BookingResult, COUPONS, CSS, Opt, PlanCard, SPICE, Svg, fmt, makeStore, ok, todayStr,
  useBooking, useCustomerFill,
} from "../tiffin/shared.jsx";

// Home Services: a cook who comes to your home, and room cleaning.
// Uses the same look as the Tiffin page (styles and icons from ../tiffin/shared.jsx).

// ---- Settings: edit these ----
const DEEP_PRICE = 499; // one deep clean

// Cook at home: a cook visits the customer's room and cooks there. Edit names, prices and points freely.
const COOK = [
  { v: 2200, name: "Cook, one meal a day", pics: ["thali"], pts: ["Cook visits your room once a day", "Cooks one fresh meal from your groceries"] },
  { v: 3800, name: "Cook, two meals a day", pick: 1, pics: ["thali", "dinner"], pts: ["Cook visits morning and evening", "Lunch and dinner from your groceries", "Kitchen platform wiped after cooking"] },
];
const CLEAN = [
  { v: 800, name: "Weekly clean", unit: "month", pic: "broom", pts: ["Sweeping and mopping, once a week", "Bathroom wash, dusting, bin change"] },
  { v: 1400, name: "Twice a week", unit: "month", pic: "mop", pts: ["Everything in weekly, twice", "Kitchen platform and sink wipe"] },
  { v: "deep", price: DEEP_PRICE, name: "Deep clean", unit: "visit", pic: "spray", pts: ["Fans, windows, cabinets, floor scrub", "Good for move-in or move-out"] },
];
const MONTHLY_CLEAN = CLEAN.filter((c) => c.v !== "deep");

const COOK_SLOTS = ["Morning (6 to 9 am)", "Evening (5 to 8 pm)"];
const SLOTS = ["Morning (8 to 11 am)", "Afternoon (12 to 3 pm)", "Evening (4 to 7 pm)"];
const KEYS = ["I will be home", "Key with the owner"];
const STEPS = [
  ["Pick a service", "Choose a cook, cleaning, or both below."],
  ["A provider accepts", "A home services provider accepts your booking and calls you."],
  ["Service starts", "First visit on your chosen date and time."],
  ["Pay monthly", "One bill by UPI or cash. Change or stop anytime."],
];
const FAQ = [
  ["Who buys the groceries for the cook?", "You do. The cook uses your groceries and kitchen, and can tell you what to buy for the week."],
  ["Do I need to be in the room for cleaning?", "No. You can leave a key with the owner or choose a time when you are home."],
  ["Do I need to give cleaning supplies?", "No. The cleaner brings a broom, mop and cleaning liquids."],
  ["Can I cancel anytime?", "Yes. Give us 3 days' notice and we stop the service at the end of the paid period."],
];

const store = makeStore("homeservices:");
const BLANK = { n: "", p: "", a: "", d: "", code: "", spice: SPICE[0], cslot: COOK_SLOTS[0], slot: SLOTS[0], key: KEYS[0] };

const quote = (cook, clean, deep, rate) => {
  const monthly = cook + clean;
  const coupon = Math.round(monthly * rate);
  return { monthly, coupon, total: monthly - coupon + (deep ? DEEP_PRICE : 0) };
};

function Builder({ cook, clean, deep, setCook, setClean, setDeep }) {
  const today = todayStr();
  const [f, setF] = useState(() => {
    const s = { ...BLANK, ...store.get("form", {}) };
    return { ...s, d: s.d < today ? "" : s.d };
  });
  useEffect(() => { store.set("form", f); }, [f]);
  const { user, isCustomer } = useCustomerFill(setF);
  const booking = useBooking(store, "home");

  const code = f.code.trim().toUpperCase();
  const q = quote(cook, clean, deep, COUPONS[code] || 0);
  const ck = COOK.find((x) => x.v === cook);
  const c = MONTHLY_CLEAN.find((x) => x.v === clean);
  const cleaning = Boolean(c || deep);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const rows = [
    ck && [ck.name, cook],
    c && [c.name, clean],
    q.coupon > 0 && ["Coupon " + code, -q.coupon],
    deep && ["Deep clean (one time)", DEEP_PRICE],
  ].filter(Boolean);

  const details = () => [
    `Start date: ${f.d}`,
    ck && `Cook at home: ${ck.name}. ${cook === COOK[0].v ? f.cslot + ". " : ""}Food: ${f.spice}`,
    c && `Cleaning: ${c.name}`,
    deep && "Deep clean: one visit",
    cleaning && `Cleaning time: ${f.slot}; ${f.key}`,
    q.coupon > 0 && `Coupon: ${code}`,
    `Total: ${fmt(q.total)}`,
  ].filter(Boolean);

  const submit = (e) => {
    e.preventDefault();
    if (!isCustomer) return booking.setErr("Please log in as a customer to book.");
    if (!q.total) return booking.setErr("Choose a cook or a cleaning plan first.");
    if (!/^[6-9]\d{9}$/.test(f.p.replace(/\D/g, "").slice(-10))) return booking.setErr("Enter a valid 10-digit mobile number.");
    if (f.d < today) return booking.setErr("Pick a start date from today onwards.");
    const lines = details();
    booking.send({ name: f.n, phone: f.p, address: f.a, total: q.total, lines, summary: [`Name: ${f.n}`, `Phone: ${f.p}`, `Address: ${f.a}`, ...lines] });
  };

  const clear = () => {
    store.clear(["form", "history", "cook", "clean", "deep"]);
    setF(BLANK); booking.reset(); setCook(0); setClean(0); setDeep(false);
  };

  const field = (k, label, props) => (
    <label className="f">{label}<input value={f[k]} onChange={set(k)} required {...props} /></label>
  );
  const sel = (k, label, opts, off) => (
    <label className="f">{label}
      <select value={f[k]} onChange={set(k)} disabled={off}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );

  return (
    <form onSubmit={submit}>
      <BookingLogin user={user} back="/home-services/#book" />
      <fieldset>
        <legend>Cook at your home</legend>
        {[[0, "No cook"], ...COOK.map((x) => [x.v, x.name])].map(([v, l]) => (
          <Opt key={v} name="cook" value={v} label={l} price={v} checked={cook === v} onChange={() => setCook(v)} />
        ))}
        {sel("cslot", "Cook's visit time", COOK_SLOTS, cook !== COOK[0].v)}
        {sel("spice", "Food preference", SPICE, !cook)}
        <p className="hint">The cook comes to your room and cooks from your groceries.</p>
      </fieldset>
      <fieldset>
        <legend>Cleaning</legend>
        {[[0, "No cleaning"], ...MONTHLY_CLEAN.map((x) => [x.v, x.name])].map(([v, l]) => (
          <Opt key={v} name="clean" value={v} label={l} price={v} checked={clean === v} onChange={() => setClean(v)} />
        ))}
        <Opt type="checkbox" name="deep" value="deep" label="Add one deep clean" price={DEEP_PRICE} checked={deep} onChange={(e) => setDeep(e.target.checked)} />
        {sel("slot", "Preferred time", SLOTS, !cleaning)}
        {sel("key", "Access to your room", KEYS, !cleaning)}
      </fieldset>
      <div>
        {field("n", "Your name", { autoComplete: "name" })}
        {field("p", "Phone number", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
      </div>
      <div>
        {field("a", "Room address or building", { autoComplete: "street-address" })}
        {field("d", "Start date", { type: "date", min: today })}
        {field("code", "Coupon code (optional)", { required: false, autoComplete: "off" })}
        {code && <p className="hint">{COUPONS[code] ? "Coupon applied." : "Code not recognised."}</p>}
      </div>
      {booking.err && <p className="err" role="alert">{booking.err}</p>}
      <div className="sum">
        <div>
          <span className="tot">{fmt(q.total)}</span>
          <small>{q.total ? (q.monthly ? "Monthly total" : "Total") + (q.monthly && deep ? " plus one-time deep clean" : "") : "Select at least one service"}</small>
          {rows.length > 0 && (
            <ul className="brk">
              {rows.map(([l, a]) => <li key={l}><span>{l}</span><span>{a < 0 ? "− " : ""}{fmt(Math.abs(a))}</span></li>)}
            </ul>
          )}
        </div>
        <button className="btn" type="submit" disabled={booking.busy || !isCustomer}>{booking.busy ? "Sending…" : "Request booking"}</button>
      </div>
      <BookingResult done={booking.done} hist={booking.hist} onClear={clear} />
    </form>
  );
}

const EXTRA_CSS = `
.hs-art{display:grid;grid-template-columns:1fr 1fr;gap:14px;justify-self:center;max-width:300px;padding:22px;background:radial-gradient(circle,#ffe39a 0 60%,transparent 61%)}
.hs-art svg{width:100%;height:auto}
@media (max-width:820px){.hs-art{max-width:200px;order:-1}}
`;

export default function HomeServices() {
  const [cook, setCook] = useState(() => ok(store.get("cook", 0), COOK));
  const [clean, setClean] = useState(() => ok(store.get("clean", 0), MONTHLY_CLEAN));
  const [deep, setDeep] = useState(() => store.get("deep", false) === true);
  useEffect(() => { store.set("cook", cook); store.set("clean", clean); store.set("deep", deep); }, [cook, clean, deep]);
  const go = () => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="othuaa">
      <style>{CSS + EXTRA_CSS}</style>
      <ServiceHeader active="/home-services/" />

      <div className="wrap">
        <nav>
          <b>Home Services</b>
          <a className="btn" href="#book">Book now</a>
        </nav>
        <header className="hero">
          <div>
            <h1>A cook and a clean room, at your home.</h1>
            <p>A cook who makes fresh meals in your kitchen, and regular room cleaning for tenants of our rented rooms. No cooking after work, no weekend mopping. Pay once a month.</p>
            <div className="row">
              <a className="btn" href="#book">Build my plan</a>
              <a className="btn ghost" href="#cooking">See services</a>
            </div>
          </div>
          <div className="hs-art">
            {["thali", "broom", "mop", "spray"].map((k) => <Svg key={k} k={k} />)}
          </div>
        </header>
      </div>

      <section id="cooking">
        <div className="wrap">
          <h2>Cooking</h2>
          <p className="lead">Prefer your own kitchen? A cook visits your room and makes fresh meals from the groceries you buy.</p>
          <div className="grid">
            {COOK.map((p) => (
              <PlanCard key={p.v} p={p} price={p.v} unit="month" pics={p.pics} label="Choose plan"
                selected={cook === p.v} onChoose={() => { setCook(p.v); go(); }} />
            ))}
          </div>
        </div>
      </section>

      <section id="cleaning" className="band">
        <div className="wrap">
          <h2>Cleaning</h2>
          <p className="lead">A trained cleaner visits your room at a time you pick. Bring-your-own supplies are not needed.</p>
          <div className="grid" style={{ marginBottom: 34 }}>
            {CLEAN.map((p) => {
              const isDeep = p.v === "deep";
              return (
                <PlanCard key={p.v} p={p} price={isDeep ? p.price : p.v} unit={p.unit} pic={p.pic}
                  label={isDeep ? "Add deep clean" : "Choose plan"}
                  selected={isDeep ? deep : clean === p.v}
                  onChoose={() => { isDeep ? setDeep(!deep) : setClean(p.v); go(); }} />
              );
            })}
          </div>
          <h2 style={{ fontSize: 26, marginBottom: 16 }}>How it works</h2>
          <ol className="steps">
            {STEPS.map(([t, d]) => (
              <li key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section id="book">
        <div className="wrap">
          <h2>Build your plan</h2>
          <p className="lead">Choose a cook, cleaning, or both, and send your booking. Looking for delivered meals? See <a href="/tiffin/"><b>Tiffin</b></a>.</p>
          <Builder cook={cook} clean={clean} deep={deep} setCook={setCook} setClean={setClean} setDeep={setDeep} />
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 style={{ marginBottom: 16 }}>Questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      <footer>
        <div className="wrap">Home services are offered to tenants of listed rooms. Prices shown are monthly unless noted.</div>
      </footer>
    </div>
  );
}
