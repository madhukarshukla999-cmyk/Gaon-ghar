// Login helpers shared by the main app and the Tiffin / Laundry pages.
// The session lives in an HttpOnly cookie, so the browser sends it automatically.

export const SERVICE_NAMES = { rooms: 'Rooms', tiffin: 'Tiffin', home: 'Home Services (cooking & cleaning)', laundry: 'Laundry' };

async function call(path, body) {
  let res;
  try {
    res = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your internet and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

// Rooms listed before accounts existed were tied to this browser. Sending this id at login
// lets the server move those listings into the provider's account.
const legacyDevice = () => {
  try {
    const id = localStorage.getItem('gg_owner_id');
    return id ? `?device=${encodeURIComponent(id)}` : '';
  } catch {
    return '';
  }
};

export const fetchMe = async () => (await call('/api/auth/me')).user;
export const login = async (role, phone, password) =>
  (await call('/api/auth/login' + legacyDevice(), { role, phone, password })).user;
export const signup = async (form) => (await call('/api/auth/signup' + legacyDevice(), form)).user;
export const logout = () => call('/api/auth/logout', {});

// Link to the login page that comes back to `next` afterwards.
export const loginUrl = (role, next, mode = 'login') =>
  `/${mode}?role=${role}&next=${encodeURIComponent(next)}`;
