// Gaon Ghar — rural room rental platform
// Pure Node.js server (no npm install required). Run: node server.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const ROOT = __dirname;

// Optional settings file (ADMIN_KEY, PORT). Needs Node 20.12+; otherwise set real env vars.
const ENV_FILE = path.join(ROOT, '.env');
if (typeof process.loadEnvFile === 'function' && fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(ROOT, 'dist'); // built React app (npm run build)
const DATA_FILE = path.join(ROOT, 'data', 'listings.json');
const ORDERS_FILE = path.join(ROOT, 'data', 'orders.json'); // not committed to git (customer details)

// ---------- tiny data layer ----------
function readListings() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeListings(listings) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(listings, null, 2));
}

function readOrders() {
  try {
    return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeOrders(orders) {
  // Write to a temp file first so a crash mid-write can't corrupt the orders file.
  const tmp = ORDERS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2));
  fs.renameSync(tmp, ORDERS_FILE);
}

// ---------- helpers ----------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req, MAX = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let chunks = [];
    let size = 0;
    // Default 25MB cap covers a handful of base64 photos; orders pass a much smaller cap.
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error('BAD_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let filePath = path.join(PUBLIC_DIR, decodeURIComponent(pathname));
  if (pathname === '/') filePath = path.join(PUBLIC_DIR, 'index.html');

  // prevent path traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isFile()) return streamFile(res, filePath);
    // Service pages (/tiffin, /laundry) are separate builds: serve their own index.html
    if (!err && stats.isDirectory()) {
      const dirIndex = path.join(filePath, 'index.html');
      if (fs.existsSync(dirIndex)) return streamFile(res, dirIndex);
    }
    // React Router fallback: any unknown path serves index.html
    const indexFile = path.join(PUBLIC_DIR, 'index.html');
    fs.stat(indexFile, (err2, stats2) => {
      if (!err2 && stats2.isFile()) return streamFile(res, indexFile);
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>Not built yet</h1><p>Run <code>npm run build</code> first, or use <code>npm run dev</code>.</p>');
    });
  });
}

function streamFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

// ---------- validation ----------
function sanitizeListingInput(body) {
  const clean = {};
  clean.title = String(body.title || '').trim().slice(0, 120);
  clean.listingType = ['Rent', 'Sale'].includes(body.listingType) ? body.listingType : 'Rent';
  clean.roomType = String(body.roomType || '').trim().slice(0, 60);
  clean.price = Number(body.price) || 0;
  clean.village = String(body.village || '').trim().slice(0, 100);
  clean.block = String(body.block || '').trim().slice(0, 100);
  clean.district = String(body.district || '').trim().slice(0, 100);
  clean.state = String(body.state || '').trim().slice(0, 100);
  clean.landmark = String(body.landmark || '').trim().slice(0, 150);
  clean.description = String(body.description || '').trim().slice(0, 2000);
  clean.amenities = Array.isArray(body.amenities) ? body.amenities.map(String).slice(0, 20) : [];
  clean.contactName = String(body.contactName || '').trim().slice(0, 80);
  clean.contactPhone = String(body.contactPhone || '').trim().slice(0, 20);
  clean.images = Array.isArray(body.images) ? body.images.filter((s) => typeof s === 'string' && s.startsWith('data:image')).slice(0, 8) : [];
  return clean;
}

const ORDER_STATUSES = ['new', 'confirmed', 'done', 'cancelled'];

function sanitizeOrderInput(body) {
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const service = ['tiffin', 'laundry'].includes(body.service) ? body.service : null;
  const name = str(body.name, 80);
  const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
  const address = str(body.address, 300);
  const total = Math.round(Number(body.total));
  const lines = Array.isArray(body.lines) ? body.lines.map((l) => str(l, 300)).filter(Boolean).slice(0, 30) : [];

  if (!service) return { error: 'Unknown service' };
  if (!name) return { error: 'Please enter your name' };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: 'Please enter a valid 10-digit mobile number' };
  if (!address) return { error: 'Please enter your address' };
  if (!Number.isFinite(total) || total < 0 || total > 1000000) return { error: 'Invalid total' };
  return { service, name, phone, address, total, lines };
}

// Viewing/updating orders needs the ADMIN_KEY set on the server.
function checkAdmin(req) {
  const key = process.env.ADMIN_KEY;
  if (!key) return { status: 503, error: 'ADMIN_KEY is not set on the server. See README.' };
  const given = Buffer.from(String(req.headers['x-admin-key'] || ''));
  const expected = Buffer.from(key);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return { status: 401, error: 'Wrong admin password' };
  }
  return null;
}

// Basic spam guard: at most 20 bookings per IP address per 10 minutes.
const orderHits = new Map();
function tooManyOrders(ip) {
  const now = Date.now();
  const recent = (orderHits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  orderHits.set(ip, recent);
  return recent.length > 20;
}

// ---------- request handler ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  // CORS (harmless for same-origin local use, useful if frontend is opened separately)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Owner-Id');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // ---- API routes ----
  if (pathname === '/api/listings' && req.method === 'GET') {
    let listings = readListings();
    const { village, district, listingType, roomType, maxPrice, ownerId } = Object.fromEntries(url.searchParams);

    if (ownerId) listings = listings.filter((l) => l.ownerId === ownerId);
    if (village) listings = listings.filter((l) => l.village.toLowerCase().includes(village.toLowerCase()));
    if (district) listings = listings.filter((l) => l.district.toLowerCase().includes(district.toLowerCase()));
    if (listingType) listings = listings.filter((l) => l.listingType === listingType);
    if (roomType) listings = listings.filter((l) => l.roomType === roomType);
    if (maxPrice) listings = listings.filter((l) => l.price <= Number(maxPrice));

    listings.sort((a, b) => b.createdAt - a.createdAt);
    return sendJSON(res, 200, listings);
  }

  if (pathname === '/api/listings' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const ownerId = req.headers['x-owner-id'];
      if (!ownerId) return sendJSON(res, 400, { error: 'Missing owner id' });

      const clean = sanitizeListingInput(body);
      if (!clean.title || !clean.village || !clean.contactPhone) {
        return sendJSON(res, 400, { error: 'Title, village, and contact phone are required' });
      }

      const listing = {
        id: crypto.randomUUID(),
        ownerId,
        createdAt: Date.now(),
        ...clean,
      };

      const listings = readListings();
      listings.push(listing);
      writeListings(listings);
      return sendJSON(res, 201, listing);
    } catch (e) {
      const status = e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      return sendJSON(res, status, { error: e.message === 'PAYLOAD_TOO_LARGE' ? 'Images too large — try fewer or smaller photos' : 'Invalid request body' });
    }
  }

  const singleMatch = pathname.match(/^\/api\/listings\/([a-zA-Z0-9-]+)$/);
  if (singleMatch && req.method === 'GET') {
    const listings = readListings();
    const listing = listings.find((l) => l.id === singleMatch[1]);
    if (!listing) return sendJSON(res, 404, { error: 'Listing not found' });
    return sendJSON(res, 200, listing);
  }

  if (singleMatch && req.method === 'PUT') {
    try {
      const ownerId = req.headers['x-owner-id'];
      const listings = readListings();
      const idx = listings.findIndex((l) => l.id === singleMatch[1]);
      if (idx === -1) return sendJSON(res, 404, { error: 'Listing not found' });
      if (listings[idx].ownerId !== ownerId) return sendJSON(res, 403, { error: 'You can only edit your own listing' });

      const body = await readBody(req);
      const clean = sanitizeListingInput({ ...listings[idx], ...body });
      listings[idx] = { ...listings[idx], ...clean };
      writeListings(listings);
      return sendJSON(res, 200, listings[idx]);
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  if (singleMatch && req.method === 'DELETE') {
    const ownerId = req.headers['x-owner-id'];
    const listings = readListings();
    const idx = listings.findIndex((l) => l.id === singleMatch[1]);
    if (idx === -1) return sendJSON(res, 404, { error: 'Listing not found' });
    if (listings[idx].ownerId !== ownerId) return sendJSON(res, 403, { error: 'You can only delete your own listing' });

    listings.splice(idx, 1);
    writeListings(listings);
    return sendJSON(res, 200, { ok: true });
  }

  // ---- orders (Tiffin + Laundry bookings) ----
  if (pathname === '/api/orders' && req.method === 'POST') {
    if (tooManyOrders(req.socket.remoteAddress)) {
      return sendJSON(res, 429, { error: 'Too many bookings from this device. Please try again in a few minutes.' });
    }
    try {
      const clean = sanitizeOrderInput(await readBody(req, 50 * 1024));
      if (clean.error) return sendJSON(res, 400, { error: clean.error });

      const prefix = clean.service === 'tiffin' ? 'OTH' : 'GGL';
      const order = {
        id: `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        createdAt: new Date().toISOString(),
        status: 'new',
        ...clean,
      };
      const orders = readOrders();
      orders.push(order);
      writeOrders(orders);
      return sendJSON(res, 201, { id: order.id, createdAt: order.createdAt });
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    const denied = checkAdmin(req);
    if (denied) return sendJSON(res, denied.status, { error: denied.error });
    const orders = readOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return sendJSON(res, 200, orders);
  }

  const orderMatch = pathname.match(/^\/api\/orders\/([A-Z0-9-]+)$/);
  if (orderMatch && req.method === 'PATCH') {
    const denied = checkAdmin(req);
    if (denied) return sendJSON(res, denied.status, { error: denied.error });
    try {
      const body = await readBody(req, 1024);
      if (!ORDER_STATUSES.includes(body.status)) return sendJSON(res, 400, { error: 'Invalid status' });
      const orders = readOrders();
      const order = orders.find((o) => o.id === orderMatch[1]);
      if (!order) return sendJSON(res, 404, { error: 'Order not found' });
      order.status = body.status;
      order.updatedAt = new Date().toISOString();
      writeOrders(orders);
      return sendJSON(res, 200, order);
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  // ---- static files ----
  if (req.method === 'GET') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405);
  res.end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`Gaon Ghar running at http://localhost:${PORT}`);
});
