// Accounts and login sessions for Gaon Ghar. Pure Node.js, no packages.
//
// Two roles:
//   customer — one account for every service (book Tiffin, Laundry, ...)
//   provider — offers one or more services: rooms, tiffin, laundry
// The same phone number can have one customer account and one provider account.
//
// Passwords are stored as salted scrypt hashes. Sessions are random tokens kept in an
// HttpOnly cookie; only a SHA-256 hash of each token is stored on disk.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json'); // not committed to git
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json'); // not committed to git

const ROLES = ['customer', 'provider'];
const SERVICES = ['rooms', 'tiffin', 'laundry'];
const COOKIE = 'gg_session';
const SESSION_DAYS = 30;

// ---------- storage ----------
function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function writeJSON(file, data) {
  // Temp file + rename so a crash mid-write can't corrupt the file.
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

const readUsers = () => readJSON(USERS_FILE, []);
const writeUsers = (users) => writeJSON(USERS_FILE, users);

// ---------- passwords ----------
function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) return reject(err);
      resolve(`scrypt$${salt.toString('hex')}$${key.toString('hex')}`);
    });
  });
}

function verifyPassword(password, stored) {
  return new Promise((resolve) => {
    const [algo, saltHex, hashHex] = String(stored || '').split('$');
    if (algo !== 'scrypt' || !saltHex || !hashHex) return resolve(false);
    const expected = Buffer.from(hashHex, 'hex');
    crypto.scrypt(password, Buffer.from(saltHex, 'hex'), expected.length, (err, key) => {
      if (err) return resolve(false);
      resolve(crypto.timingSafeEqual(key, expected));
    });
  });
}

// ---------- validation ----------
const cleanPhone = (v) => String(v || '').replace(/\D/g, '').slice(-10);
const validPhone = (p) => /^[6-9]\d{9}$/.test(p);

function validateSignup(body) {
  const role = ROLES.includes(body.role) ? body.role : null;
  const name = String(body.name || '').trim().slice(0, 80);
  const phone = cleanPhone(body.phone);
  const password = typeof body.password === 'string' ? body.password : '';
  const services = Array.isArray(body.services) ? [...new Set(body.services.filter((s) => SERVICES.includes(s)))] : [];

  if (!role) return { error: 'Choose Customer or Service provider' };
  if (!name) return { error: 'Please enter your name' };
  if (!validPhone(phone)) return { error: 'Please enter a valid 10-digit mobile number' };
  if (password.length < 6 || password.length > 100) return { error: 'Password must be at least 6 characters' };
  if (role === 'provider' && services.length === 0) return { error: 'Choose at least one service you offer' };
  return { role, name, phone, password, services: role === 'provider' ? services : [] };
}

// What the browser is allowed to see about a user.
function publicUser(u) {
  if (!u) return null;
  return { id: u.id, role: u.role, name: u.name, phone: u.phone, services: u.services, address: u.address || '' };
}

async function createUser({ role, name, phone, password, services }) {
  const users = readUsers();
  if (users.some((u) => u.role === role && u.phone === phone)) {
    return { error: `A ${role === 'provider' ? 'service provider' : 'customer'} account with this number already exists. Please log in.` };
  }
  const user = {
    id: crypto.randomUUID(),
    role,
    name,
    phone,
    services,
    address: '',
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  // Re-read in case another signup finished while we were hashing.
  const latest = readUsers();
  if (latest.some((u) => u.role === role && u.phone === phone)) {
    return { error: 'An account with this number already exists. Please log in.' };
  }
  latest.push(user);
  writeUsers(latest);
  return { user };
}

async function checkLogin({ role, phone, password }) {
  const user = readUsers().find((u) => u.role === role && u.phone === cleanPhone(phone));
  // Hash anyway when the user doesn't exist, so response time doesn't reveal which numbers have accounts.
  const ok = await verifyPassword(String(password || ''), user ? user.passwordHash : 'scrypt$00$00');
  return ok && user ? user : null;
}

function updateUser(id, changes) {
  const users = readUsers();
  const user = users.find((u) => u.id === id);
  if (!user) return null;
  Object.assign(user, changes);
  writeUsers(users);
  return user;
}

// ---------- sessions ----------
const tokenHash = (t) => crypto.createHash('sha256').update(t).digest('hex');

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const sessions = readJSON(SESSIONS_FILE, {});
  for (const [k, s] of Object.entries(sessions)) if (s.expiresAt < now) delete sessions[k];
  sessions[tokenHash(token)] = { userId, expiresAt: now + SESSION_DAYS * 864e5 };
  writeJSON(SESSIONS_FILE, sessions);
  return token;
}

function deleteSession(token) {
  if (!token) return;
  const sessions = readJSON(SESSIONS_FILE, {});
  delete sessions[tokenHash(token)];
  writeJSON(SESSIONS_FILE, sessions);
}

function getCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

// Returns the logged-in user for this request, or null.
function currentUser(req) {
  const token = getCookie(req, COOKIE);
  if (!token) return null;
  const s = readJSON(SESSIONS_FILE, {})[tokenHash(token)];
  if (!s || s.expiresAt < Date.now()) return null;
  return readUsers().find((u) => u.id === s.userId) || null;
}

function sessionCookie(req, token) {
  const secure = req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  const maxAge = token ? SESSION_DAYS * 86400 : 0;
  return `${COOKIE}=${token ? encodeURIComponent(token) : ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

// ---------- rate limiting ----------
// limiter(key) records a hit and returns true when `key` has more than `max` hits in the
// last `windowMs`. limiter.blocked(key) checks without recording.
function makeLimiter(max, windowMs) {
  const hits = new Map();
  const recent = (key) => (hits.get(key) || []).filter((t) => Date.now() - t < windowMs);
  const limiter = (key) => {
    const list = recent(key);
    list.push(Date.now());
    hits.set(key, list);
    return list.length > max;
  };
  limiter.blocked = (key) => recent(key).length >= max;
  return limiter;
}

module.exports = {
  SERVICES,
  COOKIE,
  validateSignup,
  publicUser,
  createUser,
  checkLogin,
  updateUser,
  createSession,
  deleteSession,
  getCookie,
  currentUser,
  sessionCookie,
  makeLimiter,
};
