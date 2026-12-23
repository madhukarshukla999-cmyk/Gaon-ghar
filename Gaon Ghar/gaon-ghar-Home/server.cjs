// Gaon Ghar — rural room rental platform
// Pure Node.js server (no npm install required). Run: node server.cjs

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');
const auth = require('./auth.cjs');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(ROOT, 'dist'); // built React app (npm run build)
const store = require('./db.cjs'); // SQLite: data/gaon-ghar.db (on Railway: on the attached volume)

// On Railway, every request passes through Railway's edge proxy. The edge sets X-Real-IP to the
// visitor's address and X-Forwarded-Host to the public host name, replacing any copies the visitor
// sent, so those headers can be trusted there. Anywhere else they could be faked, so they're ignored.
// Override with TRUST_PROXY_HEADERS=1 or 0.
const ON_RAILWAY = Boolean(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT_NAME);
const TRUST_PROXY_HEADERS = process.env.TRUST_PROXY_HEADERS ? process.env.TRUST_PROXY_HEADERS === '1' : ON_RAILWAY;

// The visitor's IP address, used by the spam and wrong-password limits. Behind a proxy the
// connection comes from the proxy, so without this every visitor would share one address.
function clientIp(req) {
  if (TRUST_PROXY_HEADERS) {
    const ip = String(req.headers['x-real-ip'] || '').trim();
    if (ip) return ip;
  }
  return req.socket.remoteAddress;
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
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (e) {
    res.writeHead(400);
    return res.end('Bad request');
  }
  let filePath = path.join(PUBLIC_DIR, decoded);
  if (pathname === '/') filePath = path.join(PUBLIC_DIR, 'index.html');

  // prevent path traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isFile()) return streamFile(res, filePath);
    // Service pages (/tiffin, /home-services, /laundry) are separate builds: serve their own index.html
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


// Never send the owner's account id to the browser.
function publicListing(l) {
  const { ownerId, ...rest } = l;
  return rest;
}

// ---------- orders ----------
// new → accepted (first provider to accept gets it) → done. Can be cancelled on the way.
const ORDER_SERVICES = ['tiffin', 'home', 'laundry'];

function sanitizeOrderInput(body) {
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const service = ORDER_SERVICES.includes(body.service) ? body.service : null;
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

const isOpen = (o) => o.status === 'new' && !o.providerId;

// What a customer sees about their own order.
function orderForCustomer(o) {
  const { customerId, providerId, ...rest } = o;
  return rest;
}

// What a provider sees. Open orders hide the customer's phone until someone accepts.
function orderForProvider(o) {
  const { customerId, providerId, ...rest } = o;
  if (isOpen(o)) delete rest.phone;
  return rest;
}

// ---------- access helpers ----------
const ERR_LOGIN = { status: 401, error: 'Please log in first' };

function requireRole(req, role, service) {
  const user = auth.currentUser(req);
  if (!user) return { denied: ERR_LOGIN };
  if (user.role !== role) {
    return { denied: { status: 403, error: role === 'customer' ? 'Please log in with a customer account' : 'Please log in with a service provider account' } };
  }
  if (service && !user.services.includes(service)) {
    return { denied: { status: 403, error: `Your provider account doesn't offer ${service}` } };
  }
  return { user };
}

// Blocks other websites from sending logged-in requests (on top of SameSite cookies).
function crossSite(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch (e) {
    return true;
  }
  const ourHosts = [req.headers.host];
  if (TRUST_PROXY_HEADERS) ourHosts.push(...String(req.headers['x-forwarded-host'] || '').split(',').map((h) => h.trim()));
  return !ourHosts.includes(originHost);
}

const loginLimiter = auth.makeLimiter(10, 15 * 60 * 1000); // 10 wrong passwords per 15 min per IP
const signupLimiter = auth.makeLimiter(10, 60 * 60 * 1000); // 10 signups per hour per IP
const orderLimiter = auth.makeLimiter(20, 10 * 60 * 1000); // 20 bookings per 10 min per IP

// ---------- request handler ----------
// Any unexpected error answers that one request with a 500 instead of stopping the whole server.
const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((e) => {
    console.error(`${req.method} ${req.url} failed:`, e);
    if (!res.headersSent) sendJSON(res, 500, { error: 'Something went wrong. Please try again.' });
    else res.destroy();
  });
});

async function handleRequest(req, res) {
  // Only the path and query are used. A fixed base keeps a malformed Host header from breaking this.
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  const ip = clientIp(req);
  const deny = (d) => sendJSON(res, d.status, { error: d.error });

  if (pathname.startsWith('/api/') && req.method !== 'GET' && crossSite(req)) {
    return sendJSON(res, 403, { error: 'Cross-site request blocked' });
  }

  // ---- accounts ----
  if (pathname === '/api/auth/signup' && req.method === 'POST') {
    if (signupLimiter(ip)) return sendJSON(res, 429, { error: 'Too many signups. Please try again later.' });
    try {
      const input = auth.validateSignup(await readBody(req, 10 * 1024));
      if (input.error) return sendJSON(res, 400, { error: input.error });
      const { user, error } = await auth.createUser(input);
      if (error) return sendJSON(res, 409, { error });
      claimDeviceListings(user, url.searchParams.get('device'));
      res.setHeader('Set-Cookie', auth.sessionCookie(req, auth.createSession(user.id)));
      return sendJSON(res, 201, { user: auth.publicUser(user) });
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    // Only wrong passwords count, so people sharing one Wi-Fi don't block each other.
    if (loginLimiter.blocked(ip)) return sendJSON(res, 429, { error: 'Too many wrong passwords. Please wait 15 minutes.' });
    try {
      const body = await readBody(req, 10 * 1024);
      const user = await auth.checkLogin(body);
      if (!user) {
        loginLimiter(ip);
        return sendJSON(res, 401, { error: 'Wrong mobile number or password' });
      }
      claimDeviceListings(user, url.searchParams.get('device'));
      res.setHeader('Set-Cookie', auth.sessionCookie(req, auth.createSession(user.id)));
      return sendJSON(res, 200, { user: auth.publicUser(user) });
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    auth.deleteSession(auth.getCookie(req, auth.COOKIE));
    res.setHeader('Set-Cookie', auth.sessionCookie(req, null));
    return sendJSON(res, 200, { ok: true });
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    return sendJSON(res, 200, { user: auth.publicUser(auth.currentUser(req)) });
  }

  // Providers can change which services they offer.
  if (pathname === '/api/auth/me' && req.method === 'PATCH') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    try {
      const body = await readBody(req, 1024);
      const services = Array.isArray(body.services) ? [...new Set(body.services.filter((s) => auth.SERVICES.includes(s)))] : [];
      if (services.length === 0) return sendJSON(res, 400, { error: 'Choose at least one service you offer' });
      return sendJSON(res, 200, { user: auth.publicUser(auth.updateUser(user.id, { services })) });
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  // ---- room photos (stored in the database) ----
  const imageMatch = pathname.match(/^\/api\/images\/([a-f0-9-]{36})$/);
  if (imageMatch && req.method === 'GET') {
    const img = store.getImage(imageMatch[1]);
    if (!img) return sendJSON(res, 404, { error: 'Image not found' });
    res.writeHead(200, {
      'Content-Type': img.mime,
      'Content-Length': img.data.length,
      'Cache-Control': 'public, max-age=31536000, immutable', // ids are random and never reused
      'X-Content-Type-Options': 'nosniff',
    });
    return res.end(Buffer.from(img.data));
  }

  // ---- listings ----
  if (pathname === '/api/listings' && req.method === 'GET') {
    const { village, district, listingType, roomType, maxPrice, mine } = Object.fromEntries(url.searchParams);
    let ownerId;
    if (mine) {
      const { user, denied } = requireRole(req, 'provider');
      if (denied) return deny(denied);
      ownerId = user.id;
    }
    const listings = store.findListings({ ownerId, village, district, listingType, roomType, maxPrice });
    return sendJSON(res, 200, listings.map(publicListing));
  }

  if (pathname === '/api/listings' && req.method === 'POST') {
    const { user, denied } = requireRole(req, 'provider', 'rooms');
    if (denied) return deny(denied);
    try {
      const body = await readBody(req);
      const clean = sanitizeListingInput(body);
      if (!clean.title || !clean.village || !clean.contactPhone) {
        return sendJSON(res, 400, { error: 'Title, village, and contact phone are required' });
      }
      const listing = store.createListing({ id: crypto.randomUUID(), ownerId: user.id, createdAt: Date.now(), ...clean });
      return sendJSON(res, 201, publicListing(listing));
    } catch (e) {
      const status = e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      return sendJSON(res, status, { error: e.message === 'PAYLOAD_TOO_LARGE' ? 'Images too large — try fewer or smaller photos' : 'Invalid request body' });
    }
  }

  const singleMatch = pathname.match(/^\/api\/listings\/([a-zA-Z0-9-]+)$/);
  if (singleMatch && req.method === 'GET') {
    const listing = store.getListing(singleMatch[1]);
    if (!listing) return sendJSON(res, 404, { error: 'Listing not found' });
    return sendJSON(res, 200, publicListing(listing));
  }

  if (singleMatch && req.method === 'PUT') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    try {
      const existing = store.getListing(singleMatch[1]);
      if (!existing) return sendJSON(res, 404, { error: 'Listing not found' });
      if (existing.ownerId !== user.id) return sendJSON(res, 403, { error: 'You can only edit your own listing' });

      const body = await readBody(req);
      // Existing photos are URLs and get filtered out here; only newly uploaded photos replace them.
      const clean = sanitizeListingInput({ ...existing, ...body });
      return sendJSON(res, 200, publicListing(store.updateListing(existing.id, clean, clean.images)));
    } catch (e) {
      const status = e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      return sendJSON(res, status, { error: e.message === 'PAYLOAD_TOO_LARGE' ? 'Images too large — try fewer or smaller photos' : 'Invalid request body' });
    }
  }

  if (singleMatch && req.method === 'DELETE') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    const existing = store.getListing(singleMatch[1]);
    if (!existing) return sendJSON(res, 404, { error: 'Listing not found' });
    if (existing.ownerId !== user.id) return sendJSON(res, 403, { error: 'You can only delete your own listing' });
    store.deleteListing(existing.id); // photos are deleted with it
    return sendJSON(res, 200, { ok: true });
  }

  // ---- orders: customers ----
  if (pathname === '/api/orders' && req.method === 'POST') {
    const { user, denied } = requireRole(req, 'customer');
    if (denied) return deny(denied);
    if (orderLimiter(ip)) {
      return sendJSON(res, 429, { error: 'Too many bookings from this device. Please try again in a few minutes.' });
    }
    try {
      const clean = sanitizeOrderInput(await readBody(req, 50 * 1024));
      if (clean.error) return sendJSON(res, 400, { error: clean.error });

      const prefix = { tiffin: 'OTH', home: 'GGH', laundry: 'GGL' }[clean.service];
      const order = {
        id: `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        createdAt: new Date().toISOString(),
        status: 'new',
        customerId: user.id,
        ...clean,
      };
      store.insertOrder(order);
      auth.updateUser(user.id, { address: clean.address }); // pre-fill next time
      return sendJSON(res, 201, { id: order.id, createdAt: order.createdAt });
    } catch (e) {
      return sendJSON(res, 400, { error: 'Invalid request body' });
    }
  }

  if (pathname === '/api/orders/mine' && req.method === 'GET') {
    const { user, denied } = requireRole(req, 'customer');
    if (denied) return deny(denied);
    return sendJSON(res, 200, store.customerOrders(user.id).map(orderForCustomer));
  }

  const cancelMatch = pathname.match(/^\/api\/orders\/([A-Z0-9-]+)\/cancel$/);
  if (cancelMatch && req.method === 'POST') {
    const { user, denied } = requireRole(req, 'customer');
    if (denied) return deny(denied);
    const order = store.getOrder(cancelMatch[1]);
    if (!order || order.customerId !== user.id) return sendJSON(res, 404, { error: 'Order not found' });
    if (!store.setOrderStatus(order.id, 'cancelled', { customerId: user.id, onlyIfOpen: true })) {
      return sendJSON(res, 409, { error: 'A provider has already accepted this order. Please call them to cancel.' });
    }
    return sendJSON(res, 200, orderForCustomer(store.getOrder(order.id)));
  }

  // ---- orders: service providers ----
  // Open orders for the provider's services, plus orders this provider has accepted.
  if (pathname === '/api/provider/orders' && req.method === 'GET') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    return sendJSON(res, 200, store.providerOrders(user.id, user.services).map(orderForProvider));
  }

  const acceptMatch = pathname.match(/^\/api\/provider\/orders\/([A-Z0-9-]+)\/accept$/);
  if (acceptMatch && req.method === 'POST') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    const order = store.getOrder(acceptMatch[1]);
    if (!order || !user.services.includes(order.service)) return sendJSON(res, 404, { error: 'Order not found' });
    // acceptOrder only succeeds if the order is still open, so the first provider wins.
    if (!store.acceptOrder(order.id, user)) {
      const now = store.getOrder(order.id);
      return sendJSON(res, 409, { error: now.status === 'cancelled' ? 'The customer cancelled this order.' : 'Another provider accepted this order first.' });
    }
    return sendJSON(res, 200, orderForProvider(store.getOrder(order.id)));
  }

  const statusMatch = pathname.match(/^\/api\/provider\/orders\/([A-Z0-9-]+)$/);
  if (statusMatch && req.method === 'PATCH') {
    const { user, denied } = requireRole(req, 'provider');
    if (denied) return deny(denied);
    try {
      const body = await readBody(req, 1024);
      if (!['accepted', 'done', 'cancelled'].includes(body.status)) return sendJSON(res, 400, { error: 'Invalid status' });
      if (!store.setOrderStatus(statusMatch[1], body.status, { providerId: user.id })) {
        return sendJSON(res, 404, { error: 'Order not found' });
      }
      return sendJSON(res, 200, orderForProvider(store.getOrder(statusMatch[1])));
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
}

// Listings made before accounts existed belong to a random per-browser id. When a provider
// who offers rooms logs in from that browser, move those listings into their account.
function claimDeviceListings(user, deviceId) {
  if (user.role !== 'provider' || !user.services.includes('rooms')) return;
  if (!deviceId || !/^[a-f0-9-]{20,40}$/i.test(deviceId)) return;
  if (store.getUser(deviceId)) return; // never take over a real account's listings
  store.claimListings(deviceId, user.id);
}

server.listen(PORT, () => {
  const dbPath = path.relative(ROOT, store.DB_FILE);
  console.log(`Gaon Ghar running at http://localhost:${PORT} (database: ${dbPath.startsWith('..') ? store.DB_FILE : dbPath})`);
});

// Railway (and Ctrl+C locally) stop the server with a signal. Finish open requests and close the
// database cleanly instead of being killed mid-write.
let stopping = false;
function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received, shutting down`);
  server.close(() => {
    store.db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
