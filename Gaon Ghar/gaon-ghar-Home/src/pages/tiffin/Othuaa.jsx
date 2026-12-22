import { useState, useEffect } from "react";
import BookingLogin from "../../components/BookingLogin.jsx";
import ServiceHeader from "../../components/ServiceHeader.jsx";
import {
  BookingResult, COUPONS, CSS, Opt, Pics, PlanCard, SPICE, Svg, fmt, makeStore, ok, todayStr,
  useBooking, useCustomerFill,
} from "./shared.jsx";

// Othuaa: home-cooked tiffin for tenants. Cleaning and home cook are on the Home Services page.

// ---- Settings: edit these ----
const SUNDAY_PRICE = 400; // monthly add-on for Sunday meals
const SPECIAL_PRICE = 180; // one special lunch or dinner plate
const SPECIAL_DISH = "Paneer sabzi, dal, jeera rice, 4 rotis, sweet and salad"; // edit to your real special

const store = makeStore("othuaa:");
const MEALS=[
{v:2400,name:'Lunch only',pics:['thali'],pts:['Delivered 12:30 to 1:30 pm','Pause up to 4 days a month']},
{v:4400,name:'Lunch + dinner',pick:1,pics:['thali','dinner'],pts:['Lunch by 1 pm, dinner by 8 pm','Choose plain or less-spice meals']},
{v:6000,name:'All three meals',pics:['breakfast','thali','dinner'],pts:['Breakfast, lunch and dinner','Sunday special thali included']}];
const MENU={Mon:['Rajma, jeera rice, roti, salad','Mix veg, dal tadka, roti, rice'],Tue:['Kadhi, rice, roti, aloo fry','Paneer bhurji, dal, roti'],Wed:['Chole, rice, roti, onion salad','Lauki sabzi, dal fry, roti'],Thu:['Dal makhani, rice, roti, bhindi','Aloo gobhi, dal, roti, curd'],Fri:['Matar paneer, pulao, roti, raita','Baingan bharta, dal, roti'],Sat:['Veg biryani, raita, roti, sweet','Kofta curry, rice, roti']};
const STEPS=[['Pick a plan','Choose a tiffin plan or a one-time special meal.'],['A provider accepts','A tiffin provider accepts your booking and calls you.'],['Meals start','First tiffin arrives on your chosen date.'],['Pay monthly','One bill by UPI or cash. Change or stop anytime.']];
const FAQ=[['Is the food pure vegetarian?','Yes. All meals are cooked fresh each day in a vegetarian kitchen, with less oil and spice on request.'],['What if I\'m away for a few days?','Tell us a day before and we pause your tiffin. Paused days are adjusted in your next bill.'],['Can I cancel anytime?','Yes. Give us 3 days\' notice and we stop the service at the end of the paid period.'],['Need a cook or cleaning?','See Home Services for room cleaning and a cook who comes to your home.']];

const DAYS = Object.keys(MENU);
const TODAY = DAYS[(new Date().getDay() + 6) % 7]; // undefined on Sunday
const SPECIAL = ["No special meal", "Special lunch", "Special dinner"];
const QTY = ["1", "2", "3", "4", "5", "6"];
const BLANK = { n: "", p: "", a: "", d: "", sp: SPECIAL[0], sd: "", qty: "1", code: "", spice: SPICE[0], sun: false };

const quote = (meal, sunday, rate, special = 0) => {
  const sun = meal > 0 && meal !== MEALS[2].v && sunday ? SUNDAY_PRICE : 0;
  const monthly = meal + sun;
  const coupon = Math.round(monthly * rate);
  return { sun, coupon, total: monthly - coupon + special };
};

function Menu() {
  const [day, setDay] = useState(TODAY || "Mon");
  return (
    <>
      <div className="tabs" role="tablist">
        {Object.keys(MENU).map((d) => (
          <button key={d} role="tab" aria-selected={d === day} onClick={() => setDay(d)}>{d}{d === TODAY ? " (today)" : ""}</button>
        ))}
      </div>
      <div className="menu card" role="tabpanel">
        {[["thali", "Lunch", 0], ["dinner", "Dinner", 1]].map(([k, t, i]) => (
          <div key={k}>
            <Pics items={[k]} />
            <h3>{t}</h3>
            <p>{MENU[day][i]}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Builder({ meal, setMeal }) {
  const today = todayStr();
  const [f, setF] = useState(() => {
    const s = { ...BLANK, ...store.get("form", {}) };
    return { ...s, d: s.d < today ? "" : s.d, sd: s.sd < today ? "" : s.sd };
  });
  useEffect(() => { store.set("form", f); }, [f]);
  const { user, isCustomer } = useCustomerFill(setF);
  const booking = useBooking(store, "tiffin");

  const code = f.code.trim().toUpperCase();
  const spN = f.sp === SPECIAL[0] ? 0 : Number(f.qty) || 1;
  const hasPlan = meal > 0;
  const q = quote(meal, f.sun, COUPONS[code] || 0, spN * SPECIAL_PRICE);
  const m = MEALS.find((x) => x.v === meal);
  const sunIncluded = m && m.v === MEALS[2].v;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const rows = [
    m && [m.name, meal],
    q.sun > 0 && ["Sunday meals", q.sun],
    q.coupon > 0 && ["Coupon " + code, -q.coupon],
    spN > 0 && [`${f.sp} x ${spN} (one time)`, spN * SPECIAL_PRICE],
  ].filter(Boolean);

  const details = () => [
    hasPlan && `Start date: ${f.d}`,
    m && `Tiffin: ${m.name}${q.sun ? " + Sunday meals" : ""}. Food: ${f.spice}`,
    spN > 0 && `${f.sp}: ${spN} plate${spN > 1 ? "s" : ""} on ${f.sd}`,
    q.coupon > 0 && `Coupon: ${code}`,
    `Total: ${fmt(q.total)}`,
  ].filter(Boolean);

  const submit = (e) => {
    e.preventDefault();
    if (!isCustomer) return booking.setErr("Please log in as a customer to book.");
    if (!q.total) return booking.setErr("Choose a tiffin plan or a special meal first.");
    if (!/^[6-9]\d{9}$/.test(f.p.replace(/\D/g, "").slice(-10))) return booking.setErr("Enter a valid 10-digit mobile number.");
    if (hasPlan && f.d < today) return booking.setErr("Pick a start date from today onwards.");
    if (spN > 0 && f.sd < today) return booking.setErr("Pick a date for your special meal, from today onwards.");
    const lines = details();
    booking.send({ name: f.n, phone: f.p, address: f.a, total: q.total, lines, summary: [`Name: ${f.n}`, `Phone: ${f.p}`, `Address: ${f.a}`, ...lines] });
  };

  const clear = () => {
    store.clear(["form", "history", "meal"]);
    setF(BLANK); booking.reset(); setMeal(0);
  };

  const mealOpts = [[0, "No tiffin"], ...MEALS.map((x) => [x.v, x.name])];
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
      <BookingLogin user={user} back="/tiffin/#book" />
      <fieldset>
        <legend>Tiffin</legend>
        {mealOpts.map(([v, l]) => (
          <Opt key={v} name="meal" value={v} label={l} price={v} checked={meal === v} onChange={() => setMeal(v)} />
        ))}
      </fieldset>
      <fieldset>
        <legend>Food extras</legend>
        {m && !sunIncluded
          ? <Opt type="checkbox" name="sun" value="sun" label="Add Sunday meals" price={SUNDAY_PRICE} checked={f.sun} onChange={(e) => setF({ ...f, sun: e.target.checked })} />
          : <p className="hint">{m ? "Sunday meals are already part of your plan." : "Choose a tiffin plan to add Sunday meals."}</p>}
        {sel("spice", "Food preference", SPICE, !m)}
      </fieldset>
      <fieldset>
        <legend>Special meal</legend>
        {sel("sp", "One-time special", SPECIAL)}
        <p className="hint">{SPECIAL_DISH}. {fmt(SPECIAL_PRICE)} a plate, delivered once. Works with or without a plan.</p>
        {sel("qty", "Plates", QTY, !spN)}
        {field("sd", "Date for the special meal", { type: "date", min: today, required: spN > 0, disabled: !spN })}
      </fieldset>
      <div>
        {field("n", "Your name", { autoComplete: "name" })}
        {field("p", "Phone number", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
        {field("a", "Room address or building", { autoComplete: "street-address" })}
        {field("d", "Start date", { type: "date", min: today, required: hasPlan, disabled: !hasPlan })}
        {field("code", "Coupon code (optional)", { required: false, autoComplete: "off" })}
        {code && <p className="hint">{COUPONS[code] ? "Coupon applied." : "Code not recognised."}</p>}
      </div>
      {booking.err && <p className="err" role="alert">{booking.err}</p>}
      <div className="sum">
        <div>
          <span className="tot">{fmt(q.total)}</span>
          <small>{q.total ? (hasPlan ? "Monthly total" : "Total") + (hasPlan && spN ? " plus one-time special" : "") : "Select a plan or a special meal"}</small>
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

export default function Othuaa() {
  const [meal, setMeal] = useState(() => ok(store.get("meal", 0), MEALS));
  useEffect(() => { store.set("meal", meal); }, [meal]);
  const go = () => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="othuaa">
      <style>{CSS}</style>
      <ServiceHeader active="/tiffin/" />

      <div className="wrap">
        <nav>
          <b>Othuaa Tiffin</b>
          <a className="btn" href="#book">Book now</a>
        </nav>
        <header className="hero">
          <div>
            <h1>Home-cooked tiffin, at your door.</h1>
            <p>Fresh veg meals every day for tenants of our rented rooms. No cooking after work. Pay once a month.</p>
            <div className="row">
              <a className="btn" href="#book">Build my plan</a>
              <a className="btn ghost" href="#meals">See meal plans</a>
            </div>
          </div>
          <Svg k="tiffin" cls="tiffin" vb="0 0 240 300" />
        </header>
      </div>

      <section id="meals">
        <div className="wrap">
          <h2>Tiffin plans</h2>
          <p className="lead">Each tiffin has dal or sabzi, rice, 4 rotis, salad and a sweet or curd on some days. Monday to Saturday. Sunday meals are optional.</p>
          <div className="grid">
            {MEALS.map((p) => (
              <PlanCard key={p.v} p={p} price={p.v} unit="month" pics={p.pics} label="Choose plan"
                selected={meal === p.v} onChoose={() => { setMeal(p.v); go(); }} />
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>This week's menu</h2>
          <p className="lead">The menu repeats weekly, so you always know what's coming.</p>
          <Menu />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 style={{ fontSize: 26, marginBottom: 16 }}>How it works</h2>
          <ol className="steps">
            {STEPS.map(([t, d]) => (
              <li key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
          <p className="lead" style={{ margin: "26px 0 0" }}>
            Want a cook at your home or room cleaning? <a href="/home-services/"><b>See Home Services</b></a>
          </p>
        </div>
      </section>

      <section id="book">
        <div className="wrap">
          <h2>Build your plan</h2>
          <p className="lead">Pick a tiffin plan, add Sunday meals or a one-time special, and send your booking.</p>
          <Builder meal={meal} setMeal={setMeal} />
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
        <div className="wrap">Othuaa tiffin is offered to tenants of listed rooms. Prices shown are monthly unless noted.</div>
      </footer>
    </div>
  );
}
