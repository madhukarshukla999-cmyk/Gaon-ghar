// Sends a Tiffin or Laundry booking to the server. Returns { id, createdAt }.
export async function submitOrder(order) {
  let res;
  try {
    res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
  } catch {
    throw new Error("Could not reach the server. Check your internet and try again.");
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error(data?.error || `Booking failed (${res.status}). Please try again.`);
  return data;
}
