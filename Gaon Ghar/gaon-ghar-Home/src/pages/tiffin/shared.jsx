import { useEffect, useState } from "react";
import { submitOrder } from "../../orders.js";
import { useAccount } from "../../useCustomer.js";

// Shared by the Tiffin page (Othuaa.jsx) and the Home Services page: styles, icons,
// plan cards and the booking helpers.

export const fmt = (n) => "₹" + n.toLocaleString("en-IN");

// ---- Settings: edit these ----
export const COUPONS = { OTHUAA5: 0.05, FIRSTMONTH: 0.1 }; // code: fraction off the monthly total

// Saves choices on the visitor's own device so a refresh does not lose them.
export const makeStore = (prefix) => ({
  get(k, d) { try { const v = localStorage.getItem(prefix + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(prefix + k, JSON.stringify(v)); } catch {} },
  clear(keys) { try { keys.forEach((k) => localStorage.removeItem(prefix + k)); } catch {} },
});
export const todayStr = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const ok = (v, list) => (v === 0 || list.some((p) => p.v === v) ? v : 0);
export const SPICE = ["Regular spice", "Less spice", "Plain, minimal oil and spice"];

const T='<rect x="4" y="4" width="92" height="92" rx="18" fill="#dcebe6"/>';
export const I={
thali:'<circle cx="50" cy="50" r="46" fill="#c9d3d6"/><circle cx="50" cy="50" r="38" fill="#e6ecee"/><circle cx="32" cy="34" r="12" fill="#f2b21b"/><circle cx="68" cy="34" r="12" fill="#d8452e"/><circle cx="32" cy="66" r="12" fill="#fbfaf4"/><circle cx="68" cy="66" r="12" fill="#8fa86a"/><circle cx="50" cy="50" r="10" fill="#e0a85a"/>',
dinner:'<path d="M66 8a16 16 0 1 0 22 22a13 13 0 0 1-22-22z" fill="#f2b21b"/><ellipse cx="42" cy="80" rx="34" ry="9" fill="#d9a04f"/><ellipse cx="42" cy="74" rx="34" ry="9" fill="#e8b868"/><path d="M20 40h44a22 22 0 0 1-44 0z" fill="#b4c1c5"/><ellipse cx="42" cy="40" rx="22" ry="5" fill="#d8452e"/>',
breakfast:'<circle cx="40" cy="62" r="32" fill="#e6ecee" stroke="#c9d3d6" stroke-width="4"/><circle cx="40" cy="62" r="22" fill="#e0a85a"/><path d="M22 62h36" stroke="#c98f3f" stroke-width="3" stroke-linecap="round"/><rect x="66" y="18" width="26" height="24" rx="6" fill="#c9d3d6"/><path d="M92 24h4a5 5 0 0 1 0 12h-4" fill="none" stroke="#c9d3d6" stroke-width="3"/><path d="M74 12q-3-4 0-8M84 12q-3-4 0-8" fill="none" stroke="#9fb0b3" stroke-width="2.5" stroke-linecap="round"/>',
broom:T+'<path d="M62 14L42 56" stroke="#8a6a3c" stroke-width="6" stroke-linecap="round"/><path d="M26 56h30l8 30H18z" fill="#f2b21b"/><path d="M30 64v18M40 64v18M50 64v18" stroke="#c98f3f" stroke-width="3"/><path d="M76 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#2b8a7a"/>',
mop:T+'<path d="M68 12L56 50" stroke="#8a6a3c" stroke-width="6" stroke-linecap="round"/><path d="M22 52h40l-5 34H27z" fill="#2b8a7a"/><ellipse cx="42" cy="52" rx="20" ry="5" fill="#8ccfc2"/><circle cx="32" cy="38" r="5" fill="#fff" stroke="#8ccfc2" stroke-width="2"/><circle cx="46" cy="30" r="3.5" fill="#fff" stroke="#8ccfc2" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#fff" stroke="#8ccfc2" stroke-width="2"/>',
spray:T+'<rect x="28" y="46" width="30" height="40" rx="7" fill="#d8452e"/><rect x="36" y="34" width="14" height="14" fill="#4a5a5e"/><path d="M32 22h32v12H36z" fill="#4a5a5e"/><circle cx="74" cy="26" r="3" fill="#2b8a7a"/><circle cx="82" cy="34" r="2.5" fill="#2b8a7a"/><circle cx="76" cy="40" r="2" fill="#2b8a7a"/><rect x="34" y="58" width="18" height="14" rx="3" fill="#fbfaf4"/>',
tiffin:'<path d="M70 70 Q120 -5 170 70" fill="none" stroke="#9fb0b3" stroke-width="9" stroke-linecap="round"/><g class="tier t1"><rect x="40" y="62" width="160" height="40" rx="10" fill="#c9d3d6"/><rect x="40" y="62" width="160" height="10" rx="5" fill="#e6ecee"/><circle cx="120" cy="88" r="6" fill="#f2b21b"/></g><g class="tier t2"><rect x="40" y="106" width="160" height="42" rx="10" fill="#b4c1c5"/><rect x="40" y="106" width="160" height="10" rx="5" fill="#d5dee0"/><circle cx="120" cy="133" r="6" fill="#d8452e"/></g><g class="tier t3"><rect x="40" y="152" width="160" height="42" rx="10" fill="#c9d3d6"/><rect x="40" y="152" width="160" height="10" rx="5" fill="#e6ecee"/><circle cx="120" cy="179" r="6" fill="#f2b21b"/></g><g class="tier t4"><rect x="40" y="198" width="160" height="42" rx="10" fill="#b4c1c5"/><rect x="40" y="198" width="160" height="10" rx="5" fill="#d5dee0"/><circle cx="120" cy="225" r="6" fill="#d8452e"/></g><rect x="30" y="246" width="180" height="12" rx="6" fill="#8fa1a5"/>'};
export const LBL={thali:'Lunch thali',dinner:'Dinner curry and roti',breakfast:'Breakfast with chai',broom:'Broom for weekly cleaning',mop:'Mop and bucket',spray:'Spray bottle for deep cleaning'};

export const CSS = `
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

export const Svg = ({ k, cls, vb = "0 0 100 100" }) => (
  <svg viewBox={vb} className={cls} role="img" aria-label={LBL[k] || "Tiffin carrier with four tiers"} dangerouslySetInnerHTML={{ __html: I[k] }} />
);
export const Pics = ({ items }) => (
  <div className="pic">{items.map((k) => <Svg key={k} k={k} />)}</div>
);

export function PlanCard({ p, price, unit, pics, pic, selected, label, onChoose }) {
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

export function Opt({ name, value, checked, label, price, type = "radio", onChange }) {
  return (
    <label className="opt">
      <span><input type={type} name={name} value={value} checked={checked} onChange={onChange} />{label}</span>
      <em>{fmt(price)}</em>
    </label>
  );
}


// Sends a booking for a logged-in customer and keeps the last 5 on this device.
// Returns { busy, err, setErr, done, hist, send, reset }.
export function useBooking(store, service) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  const [hist, setHist] = useState(() => store.get("history", []));

  const send = async ({ name, phone, address, total, lines, summary }) => {
    setErr("");
    setBusy(true);
    try {
      const { id } = await submitOrder({ service, name, phone, address, total, lines });
      const rec = { id, at: new Date().toISOString(), text: [`Booking ${id}`, ...summary].join("\n"), total };
      const next = [rec, ...hist].slice(0, 5);
      setHist(next); store.set("history", next); setDone(rec);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const reset = () => { setHist([]); setDone(null); setErr(""); };
  return { busy, err, setErr, done, hist, send, reset };
}

// Logged-in customer, plus a form-filler for their name/phone/address.
export function useCustomerFill(setF) {
  const user = useAccount();
  const isCustomer = user?.role === "customer";
  useEffect(() => {
    if (isCustomer) setF((s) => ({ ...s, n: s.n || user.name, p: s.p || user.phone, a: s.a || user.address || "" }));
  }, [isCustomer]); // run once, when we learn the user is a customer
  return { user, isCustomer };
}

// Confirmation box and recent bookings, shown under the booking form.
export function BookingResult({ done, hist, onClear }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(done.text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <>
      {done && (
        <div id="done" role="status">
          <b>Booking {done.id} received.</b> A provider will accept it and call you to confirm timings.
          <div className="row2">
            <a className="btn sm" href="/my-orders">Track in My orders</a>
            <button type="button" className="btn ghost sm" onClick={copy}>{copied ? "Copied" : "Copy summary"}</button>
          </div>
        </div>
      )}
      <div className="hist">
        {hist.length > 0 && (
          <details>
            <summary>Your recent requests on this device</summary>
            {hist.map((h) => (
              <p key={h.id}>{h.id} · {new Date(h.at).toLocaleDateString("en-IN")} · {fmt(h.total)} · <a href="/my-orders">See status</a></p>
            ))}
          </details>
        )}
        <button type="button" className="link" onClick={onClear}>Clear saved details on this device</button>
      </div>
    </>
  );
}
