import { useState, useEffect } from "react";
import { submitOrder } from "../../orders.js";
import { useAccount } from "../../useCustomer.js";
import BookingLogin from "../../components/BookingLogin.jsx";

// Othuaa: tiffin and house cleaning page for a room rental site.
// Drop this file into your React project and render <Othuaa />.

const fmt = (n) => "₹" + n.toLocaleString("en-IN");

// ---- Settings: edit these ----
const OWNER_WHATSAPP = "919999999999"; // country code + number, no + or spaces
const COUPONS = { OTHUAA5: 0.05, FIRSTMONTH: 0.1 }; // code: fraction off the monthly total
const SUNDAY_PRICE = 400; // monthly add-on for Sunday meals
const DEEP_PRICE = 499; // one deep clean
const SPECIAL_PRICE = 180; // one special lunch or dinner plate
const SPECIAL_DISH = "Paneer sabzi, dal, jeera rice, 4 rotis, sweet and salad"; // edit to your real special

// Saves choices on the visitor's own device so a refresh does not lose them.
const store = {
  get(k, d) { try { const v = localStorage.getItem("othuaa:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("othuaa:" + k, JSON.stringify(v)); } catch {} },
};
const todayStr = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const T='<rect x="4" y="4" width="92" height="92" rx="18" fill="#dcebe6"/>';
const I={
thali:'<circle cx="50" cy="50" r="46" fill="#c9d3d6"/><circle cx="50" cy="50" r="38" fill="#e6ecee"/><circle cx="32" cy="34" r="12" fill="#f2b21b"/><circle cx="68" cy="34" r="12" fill="#d8452e"/><circle cx="32" cy="66" r="12" fill="#fbfaf4"/><circle cx="68" cy="66" r="12" fill="#8fa86a"/><circle cx="50" cy="50" r="10" fill="#e0a85a"/>',
dinner:'<path d="M66 8a16 16 0 1 0 22 22a13 13 0 0 1-22-22z" fill="#f2b21b"/><ellipse cx="42" cy="80" rx="34" ry="9" fill="#d9a04f"/><ellipse cx="42" cy="74" rx="34" ry="9" fill="#e8b868"/><path d="M20 40h44a22 22 0 0 1-44 0z" fill="#b4c1c5"/><ellipse cx="42" cy="40" rx="22" ry="5" fill="#d8452e"/>',
breakfast:'<circle cx="40" cy="62" r="32" fill="#e6ecee" stroke="#c9d3d6" stroke-width="4"/><circle cx="40" cy="62" r="22" fill="#e0a85a"/><path d="M22 62h36" stroke="#c98f3f" stroke-width="3" stroke-linecap="round"/><rect x="66" y="18" width="26" height="24" rx="6" fill="#c9d3d6"/><path d="M92 24h4a5 5 0 0 1 0 12h-4" fill="none" stroke="#c9d3d6" stroke-width="3"/><path d="M74 12q-3-4 0-8M84 12q-3-4 0-8" fill="none" stroke="#9fb0b3" stroke-width="2.5" stroke-linecap="round"/>',
broom:T+'<path d="M62 14L42 56" stroke="#8a6a3c" stroke-width="6" stroke-linecap="round"/><path d="M26 56h30l8 30H18z" fill="#f2b21b"/><path d="M30 64v18M40 64v18M50 64v18" stroke="#c98f3f" stroke-width="3"/><path d="M76 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#2b8a7a"/>',
mop:T+'<path d="M68 12L56 50" stroke="#8a6a3c" stroke-width="6" stroke-linecap="round"/><path d="M22 52h40l-5 34H27z" fill="#2b8a7a"/><ellipse cx="42" cy="52" rx="20" ry="5" fill="#8ccfc2"/><circle cx="32" cy="38" r="5" fill="#fff" stroke="#8ccfc2" stroke-width="2"/><circle cx="46" cy="30" r="3.5" fill="#fff" stroke="#8ccfc2" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#fff" stroke="#8ccfc2" stroke-width="2"/>',
spray:T+'<rect x="28" y="46" width="30" height="40" rx="7" fill="#d8452e"/><rect x="36" y="34" width="14" height="14" fill="#4a5a5e"/><path d="M32 22h32v12H36z" fill="#4a5a5e"/><circle cx="74" cy="26" r="3" fill="#2b8a7a"/><circle cx="82" cy="34" r="2.5" fill="#2b8a7a"/><circle cx="76" cy="40" r="2" fill="#2b8a7a"/><rect x="34" y="58" width="18" height="14" rx="3" fill="#fbfaf4"/>',
tiffin:'<path d="M70 70 Q120 -5 170 70" fill="none" stroke="#9fb0b3" stroke-width="9" stroke-linecap="round"/><g class="tier t1"><rect x="40" y="62" width="160" height="40" rx="10" fill="#c9d3d6"/><rect x="40" y="62" width="160" height="10" rx="5" fill="#e6ecee"/><circle cx="120" cy="88" r="6" fill="#f2b21b"/></g><g class="tier t2"><rect x="40" y="106" width="160" height="42" rx="10" fill="#b4c1c5"/><rect x="40" y="106" width="160" height="10" rx="5" fill="#d5dee0"/><circle cx="120" cy="133" r="6" fill="#d8452e"/></g><g class="tier t3"><rect x="40" y="152" width="160" height="42" rx="10" fill="#c9d3d6"/><rect x="40" y="152" width="160" height="10" rx="5" fill="#e6ecee"/><circle cx="120" cy="179" r="6" fill="#f2b21b"/></g><g class="tier t4"><rect x="40" y="198" width="160" height="42" rx="10" fill="#b4c1c5"/><rect x="40" y="198" width="160" height="10" rx="5" fill="#d5dee0"/><circle cx="120" cy="225" r="6" fill="#d8452e"/></g><rect x="30" y="246" width="180" height="12" rx="6" fill="#8fa1a5"/>'};
const LBL={thali:'Lunch thali',dinner:'Dinner curry and roti',breakfast:'Breakfast with chai',broom:'Broom for weekly cleaning',mop:'Mop and bucket',spray:'Spray bottle for deep cleaning'};
const MEALS=[
{v:2400,name:'Lunch only',pics:['thali'],pts:['Delivered 12:30 to 1:30 pm','Pause up to 4 days a month']},
{v:4400,name:'Lunch + dinner',pick:1,pics:['thali','dinner'],pts:['Lunch by 1 pm, dinner by 8 pm','Choose plain or less-spice meals']},
{v:6000,name:'All three meals',pics:['breakfast','thali','dinner'],pts:['Breakfast, lunch and dinner','Sunday special thali included']}];
const CLEAN=[
{v:800,name:'Weekly clean',unit:'month',pic:'broom',pts:['Sweeping and mopping, once a week','Bathroom wash, dusting, bin change']},
{v:1400,name:'Twice a week',unit:'month',pic:'mop',pts:['Everything in weekly, twice','Kitchen platform and sink wipe']},
{v:'deep',price:DEEP_PRICE,name:'Deep clean',unit:'visit',pic:'spray',pts:['Fans, windows, cabinets, floor scrub','Good for move-in or move-out']}];
const MENU={Mon:['Rajma, jeera rice, roti, salad','Mix veg, dal tadka, roti, rice'],Tue:['Kadhi, rice, roti, aloo fry','Paneer bhurji, dal, roti'],Wed:['Chole, rice, roti, onion salad','Lauki sabzi, dal fry, roti'],Thu:['Dal makhani, rice, roti, bhindi','Aloo gobhi, dal, roti, curd'],Fri:['Matar paneer, pulao, roti, raita','Baingan bharta, dal, roti'],Sat:['Veg biryani, raita, roti, sweet','Kofta curry, rice, roti']};
const STEPS=[['Pick a plan','Choose meals, cleaning or both below.'],['We confirm','We call you within a few hours to fix timings.'],['Service starts','First tiffin and clean on your chosen date.'],['Pay monthly','One bill by UPI or cash. Change or stop anytime.']];
const FAQ=[['Is the food pure vegetarian?','Yes. All meals are cooked fresh each day in a vegetarian kitchen, with less oil and spice on request.'],['What if I\'m away for a few days?','Tell us a day before and we pause your tiffin. Paused days are adjusted in your next bill.'],['Do I need to be in the room for cleaning?','No. You can leave a key with the owner or choose a time when you are home.'],['Can I cancel anytime?','Yes. Give us 3 days\' notice and we stop the service at the end of the paid period.']];


const DAYS = Object.keys(MENU);
const TODAY = DAYS[(new Date().getDay() + 6) % 7]; // undefined on Sunday
const ok = (v, list) => (v === 0 || list.some((p) => p.v === v) ? v : 0);
const SPICE = ["Regular spice", "Less spice", "Plain, minimal oil and spice"];
const SLOTS = ["Morning (8 to 11 am)", "Afternoon (12 to 3 pm)", "Evening (4 to 7 pm)"];
const KEYS = ["I will be home", "Key with the owner"];
// Home cook: a cook visits the customer's room and cooks there. Edit names, prices and points freely.
const COOK = [
  { v: 2200, name: "Cook, one meal a day", pics: ["thali"], pts: ["Cook visits your room once a day", "Cooks one fresh meal from your groceries"] },
  { v: 3800, name: "Cook, two meals a day", pics: ["thali", "dinner"], pts: ["Cook visits morning and evening", "Lunch and dinner from your groceries", "Kitchen platform wiped after cooking"] },
];
const COOK_SLOTS = ["Morning (6 to 9 am)", "Evening (5 to 8 pm)"];
const SPECIAL = ["No special meal", "Special lunch", "Special dinner"];
const QTY = ["1", "2", "3", "4", "5", "6"];
const BLANK = { cslot: COOK_SLOTS[0], n: "", p: "", a: "", d: "", sp: SPECIAL[0], sd: "", qty: "1", code: "", spice: SPICE[0], slot: SLOTS[0], key: KEYS[0], sun: false };

const quote = (meal, clean, deep, sunday, rate, special = 0, cook = 0) => {
  const sun = meal > 0 && meal !== MEALS[2].v && sunday ? SUNDAY_PRICE : 0;
  const base = meal + clean + sun;
  const monthly = base + cook;
  const bundle = meal > 0 && clean > 0 ? Math.round(base * 0.1) : 0;
  const coupon = Math.round((monthly - bundle) * rate);
  const once = (deep ? DEEP_PRICE : 0) + special;
  return { sun, bundle, coupon, rate, total: monthly - bundle - coupon + once };
};

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Source+Sans+3:wght@400;600&display=swap");

:root{--bg:#f3f7f4;--surface:#fff;--ink:#17323a;--muted:#546a70;--line:#d5e0dc;--gold:#f2b21b;--on-gold:#17323a;--chili:#d8452e;--band:#ffefc2;--on-band:#17323a;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);color-scheme:light}
*{box-sizing:border-box}
html{scroll-padding-top:env(safe-area-inset-top,0px);scroll-behavior:smooth}
body{margin:0;background:var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Ccircle cx='20' cy='20' r='3' fill='%23f2b21b' fill-opacity='.45'/%3E%3Cpath d='M80 76l2 5 5 2-5 2-2 5-2-5-5-2 5-2z' fill='%232b8a7a' fill-opacity='.25'/%3E%3C/svg%3E");color:var(--ink);font:400 17px/1.55 "Source Sans 3",system-ui,sans-serif}
h1,h2,h3{font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;line-height:1.1;margin:0}
a{color:inherit}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
nav{display:flex;justify-content:space-between;align-items:center;padding:18px 0}
nav b{font-family:"Bricolage Grotesque",sans-serif;font-size:19px}
nav a.btn{padding:9px 16px;font-size:15px}
.btn{display:inline-block;background:var(--gold);color:var(--on-gold);font-weight:600;border:0;border-radius:999px;padding:14px 26px;font-size:17px;text-decoration:none;cursor:pointer;font-family:inherit}
.btn.ghost{background:transparent;color:var(--ink);border:2px solid var(--ink)}
.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:30px;align-items:center;padding:30px 0 70px}
.hero h1{font-size:clamp(38px,6vw,64px);font-weight:800;letter-spacing:-.02em}
.hero p{color:var(--muted);font-size:19px;max-width:30em;margin:18px 0 26px}
.hero .row{display:flex;gap:12px;flex-wrap:wrap}
.tiffin{width:100%;max-width:320px;justify-self:center;padding:22px;background:radial-gradient(circle,#ffe39a 0 60%,transparent 61%)}
.tiffin .tier{transform-origin:center;animation:drop .7s cubic-bezier(.2,.9,.3,1) both}
.tiffin .t2{animation-delay:.12s}.tiffin .t3{animation-delay:.24s}.tiffin .t4{animation-delay:.36s}
@keyframes drop{from{transform:translateY(-40px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.tiffin .tier{animation:none}html{scroll-behavior:auto}}
section{padding:60px 0}
section h2{font-size:clamp(28px,4vw,40px);font-weight:700;margin-bottom:10px}
.lead{color:var(--muted);max-width:36em;margin:0 0 30px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:24px}
.card.pick{border:2px solid var(--gold)}
.card h3{font-size:22px;margin-bottom:6px}
.price{font:800 30px "Bricolage Grotesque",sans-serif;margin:10px 0 2px}
.price small{font:400 15px "Source Sans 3",sans-serif;color:var(--muted)}
.card ul{padding-left:18px;margin:12px 0 0;color:var(--muted)}
.tag{display:inline-block;background:var(--gold);color:var(--on-gold);font-size:13px;font-weight:600;border-radius:6px;padding:2px 8px;margin-bottom:8px}
.tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:14px;padding-bottom:4px}
.tabs button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px 16px;font:600 15px inherit;font-family:inherit;cursor:pointer;white-space:nowrap}
.tabs button[aria-selected="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.menu{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.menu h3{font-size:18px;margin-bottom:6px}
.menu p{margin:0;color:var(--muted)}
.band{background:var(--band);color:var(--on-band)}
.band .lead{color:var(--muted)}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;counter-reset:s;list-style:none;padding:0;margin:0}
.steps li{counter-increment:s;border-top:3px solid var(--gold);padding-top:12px}
.steps li::before{content:"Step " counter(s);display:block;font-weight:600;color:var(--chili);font-size:14px}
.steps b{display:block;font-family:"Bricolage Grotesque",sans-serif;font-size:19px;margin:2px 0 4px}
.steps span{color:var(--muted);font-size:16px}
form{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}
fieldset{border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:16px 18px;margin:0;min-width:0}
legend{font:700 17px "Bricolage Grotesque",sans-serif;padding:0 6px}
.opt{display:flex;justify-content:space-between;gap:10px;padding:9px 6px;cursor:pointer;border-radius:8px}
.opt:hover{background:var(--bg)}
.opt input{accent-color:var(--chili);margin-right:8px}
.opt em{font-style:normal;color:var(--muted);white-space:nowrap}
label.f{display:block;font-weight:600;font-size:15px;margin-bottom:12px}
label.f input,label.f select{display:block;width:100%;margin-top:4px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.sum{grid-column:1/-1;background:var(--surface);border:2px solid var(--gold);border-radius:14px;padding:20px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.sum .tot{font:800 34px "Bricolage Grotesque",sans-serif}
.sum small{display:block;color:var(--muted)}
#done{grid-column:1/-1;background:var(--surface);border-left:6px solid var(--gold);border-radius:8px;padding:16px 20px}
details{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px 18px;margin-bottom:10px}
summary{font-weight:600;cursor:pointer}
details p{margin:8px 0 0;color:var(--muted)}
footer{padding:30px 0 50px;color:var(--muted);font-size:15px}
.pic{display:flex;gap:6px;margin-bottom:12px}.pic svg{width:64px;height:64px}.menu .pic svg{width:88px;height:88px}
@media (max-width:820px){.hero,.menu,form{grid-template-columns:1fr}.grid{grid-template-columns:1fr}.steps{grid-template-columns:1fr 1fr}.tiffin{max-width:200px;order:-1}}
.btn.sm{padding:8px 18px;font-size:15px;margin-top:16px}.btn.sm[aria-pressed="true"]{background:var(--gold);color:var(--on-gold);border-color:var(--gold)}.card .pic svg{width:72px;height:72px}
.brk{list-style:none;margin:10px 0 0;padding:0;font-size:15px;color:var(--muted)}.brk li{display:flex;justify-content:space-between;gap:28px}
.row2{display:flex;gap:10px;flex-wrap:wrap}.row2 .btn{margin-top:12px}
.err{grid-column:1/-1;color:var(--chili);font-weight:600;margin:0}
.hint{font-size:14px;color:var(--muted);margin:6px 6px 12px}
.hist{grid-column:1/-1}.hist details{margin-bottom:12px}.hist details p a{color:var(--ink)}
.link{background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;font:inherit;font-size:14px;padding:0}
label.f select:disabled{opacity:.5}
`;

const Svg = ({ k, cls, vb = "0 0 100 100" }) => (
  <svg viewBox={vb} className={cls} role="img" aria-label={LBL[k] || "Tiffin carrier with four tiers"} dangerouslySetInnerHTML={{ __html: I[k] }} />
);
const Pics = ({ items }) => (
  <div className="pic">{items.map((k) => <Svg key={k} k={k} />)}</div>
);

function PlanCard({ p, price, unit, pics, pic, selected, label, onChoose }) {
  return (
    <div className={"card" + (p.pick ? " pick" : "")}>
      {p.pick && <span className="tag">Most chosen</span>}
      {pic ? <div className="pic"><Svg k={pic} /></div> : <Pics items={pics} />}
      <h3>{p.name}</h3>
      <div className="price">{fmt(price)} <small>/ {unit}</small></div>
      <ul>{p.pts.map((t) => <li key={t}>{t}</li>)}</ul>
      <button type="button" className="btn ghost sm" aria-pressed={selected} onClick={onChoose}>
        {selected ? "Selected" : label}
      </button>
    </div>
  );
}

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

function Opt({ name, value, checked, label, price, type = "radio", onChange }) {
  return (
    <label className="opt">
      <span><input type={type} name={name} value={value} checked={checked} onChange={onChange} />{label}</span>
      <em>{fmt(price)}</em>
    </label>
  );
}

function Builder({ meal, clean, deep, cook, setMeal, setClean, setDeep, setCook }) {
  const today = todayStr();
  const [f, setF] = useState(() => {
    const s = { ...BLANK, ...store.get("form", {}) };
    return { ...s, d: s.d < today ? "" : s.d, sd: s.sd < today ? "" : s.sd };
  });
  const [done, setDone] = useState(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);

  // Booking needs a customer account; fill in empty details from it.
  const user = useAccount();
  const isCustomer = user?.role === "customer";
  useEffect(() => {
    if (isCustomer) setF((s) => ({ ...s, n: s.n || user.name, p: s.p || user.phone, a: s.a || user.address || "" }));
  }, [isCustomer]); // run once, when we learn the user is a customer
  const [hist, setHist] = useState(() => store.get("history", []));
  useEffect(() => { store.set("form", f); }, [f]);

  const code = f.code.trim().toUpperCase();
  const spN = f.sp === SPECIAL[0] ? 0 : Number(f.qty) || 1;
  const hasPlan = meal > 0 || clean > 0 || cook > 0 || deep;
  const q = quote(meal, clean, deep, f.sun, COUPONS[code] || 0, spN * SPECIAL_PRICE, cook);
  const m = MEALS.find((x) => x.v === meal);
  const c = CLEAN.find((x) => x.v === clean);
  const ck = COOK.find((x) => x.v === cook);
  const sunIncluded = m && m.v === MEALS[2].v;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const wa = (text) => `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(text)}`;

  const rows = [
    m && [m.name, meal],
    ck && [ck.name, cook],
    q.sun > 0 && ["Sunday meals", q.sun],
    c && [c.name, clean],
    q.bundle > 0 && ["Bundle saving (10%)", -q.bundle],
    q.coupon > 0 && ["Coupon " + code, -q.coupon],
    deep && ["Deep clean (one time)", DEEP_PRICE],
    spN > 0 && [`${f.sp} x ${spN} (one time)`, spN * SPECIAL_PRICE],
  ].filter(Boolean);

  const summary = (id, total) => [
    "*New Othuaa booking* " + id,
    `Name: ${f.n}`, `Phone: ${f.p}`, `Address: ${f.a}`, hasPlan && `Start date: ${f.d}`,
    m && `Tiffin: ${m.name}${q.sun ? " + Sunday meals" : ""}. Food: ${f.spice}`,
    ck && `Home cook: ${ck.name}. ${cook === COOK[0].v ? f.cslot + ". " : ""}Food: ${f.spice}`,
    c && `Cleaning: ${c.name}`,
    deep && "Deep clean: one visit",
    (c || deep) && `Cleaning time: ${f.slot}; ${f.key}`,
    spN > 0 && `${f.sp}: ${spN} plate${spN > 1 ? "s" : ""} on ${f.sd}`,
    q.coupon > 0 && `Coupon: ${code}`,
    `Total: ${fmt(total)}`,
  ].filter(Boolean).join("\n");

  const submit = async (e) => {
    e.preventDefault();
    if (!isCustomer) return setErr("Please log in as a customer to book.");
    if (!q.total) return setErr("Choose a plan or a special meal first.");
    if (!/^[6-9]\d{9}$/.test(f.p.replace(/\D/g, "").slice(-10))) return setErr("Enter a valid 10-digit mobile number.");
    if (hasPlan && f.d < today) return setErr("Pick a start date from today onwards.");
    if (spN > 0 && f.sd < today) return setErr("Pick a date for your special meal, from today onwards.");
    setErr("");
    setSending(true);
    try {
      // Lines after "Name/Phone/Address" go to the server as the order details.
      const lines = summary("", q.total).split("\n").slice(4);
      const { id } = await submitOrder({ service: "tiffin", name: f.n, phone: f.p, address: f.a, total: q.total, lines });
      const rec = { id, at: new Date().toISOString(), text: summary(id, q.total), total: q.total };
      const next = [rec, ...hist].slice(0, 5);
      setHist(next); store.set("history", next); setDone(rec);
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setSending(false);
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(done.text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  const clear = () => {
    try { ["form", "history", "meal", "clean", "cook", "deep"].forEach((k) => localStorage.removeItem("othuaa:" + k)); } catch {}
    setF(BLANK); setHist([]); setDone(null); setErr(""); setMeal(0); setClean(0); setCook(0); setDeep(false);
  };

  const mealOpts = [[0, "No tiffin"], [2400, "Lunch only"], [4400, "Lunch + dinner"], [6000, "All three meals"]];
  const cleanOpts = [[0, "No cleaning"], [800, "Weekly clean"], [1400, "Twice a week"]];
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
        <legend>Cleaning</legend>
        {cleanOpts.map(([v, l]) => (
          <Opt key={v} name="clean" value={v} label={l} price={v} checked={clean === v} onChange={() => setClean(v)} />
        ))}
        <Opt type="checkbox" name="deep" value="deep" label="Add one deep clean" price={DEEP_PRICE} checked={deep} onChange={(e) => setDeep(e.target.checked)} />
      </fieldset>
      <fieldset>
        <legend>Cook at your home</legend>
        {[[0, "No home cook"], ...COOK.map((x) => [x.v, x.name])].map(([v, l]) => (
          <Opt key={v} name="cook" value={v} label={l} price={v} checked={cook === v} onChange={() => setCook(v)} />
        ))}
        {sel("cslot", "Cook's visit time", COOK_SLOTS, cook !== COOK[0].v)}
        <p className="hint">The cook comes to your room and cooks from your groceries.</p>
      </fieldset>
      <fieldset>
        <legend>Food extras</legend>
        {m && !sunIncluded
          ? <Opt type="checkbox" name="sun" value="sun" label="Add Sunday meals" price={SUNDAY_PRICE} checked={f.sun} onChange={(e) => setF({ ...f, sun: e.target.checked })} />
          : <p className="hint">{m ? "Sunday meals are already part of your plan." : "Choose a tiffin plan to add Sunday meals."}</p>}
        {sel("spice", "Food preference", SPICE, !m && !cook)}
      </fieldset>
      <fieldset>
        <legend>Special meal</legend>
        {sel("sp", "One-time special", SPECIAL)}
        <p className="hint">{SPECIAL_DISH}. {fmt(SPECIAL_PRICE)} a plate, delivered once. Works with or without a plan.</p>
        {sel("qty", "Plates", QTY, !spN)}
        {field("sd", "Date for the special meal", { type: "date", min: today, required: spN > 0, disabled: !spN })}
      </fieldset>
      <fieldset>
        <legend>Cleaning visit</legend>
        {sel("slot", "Preferred time", SLOTS, !c && !deep)}
        {sel("key", "Access to your room", KEYS, !c && !deep)}
      </fieldset>
      <div>
        {field("n", "Your name", { autoComplete: "name" })}
        {field("p", "Phone number", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
      </div>
      <div>
        {field("a", "Room address or building", { autoComplete: "street-address" })}
        {field("d", "Start date", { type: "date", min: today, required: hasPlan })}
        {field("code", "Coupon code (optional)", { required: false, autoComplete: "off" })}
        {code && <p className="hint">{COUPONS[code] ? "Coupon applied." : "Code not recognised."}</p>}
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="sum">
        <div>
          <span className="tot">{fmt(q.total)}</span>
          <small>{q.total ? (hasPlan ? "Monthly total" : "Total") + (hasPlan && (deep || spN) ? " plus one-time extras" : "") : "Select at least one service"}</small>
          {rows.length > 0 && (
            <ul className="brk">
              {rows.map(([l, a]) => <li key={l}><span>{l}</span><span>{a < 0 ? "− " : ""}{fmt(Math.abs(a))}</span></li>)}
            </ul>
          )}
        </div>
        <button className="btn" type="submit" disabled={sending || !isCustomer}>{sending ? "Sending…" : "Request booking"}</button>
      </div>
      {done && (
        <div id="done" role="status">
          <b>Booking {done.id} received.</b> We will call you to confirm timings. You can also send it on WhatsApp.
          <div className="row2">
            <a className="btn sm" href={wa(done.text)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
            <button type="button" className="btn ghost sm" onClick={copy}>{copied ? "Copied" : "Copy summary"}</button>
          </div>
        </div>
      )}
      <div className="hist">
        {hist.length > 0 && (
          <details>
            <summary>Your recent requests on this device</summary>
            {hist.map((h) => (
              <p key={h.id}>{h.id} · {new Date(h.at).toLocaleDateString("en-IN")} · {fmt(h.total)} · <a href={wa(h.text)} target="_blank" rel="noreferrer">Send again</a></p>
            ))}
          </details>
        )}
        <button type="button" className="link" onClick={clear}>Clear saved details on this device</button>
      </div>
    </form>
  );
}

export default function Othuaa() {
  const [meal, setMeal] = useState(() => ok(store.get("meal", 0), MEALS));
  const [clean, setClean] = useState(() => ok(store.get("clean", 0), CLEAN));
  const [cook, setCook] = useState(() => ok(store.get("cook", 0), COOK));
  const [deep, setDeep] = useState(() => store.get("deep", false) === true);
  useEffect(() => { store.set("meal", meal); store.set("clean", clean); store.set("cook", cook); store.set("deep", deep); }, [meal, clean, cook, deep]);
  const go = () => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="othuaa">
      <style>{CSS}</style>

      <div className="wrap">
        <nav>
          <a href="/" style={{ textDecoration: "none" }}><b>Gaon Ghar · Othuaa</b></a>
          <a className="btn" href="#book">Book now</a>
        </nav>
        <header className="hero">
          <div>
            <h1>Home-cooked tiffin and a clean room, at your door.</h1>
            <p>Fresh veg meals every day and regular house cleaning for tenants of our rented rooms. No cooking after work, no weekend mopping. Pay once a month.</p>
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

      <section id="cook">
        <div className="wrap">
          <h2>Cook at your home</h2>
          <p className="lead">Prefer your own kitchen? A cook visits your room and makes fresh meals from the groceries you buy.</p>
          <div className="grid">
            {COOK.map((p) => (
              <PlanCard key={p.v} p={p} price={p.v} unit="month" pics={p.pics} label="Choose plan"
                selected={cook === p.v} onChoose={() => { setCook(p.v); go(); }} />
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>House cleaning</h2>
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
          <p className="lead">Take both a tiffin plan and a monthly cleaning plan and get 10% off the monthly total.</p>
          <Builder meal={meal} clean={clean} deep={deep} cook={cook} setMeal={setMeal} setClean={setClean} setDeep={setDeep} setCook={setCook} />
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
        <div className="wrap">Othuaa tiffin and cleaning services are offered to tenants of listed rooms. Prices shown are monthly unless noted.</div>
      </footer>
    </div>
  );
}
