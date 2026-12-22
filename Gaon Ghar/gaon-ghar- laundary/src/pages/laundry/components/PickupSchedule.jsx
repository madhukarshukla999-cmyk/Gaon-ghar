import { useState } from "react";
import { DAYS, SCHEDULE } from "../data.js";

export default function PickupSchedule() {
  const [day, setDay] = useState("mon");
  const d = SCHEDULE[day];

  return (
    <section className="section container">
      <h2>This week's pickup schedule</h2>
      <p className="sub">Pickup times repeat every week, so you always know when we're coming.</p>

      <div className="day-tabs" role="tablist" aria-label="Pickup days">
        {DAYS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={day === key}
            className={`day-tab${day === key ? " active" : ""}`}
            onClick={() => setDay(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="schedule-card" role="tabpanel" aria-live="polite">
        <div>
          <p className="slot-label">Pickup</p>
          <p className="slot-time">{d.pickup}</p>
          <p className="slot-desc">Keep your laundry bag ready at the door.</p>
        </div>
        <div>
          <p className="slot-label">Drop back</p>
          <p className="slot-time">{d.drop}</p>
          <p className="slot-desc">Two days later, washed and folded.</p>
        </div>
      </div>
    </section>
  );
}
