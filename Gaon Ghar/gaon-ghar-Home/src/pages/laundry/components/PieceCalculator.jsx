import { ITEMS, inr } from "../data.js";

export default function PieceCalculator({ qty, total, count, onChange, onReset }) {
  return (
    <section id="pay-per-piece" className="section container">
      <h2>Pay per piece</h2>
      <p className="sub">Not ready for a plan? Add your clothes below and see the price before you book.</p>

      <div className="calc-card">
        <div className="calc-list">
          {ITEMS.map((i) => (
            <div key={i.id} className="calc-row">
              <p className="calc-name">
                {i.name} — {inr(i.price)}
                <small>{i.note}</small>
              </p>
              <div className="stepper">
                <button type="button" aria-label={`Remove one ${i.name}`} onClick={() => onChange(i.id, -1)}>
                  −
                </button>
                <output>{qty[i.id]}</output>
                <button type="button" aria-label={`Add one ${i.name}`} onClick={() => onChange(i.id, 1)}>
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="calc-total">
          <div>
            <p className="calc-label">Estimated total</p>
            <p className="calc-amount">{inr(total)}</p>
            <p className="calc-note">
              {count ? `${count} item${count > 1 ? "s" : ""} added` : "No items added yet"}
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={onReset}>
            Clear
          </button>
        </div>
      </div>
    </section>
  );
}
