const STEPS = [
  { title: "Book now or schedule", text: "Pick a plan, then get a pickup today or choose a day. No sign-up." },
  { title: "We pick up", text: "Hand over your bag at the door during your pickup slot." },
  { title: "Fresh clothes back", text: "Washed, ironed and folded — dropped back within 48 hours." },
];

export default function HowItWorks() {
  return (
    <section className="section container">
      <h2>How it works</h2>
      <div className="steps">
        {STEPS.map((s, idx) => (
          <div key={s.title} className="step">
            <span className="step-num">{idx + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
