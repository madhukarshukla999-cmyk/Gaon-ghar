export const inr = (n) => "₹" + n.toLocaleString("en-IN");

// Weight-based plans. Base price is for wash & fold (without iron).
export const WEIGHT_PLANS = [
  { kg: 6, price: 150, tag: "Minimum plan" },
  { kg: 12, price: 280, tag: "Most chosen", popular: true },
  { kg: 18, price: 400, tag: "Best value" },
];

// "With iron" costs double the base price. Pickup & drop are included in every plan.
export const SERVICES = [
  { key: "wash", label: "Wash & fold", multiplier: 1 },
  { key: "iron", label: "Wash + iron", multiplier: 2 },
];

// Every weight × service combination, used by the plan cards and the booking form.
export const PLAN_OPTIONS = WEIGHT_PLANS.flatMap((w) =>
  SERVICES.map((s) => {
    const price = w.price * s.multiplier;
    return {
      id: `${w.kg}kg-${s.key}`,
      kg: w.kg,
      service: s.key,
      price,
      label: `${w.kg} kg — ${s.label} (${inr(price)})`,
    };
  })
);

export const DAYS = [
  { key: "mon", label: "Mon", full: "Monday" },
  { key: "tue", label: "Tue", full: "Tuesday" },
  { key: "wed", label: "Wed", full: "Wednesday" },
  { key: "thu", label: "Thu", full: "Thursday" },
  { key: "fri", label: "Fri", full: "Friday" },
  { key: "sat", label: "Sat", full: "Saturday" },
];

export const SCHEDULE = {
  mon: { pickup: "7 – 10 am", drop: "5 – 8 pm" },
  tue: { pickup: "7 – 10 am", drop: "5 – 8 pm" },
  wed: { pickup: "8 – 11 am", drop: "5 – 8 pm" },
  thu: { pickup: "7 – 10 am", drop: "5 – 8 pm" },
  fri: { pickup: "7 – 10 am", drop: "5 – 8 pm" },
  sat: { pickup: "8 – 11 am", drop: "4 – 7 pm" },
};

export const ITEMS = [
  { id: "shirt", name: "Shirt / T-shirt", note: "Wash + iron", price: 15 },
  { id: "pant", name: "Pant / Jeans", note: "Wash + iron", price: 20 },
  { id: "kurta", name: "Kurta / Saree", note: "Wash + iron", price: 30 },
  { id: "bedsheet", name: "Bedsheet", note: "Single or double", price: 40 },
  { id: "blanket", name: "Blanket / Razai", note: "Deep wash", price: 150 },
  { id: "iron", name: "Iron only", note: "Per piece", price: 8 },
];

export const SLOTS = ["Morning (7–10 am)", "Evening (5–8 pm)"];

export const PAY_PER_PIECE = "Pay per piece";
