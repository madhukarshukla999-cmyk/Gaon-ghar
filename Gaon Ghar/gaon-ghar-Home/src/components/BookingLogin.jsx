import { loginUrl } from "../session.js";

// Shown on the Tiffin / Laundry booking forms when no customer is logged in.
// Uses inline styles because those pages don't load the main stylesheet.
const box = {
  border: "2px dashed currentColor",
  borderRadius: 12,
  padding: "14px 18px",
  margin: "0 0 18px",
  gridColumn: "1 / -1",
};

export default function BookingLogin({ user, back }) {
  if (user === undefined) return null;
  if (user && user.role === "customer") {
    return (
      <p style={{ ...box, borderStyle: "solid", opacity: 0.85 }}>
        Booking as <strong>{user.name}</strong> ({user.phone}). <a href="/my-orders">My orders</a>
      </p>
    );
  }
  if (user && user.role === "provider") {
    return (
      <p style={box} role="alert">
        You're logged in as a <strong>service provider</strong>. To book, log out and log in with a
        customer account. <a href="/provider">Go to dashboard</a>
      </p>
    );
  }
  return (
    <p style={box} role="alert">
      <strong>Log in as a customer to book.</strong> One account works for Tiffin, Laundry and more.{" "}
      <a href={loginUrl("customer", back)}>Log in</a> · <a href={loginUrl("customer", back, "signup")}>Sign up</a>
    </p>
  );
}
