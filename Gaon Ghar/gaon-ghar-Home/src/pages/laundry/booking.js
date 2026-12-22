// Booking helpers: pickup-time calculation and saving bookings on this device.
// Service hours: Monday–Saturday, 7 am – 8 pm. "Book now" is accepted until 6 pm.

const OPEN_HOUR = 7;
const LAST_BOOK_NOW_HOUR = 18;
const STORAGE_KEY = "gaonGhar.laundryBookings";

const formatTime = (d) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

const sameDay = (a, b) => a.toDateString() === b.toDateString();

function dayLabel(d, now) {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (sameDay(d, now)) return "Today";
  if (sameDay(d, tomorrow)) return "Tomorrow";
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

/** When will a "Book now" request be picked up? */
export function bookNowPickup(now = new Date()) {
  const h = now.getHours();
  const isSunday = now.getDay() === 0;

  if (!isSunday && h >= OPEN_HOUR && h < LAST_BOOK_NOW_HOUR) {
    const by = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    return `Today, by ${formatTime(by)}`;
  }

  // Outside hours: first morning slot on the next working day.
  const d = new Date(now);
  if (h >= OPEN_HOUR || isSunday) d.setDate(d.getDate() + 1);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return `${dayLabel(d, now)}, 7 – 10 am`;
}

/** Next `count` working days (Sunday excluded), starting tomorrow. */
export function upcomingDates(count = 6, now = new Date()) {
  const out = [];
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    out.push({
      key: d.toDateString(),
      label: dayLabel(d, now),
      pill: sameDay(d, new Date(now.getTime() + 864e5))
        ? "Tomorrow"
        : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
    });
  }
  return out;
}

/** Save a copy of a booking on this device. Pass `id` (from the server) to keep the same booking ID. */
export function saveBooking(data) {
  const booking = {
    id: "GGL-" + Date.now().toString(36).toUpperCase().slice(-6),
    createdAt: new Date().toISOString(),
    ...data,
  };
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    list.unshift(booking);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // Storage unavailable (private mode etc.) — the booking still shows on screen.
  }
  return booking;
}
