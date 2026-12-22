import { useEffect, useState } from "react";
import { PLAN_OPTIONS, SERVICES, WEIGHT_PLANS, inr } from "../data.js";
import { BagIcon, IronIcon } from "./Icons.jsx";

const BAG_COLORS = ["#F0B323", "#5FA8DB", "#D9452B"];

export default function PlanCards({ selected, onSelect }) {
  const selectedPlan = PLAN_OPTIONS.find((p) => p.id === selected);
  const [service, setService] = useState(selectedPlan?.service ?? "wash");

  // Keep the toggle in sync when the plan is changed from the booking form.
  useEffect(() => {
    if (selectedPlan) setService(selectedPlan.service);
  }, [selectedPlan]);

  const current = SERVICES.find((s) => s.key === service);

  const switchService = (key) => {
    setService(key);
    if (selectedPlan) onSelect(`${selectedPlan.kg}kg-${key}`);
  };

  return (
    <section id="plans" className="section container">
      <h2>Laundry plans</h2>
      <p className="sub">
        Pay by weight. Clothes are weighed at pickup, and pickup and drop are free.
        <br />
        Want your clothes ironed too? The price is simply double.
      </p>

      <div className="day-tabs" role="tablist" aria-label="Service type">
        {SERVICES.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={service === s.key}
            className={`day-tab${service === s.key ? " active" : ""}`}
            onClick={() => switchService(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="plan-grid">
        {WEIGHT_PLANS.map((w, idx) => {
          const id = `${w.kg}kg-${service}`;
          const price = w.price * current.multiplier;
          const isSelected = id === selected;
          const bags = idx + 1; // 1, 2, 3 bags — like the 1/2/3 tiffin icons

          return (
            <article key={w.kg} className={`plan-card${w.popular ? " is-popular" : ""}`}>
              {w.popular && <span className="badge">Most chosen</span>}
              <div className="plan-icons">
                {Array.from({ length: bags }, (_, i) => <BagIcon key={i} color={BAG_COLORS[i]} />)}
                {service === "iron" && <IronIcon />}
              </div>
              <h3>{w.kg} kg {w.kg === WEIGHT_PLANS[0].kg ? "(minimum)" : ""}</h3>
              <p className="price">
                {inr(price)} <span>/ {w.kg} kg</span>
              </p>
              <ul>
                <li>{service === "iron" ? "Washed, ironed and folded" : "Washed and folded, no iron"}</li>
                <li>Free pickup and drop, about {inr(Math.round(price / w.kg))} per kg</li>
              </ul>
              <button
                type="button"
                className={`btn btn-choose${isSelected ? " is-on" : ""}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(id)}
              >
                {isSelected ? "Selected" : "Choose plan"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
