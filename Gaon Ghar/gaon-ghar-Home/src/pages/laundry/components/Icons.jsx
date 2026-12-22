export function StackIcon() {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#DDE3E5" />
      <rect x="16" y="36" width="32" height="8" rx="3" fill="#F0B323" />
      <rect x="18" y="28" width="28" height="8" rx="3" fill="#5FA8DB" />
      <rect x="20" y="20" width="24" height="8" rx="3" fill="#D9452B" />
    </svg>
  );
}

export function IronIcon() {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <path d="M10 46 q2 -22 26 -22 h14 a4 4 0 0 1 4 4 v18z" fill="#C3CCCF" />
      <rect x="8" y="44" width="48" height="6" rx="3" fill="#8E9A9E" />
      <path d="M30 24 v-6 h16 v6" fill="none" stroke="#173A3A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="36" r="3" fill="#D9452B" />
      <path d="M18 14 q3 -4 0 -8 M26 14 q3 -4 0 -8" stroke="#F0B323" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function HangerIcon() {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <path d="M32 12 a5 5 0 1 1 5 5 q-5 1 -5 6 v2" fill="none" stroke="#173A3A" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 25 L8 44 h48z" fill="none" stroke="#8E9A9E" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M18 44 h28 l-3 14 h-22z" fill="#F0B323" />
    </svg>
  );
}

export function BagIcon({ color = "#F0B323" }) {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#DDE3E5" />
      <path d="M25 23 q7 -11 14 0" fill="none" stroke="#173A3A" strokeWidth="3" strokeLinecap="round" />
      <path d="M17 24 h30 l-3 23 a4 4 0 0 1 -4 3.5 h-16 a4 4 0 0 1 -4 -3.5z" fill={color} />
      <rect x="24" y="32" width="16" height="5" rx="2.5" fill="#fff" opacity=".75" />
    </svg>
  );
}

export function VanIcon() {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#DDE3E5" />
      <rect x="10" y="22" width="27" height="20" rx="2" fill="#F0B323" />
      <path d="M37 28 h9 l8 8 v6 h-17z" fill="#5FA8DB" />
      <circle cx="19" cy="44" r="4.5" fill="#173A3A" />
      <circle cx="45" cy="44" r="4.5" fill="#173A3A" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 64 64" className="icon" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#DDE3E5" />
      <rect x="16" y="18" width="32" height="30" rx="4" fill="#fff" stroke="#8E9A9E" strokeWidth="2.5" />
      <path d="M16 22 a4 4 0 0 1 4 -4 h24 a4 4 0 0 1 4 4 v4 h-32z" fill="#D9452B" />
      <path d="M24 14 v8 M40 14 v8" stroke="#173A3A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="26" cy="34" r="2.5" fill="#173A3A" />
      <circle cx="32" cy="34" r="2.5" fill="#173A3A" />
      <circle cx="38" cy="34" r="2.5" fill="#F0B323" />
      <circle cx="26" cy="41" r="2.5" fill="#173A3A" />
      <circle cx="32" cy="41" r="2.5" fill="#173A3A" />
    </svg>
  );
}

/* Animated washing machine (animations live in laundry.css under "Washer animation"). */
export function WasherArt() {
  return (
    <svg viewBox="0 0 240 240" className="washer" aria-hidden="true">
      <defs>
        <clipPath id="washer-drum">
          <circle cx="120" cy="134" r="31" />
        </clipPath>
      </defs>

      <circle cx="120" cy="120" r="108" fill="#FFE29A" />

      {/* soap bubbles floating out of the top */}
      <circle className="bubble b1" cx="168" cy="44" r="5" fill="#fff" stroke="#8FC5E8" strokeWidth="1.5" />
      <circle className="bubble b2" cx="182" cy="52" r="3.5" fill="#fff" stroke="#8FC5E8" strokeWidth="1.5" />
      <circle className="bubble b3" cx="156" cy="50" r="3" fill="#fff" stroke="#8FC5E8" strokeWidth="1.5" />

      {/* machine body (gently rumbles) */}
      <g className="machine">
        <rect x="62" y="46" width="116" height="150" rx="12" fill="#C3CCCF" />
        <rect x="62" y="46" width="116" height="30" rx="12" fill="#DDE3E5" />
        <rect x="62" y="64" width="116" height="12" fill="#DDE3E5" />
        <circle cx="80" cy="61" r="5" fill="#F0B323" />
        <circle className="blink" cx="96" cy="61" r="5" fill="#D9452B" />
        <rect x="128" y="56" width="38" height="10" rx="5" fill="#9AA6AA" />

        {/* door + drum */}
        <circle cx="120" cy="134" r="40" fill="#E9EEEF" />
        <g clipPath="url(#washer-drum)">
          <circle cx="120" cy="134" r="31" fill="#8FC5E8" />
          <g className="drum">
            <rect x="102" y="114" width="18" height="10" rx="4" fill="#F0B323" />
            <rect x="124" y="142" width="18" height="9" rx="4" fill="#D9452B" />
            <circle cx="134" cy="120" r="6" fill="#fff" opacity=".9" />
            <rect x="100" y="140" width="12" height="12" rx="4" fill="#fff" opacity=".85" />
          </g>
          <path className="water" d="M80 140 q20 -12 40 0 t40 0 v36 h-80z" fill="#5FA8DB" opacity=".85" />
        </g>
        <circle cx="120" cy="134" r="31" fill="none" stroke="#B4BEC1" strokeWidth="3" />
        <path d="M104 118 a22 22 0 0 1 12 -6" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8" />
      </g>

      <rect x="54" y="196" width="132" height="8" rx="4" fill="#8E9A9E" />
    </svg>
  );
}
