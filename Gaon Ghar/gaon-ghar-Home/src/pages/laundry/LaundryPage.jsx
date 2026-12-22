import { useMemo, useState } from "react";
import { ITEMS, PAY_PER_PIECE, PLAN_OPTIONS } from "./data.js";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import PlanCards from "./components/PlanCards.jsx";
import PickupSchedule from "./components/PickupSchedule.jsx";
import PieceCalculator from "./components/PieceCalculator.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import BookingSection from "./components/BookingSection.jsx";
import ServiceHeader from "../../components/ServiceHeader.jsx";
import "./laundry.css";

const emptyQty = () => Object.fromEntries(ITEMS.map((i) => [i.id, 0]));

export default function LaundryPage() {
  // Shared between the plan cards and the booking form's plan dropdown.
  const [plan, setPlan] = useState(PLAN_OPTIONS[0].id);
  // Shared between the calculator and the booking summary.
  const [qty, setQty] = useState(emptyQty);
  // "now" = Book now, "schedule" = Schedule booking.
  const [bookingMode, setBookingMode] = useState("now");

  const { total, count } = useMemo(
    () =>
      ITEMS.reduce(
        (acc, i) => ({ total: acc.total + qty[i.id] * i.price, count: acc.count + qty[i.id] }),
        { total: 0, count: 0 }
      ),
    [qty]
  );

  // Last weight plan chosen, so we can switch back after pay-per-piece is cleared.
  const [lastWeightPlan, setLastWeightPlan] = useState(PLAN_OPTIONS[0].id);

  const choosePlan = (id) => {
    setPlan(id);
    setLastWeightPlan(id);
  };

  const changeQty = (id, step) => {
    const next = { ...qty, [id]: Math.max(0, Math.min(99, qty[id] + step)) };
    setQty(next);
    const anyItems = Object.values(next).some((n) => n > 0);
    // Adding items auto-selects pay-per-piece; removing them all goes back to the weight plan.
    if (anyItems) setPlan(PAY_PER_PIECE);
    else if (plan === PAY_PER_PIECE) setPlan(lastWeightPlan);
  };

  const resetQty = () => {
    setQty(emptyQty());
    if (plan === PAY_PER_PIECE) setPlan(lastWeightPlan);
  };

  const startBooking = (mode) => {
    setBookingMode(mode);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <ServiceHeader active="/laundry/" />
      <Header onBook={startBooking} />
      <main>
        <Hero onBook={startBooking} />
        <PlanCards selected={plan} onSelect={choosePlan} />
        <PickupSchedule />
        <PieceCalculator qty={qty} total={total} count={count} onChange={changeQty} onReset={resetQty} />
        <HowItWorks />
        <BookingSection
          mode={bookingMode}
          onModeChange={setBookingMode}
          plan={plan}
          qty={qty}
          total={total}
        />
      </main>
      <footer className="site-footer container">
        <p>© Gaon Ghar (गाँव घर) — No login. No commission.</p>
      </footer>
    </>
  );
}
