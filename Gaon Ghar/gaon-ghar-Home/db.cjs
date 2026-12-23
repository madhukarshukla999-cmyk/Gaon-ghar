// SQLite database for Gaon Ghar, using Node's built-in node:sqlite (Node 22.13+ / 23.4+).
// Everything lives in one file: data/gaon-ghar.db (back up this file to back up the site).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (e) {
  console.error(`\nGaon Ghar needs Node.js 22.13 or newer (you have ${process.version}).\nInstall the LTS version from https://nodejs.org and try again.\n`);
  process.exit(1);
}

const DATA_DIR = path.join(__dirname, 'data');

// On Railway, files outside a volume are wiped on every deploy, so the database must go on the
// attached volume (Railway sets RAILWAY_VOLUME_MOUNT_PATH). Without one, refuse to start rather
// than lose every account and order on the next deploy.
const ON_RAILWAY = Boolean(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT_NAME);
const VOLUME_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH;
if (ON_RAILWAY && !VOLUME_DIR && !process.env.DB_FILE) {
  console.error('\nNo volume is attached to this Railway service, so the database would be wiped on every deploy.'
    + '\nAdd a volume with mount path /data to this service (see README, "Put the site online"). Railway then redeploys.\n');
  process.exit(1);
}

const DB_FILE = process.env.DB_FILE || path.join(VOLUME_DIR || DATA_DIR, 'gaon-ghar.db');
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('customer', 'provider')),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    services TEXT NOT NULL DEFAULT '[]',   -- JSON array: rooms, tiffin, laundry
    address TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE (role, phone)
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,                -- users.id (or an old per-browser id before accounts)
    created_at INTEGER NOT NULL,
    title TEXT NOT NULL,
    listing_type TEXT NOT NULL,
    room_type TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    village TEXT NOT NULL DEFAULT '',
    block TEXT NOT NULL DEFAULT '',
    district TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    landmark TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    amenities TEXT NOT NULL DEFAULT '[]',  -- JSON array
    contact_name TEXT NOT NULL DEFAULT '',
    contact_phone TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS listings_owner ON listings(owner_id);

  CREATE TABLE IF NOT EXISTS images (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    mime TEXT NOT NULL,
    data BLOB NOT NULL
  );
  CREATE INDEX IF NOT EXISTS images_listing ON images(listing_id, position);

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    updated_at TEXT,
    accepted_at TEXT,
    status TEXT NOT NULL,                  -- new, accepted, done, cancelled
    service TEXT NOT NULL,                 -- tiffin, laundry
    customer_id TEXT,
    provider_id TEXT,
    provider_name TEXT,
    provider_phone TEXT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    total INTEGER NOT NULL,
    lines TEXT NOT NULL DEFAULT '[]'       -- JSON array of strings
  );
  CREATE INDEX IF NOT EXISTS orders_customer ON orders(customer_id);
  CREATE INDEX IF NOT EXISTS orders_provider ON orders(provider_id);
  CREATE INDEX IF NOT EXISTS orders_open ON orders(status, service);
`);

// Runs fn inside a transaction; rolls back if it throws.
function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// ---------- images ----------
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// "data:image/jpeg;base64,...." -> { mime, data } or null
function parseDataUrl(s) {
  const m = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(String(s || ''));
  if (!m || !IMAGE_TYPES.includes(m[1])) return null;
  const data = Buffer.from(m[2], 'base64');
  return data.length ? { mime: m[1], data } : null;
}

const insertImage = db.prepare('INSERT INTO images (id, listing_id, position, mime, data) VALUES (?, ?, ?, ?, ?)');
function saveImages(listingId, dataUrls) {
  dataUrls.map(parseDataUrl).filter(Boolean).forEach((img, i) => {
    insertImage.run(crypto.randomUUID(), listingId, i, img.mime, img.data);
  });
}

const getImageStmt = db.prepare('SELECT mime, data FROM images WHERE id = ?');
const getImage = (id) => getImageStmt.get(id);

// ---------- listings ----------
const imageIdsStmt = db.prepare('SELECT id FROM images WHERE listing_id = ? ORDER BY position');

// Row -> the same shape the frontend has always used. Photos become URLs.
function listingFromRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    ownerId: r.owner_id,
    createdAt: r.created_at,
    title: r.title,
    listingType: r.listing_type,
    roomType: r.room_type,
    price: r.price,
    village: r.village,
    block: r.block,
    district: r.district,
    state: r.state,
    landmark: r.landmark,
    description: r.description,
    amenities: JSON.parse(r.amenities),
    contactName: r.contact_name,
    contactPhone: r.contact_phone,
    images: imageIdsStmt.all(r.id).map((i) => `/api/images/${i.id}`),
  };
}

function findListings({ ownerId, village, district, listingType, roomType, maxPrice } = {}) {
  const where = [];
  const args = [];
  if (ownerId) { where.push('owner_id = ?'); args.push(ownerId); }
  if (village) { where.push('village LIKE ?'); args.push(`%${village}%`); }
  if (district) { where.push('district LIKE ?'); args.push(`%${district}%`); }
  if (listingType) { where.push('listing_type = ?'); args.push(listingType); }
  if (roomType) { where.push('room_type = ?'); args.push(roomType); }
  if (maxPrice) { where.push('price <= ?'); args.push(Number(maxPrice) || 0); }
  const sql = `SELECT * FROM listings ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC`;
  return db.prepare(sql).all(...args).map(listingFromRow);
}

const getListingStmt = db.prepare('SELECT * FROM listings WHERE id = ?');
const getListing = (id) => listingFromRow(getListingStmt.get(id));

const insertListingStmt = db.prepare(`
  INSERT INTO listings (id, owner_id, created_at, title, listing_type, room_type, price, village, block,
    district, state, landmark, description, amenities, contact_name, contact_phone)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

function createListing(l) {
  transaction(() => {
    insertListingStmt.run(
      l.id, l.ownerId, l.createdAt, l.title, l.listingType, l.roomType, Math.round(l.price), l.village, l.block,
      l.district, l.state, l.landmark, l.description, JSON.stringify(l.amenities), l.contactName, l.contactPhone,
    );
    saveImages(l.id, l.images || []);
  });
  return getListing(l.id);
}

const updateListingStmt = db.prepare(`
  UPDATE listings SET title = ?, listing_type = ?, room_type = ?, price = ?, village = ?, block = ?, district = ?,
    state = ?, landmark = ?, description = ?, amenities = ?, contact_name = ?, contact_phone = ?
  WHERE id = ?`);

// Updates the text fields. Photos are only replaced when new ones are sent.
function updateListing(id, l, newImages) {
  transaction(() => {
    updateListingStmt.run(
      l.title, l.listingType, l.roomType, Math.round(l.price), l.village, l.block, l.district, l.state,
      l.landmark, l.description, JSON.stringify(l.amenities), l.contactName, l.contactPhone, id,
    );
    if (newImages && newImages.length) {
      db.prepare('DELETE FROM images WHERE listing_id = ?').run(id);
      saveImages(id, newImages);
    }
  });
  return getListing(id);
}

const deleteListing = (id) => db.prepare('DELETE FROM listings WHERE id = ?').run(id);

// Rooms listed before accounts existed: move them from the old per-browser id to the account.
const claimListings = (fromOwnerId, toUserId) =>
  db.prepare('UPDATE listings SET owner_id = ? WHERE owner_id = ?').run(toUserId, fromOwnerId).changes;

// ---------- users ----------
function userFromRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    role: r.role,
    name: r.name,
    phone: r.phone,
    services: JSON.parse(r.services),
    address: r.address,
    passwordHash: r.password_hash,
    createdAt: r.created_at,
  };
}

const getUser = (id) => userFromRow(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
const findUserByPhone = (role, phone) =>
  userFromRow(db.prepare('SELECT * FROM users WHERE role = ? AND phone = ?').get(role, phone));

// Returns false if (role, phone) is already taken.
function insertUser(u) {
  try {
    db.prepare(`INSERT INTO users (id, role, name, phone, services, address, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(u.id, u.role, u.name, u.phone, JSON.stringify(u.services), u.address || '', u.passwordHash, u.createdAt);
    return true;
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return false;
    throw e;
  }
}

function updateUser(id, { address, services }) {
  if (address !== undefined) db.prepare('UPDATE users SET address = ? WHERE id = ?').run(address, id);
  if (services !== undefined) db.prepare('UPDATE users SET services = ? WHERE id = ?').run(JSON.stringify(services), id);
  return getUser(id);
}

// ---------- sessions ----------
function insertSession(tokenHash, userId, expiresAt) {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(tokenHash, userId, expiresAt);
}
const deleteSession = (tokenHash) => db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
const getSessionUser = (tokenHash) =>
  userFromRow(db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at >= ?`).get(tokenHash, Date.now()));

// ---------- orders ----------
function orderFromRow(r) {
  if (!r) return null;
  const o = {
    id: r.id,
    createdAt: r.created_at,
    status: r.status,
    service: r.service,
    customerId: r.customer_id,
    providerId: r.provider_id,
    name: r.name,
    phone: r.phone,
    address: r.address,
    total: r.total,
    lines: JSON.parse(r.lines),
  };
  if (r.updated_at) o.updatedAt = r.updated_at;
  if (r.accepted_at) o.acceptedAt = r.accepted_at;
  if (r.provider_name) { o.providerName = r.provider_name; o.providerPhone = r.provider_phone; }
  return o;
}

function insertOrder(o) {
  db.prepare(`INSERT INTO orders (id, created_at, updated_at, accepted_at, status, service, customer_id, provider_id,
      provider_name, provider_phone, name, phone, address, total, lines)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(o.id, o.createdAt, o.updatedAt || null, o.acceptedAt || null, o.status, o.service, o.customerId || null,
      o.providerId || null, o.providerName || null, o.providerPhone || null, o.name, o.phone, o.address,
      Math.round(o.total), JSON.stringify(o.lines || []));
}

const getOrder = (id) => orderFromRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(id));

const customerOrders = (customerId) =>
  db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(customerId).map(orderFromRow);

// Open orders for these services, plus everything this provider has accepted.
function providerOrders(providerId, services) {
  const marks = services.map(() => '?').join(',') || "''";
  return db.prepare(`SELECT * FROM orders
      WHERE (status = 'new' AND provider_id IS NULL AND service IN (${marks})) OR provider_id = ?
      ORDER BY created_at DESC`)
    .all(...services, providerId).map(orderFromRow);
}

// One UPDATE with the "still open" check in the WHERE, so only the first provider wins.
function acceptOrder(id, provider) {
  const marks = provider.services.map(() => '?').join(',') || "''";
  const now = new Date().toISOString();
  const { changes } = db.prepare(`UPDATE orders
      SET status = 'accepted', provider_id = ?, provider_name = ?, provider_phone = ?, accepted_at = ?, updated_at = ?
      WHERE id = ? AND status = 'new' AND provider_id IS NULL AND service IN (${marks})`)
    .run(provider.id, provider.name, provider.phone, now, now, id, ...provider.services);
  return changes === 1;
}

function setOrderStatus(id, status, { providerId, customerId, onlyIfOpen } = {}) {
  const where = ['id = ?'];
  const args = [id];
  if (providerId) { where.push('provider_id = ?'); args.push(providerId); }
  if (customerId) { where.push('customer_id = ?'); args.push(customerId); }
  if (onlyIfOpen) where.push("status = 'new' AND provider_id IS NULL");
  const { changes } = db.prepare(`UPDATE orders SET status = ?, updated_at = ? WHERE ${where.join(' AND ')}`)
    .run(status, new Date().toISOString(), ...args);
  return changes === 1;
}

// ---------- one-time import of the old JSON files ----------
function importJsonFiles() {
  if (db.prepare("SELECT value FROM meta WHERE key = 'json_imported'").get()) return;
  const read = (name, fallback) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
    } catch (e) {
      return fallback;
    }
  };
  const users = read('users.json', []);
  const sessions = read('sessions.json', {});
  const listings = read('listings.json', []);
  const orders = read('orders.json', []);

  transaction(() => {
    for (const u of users) insertUser(u);
    for (const [hash, s] of Object.entries(sessions)) {
      if (s.expiresAt > Date.now() && getUser(s.userId)) {
        db.prepare('INSERT OR IGNORE INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(hash, s.userId, s.expiresAt);
      }
    }
    for (const l of listings) {
      if (getListingStmt.get(l.id)) continue;
      insertListingStmt.run(
        l.id, l.ownerId || '', Number(l.createdAt) || Date.now(), l.title || '', l.listingType || 'Rent', l.roomType || '',
        Math.round(Number(l.price) || 0), l.village || '', l.block || '', l.district || '', l.state || '', l.landmark || '',
        l.description || '', JSON.stringify(l.amenities || []), l.contactName || '', l.contactPhone || '',
      );
      saveImages(l.id, l.images || []);
    }
    for (const o of orders) {
      if (!getOrder(o.id)) insertOrder({ ...o, status: o.status === 'confirmed' ? 'accepted' : o.status });
    }
    db.prepare("INSERT INTO meta (key, value) VALUES ('json_imported', ?)").run(new Date().toISOString());
  });

  const n = users.length + listings.length + orders.length;
  if (n) console.log(`Imported ${users.length} accounts, ${listings.length} listings and ${orders.length} orders from data/*.json into ${path.basename(DB_FILE)}.`);
}
importJsonFiles();

module.exports = {
  db,
  DB_FILE,
  getImage,
  findListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  claimListings,
  getUser,
  findUserByPhone,
  insertUser,
  updateUser,
  insertSession,
  deleteSession,
  getSessionUser,
  insertOrder,
  getOrder,
  customerOrders,
  providerOrders,
  acceptOrder,
  setOrderStatus,
};
