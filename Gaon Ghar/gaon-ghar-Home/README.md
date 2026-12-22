# Gaon Ghar (गाँव घर) — React version

Rooms, Tiffin, Home Services (cooking & cleaning) and Laundry for rural India, built with **React + Vite + React Router**
and a plain Node.js API (`server.cjs`) with a SQLite database. Needs **Node.js 22.13 or newer**.

## Accounts
Two kinds of account, both log in with mobile number + password at `/login` and `/signup`:

- **Customer**: one account for all services. Needed to book Tiffin, Home Services or Laundry. Sees their
  bookings at `/my-orders` and can cancel while no provider has accepted yet.
- **Service provider**: picks one or more services (Rooms, Tiffin, Home Services, Laundry).
  Room providers list and manage rooms. The others get orders on a dashboard at `/provider`.

The same mobile number can have one customer account and one provider account.

### How orders reach providers
A new booking is shown to every provider who offers that service. The first one to press
**Accept** gets it: the order disappears for the others, and the accepting provider sees the
customer's phone number. The customer then sees the provider's name and number.
Statuses: new → accepted → done (or cancelled).

### Where data is stored
Everything is in one SQLite file: `data/gaon-ghar.db` (accounts, sessions, listings, room photos,
orders). It uses Node's built-in `node:sqlite`, so there's nothing extra to install, but it
needs **Node.js 22.13 or newer**. The file is not in git because it holds private data.

**Back up the site** by copying `data/gaon-ghar.db` while the server is stopped.
Set `DB_FILE=/some/path/gaon-ghar.db` to keep it somewhere else (for example on a host's
persistent disk).

On the first start, the server imports the old `data/*.json` files (`listings.json`,
`users.json`, `sessions.json`, `orders.json`) into the database, once. After that the JSON
files are ignored. `listings.json` stays in git as sample data for new installs.

Passwords are hashed with scrypt; logins use an HttpOnly cookie that lasts 30 days.
Rooms listed before accounts existed are moved into a provider's account the first time
that provider (with Rooms ticked) logs in or signs up from the same browser.

### New-order alerts
On the dashboard, providers press **Turn on alerts** once. While the dashboard is open
(even in a background tab) it checks every 15 seconds and plays a sound, shows a browser
notification and puts the count in the tab title. Notifications need `localhost` or `https`.

## Run in development
```bash
npm install
npm run dev        # API on :3000 + Vite on http://localhost:5173 (proxies /api)
```

## Run in production
```bash
npm install
npm start          # builds into dist/ then serves it + the API on http://localhost:3000
```

## Structure
- `server.cjs` — Node HTTP server: JSON API (`/api/auth`, `/api/listings`, `/api/orders`, `/api/provider`) + serves `dist/` with SPA fallback
- `auth.cjs` — accounts, password hashing, login sessions, rate limits
- `db.cjs` — SQLite tables and queries, one-time import of the old JSON files
- `data/gaon-ghar.db` — the database (created on first start); `data/listings.json` — sample listings imported on first start
- `src/api.js`, `src/utils.js` — ported from `main.js`
- `src/AuthContext.jsx` — logged-in user + "My Listings" badge count; `src/session.js` — login API used by all pages
- `src/components/` — Header, Footer, ListingCard
- `src/pages/` — Home, Browse, Room, ListRoom, MyListings
- `src/styles/style.css` — original stylesheet, unchanged
- `tiffin/index.html` + `src/tiffin-main.jsx` + `src/pages/tiffin/` — Tiffin page (Othuaa). Settings: see `src/pages/tiffin/README.md`
- `home-services/index.html` + `src/home-services-main.jsx` + `src/pages/home-services/` — Home Services page (cooking, cleaning). Shares styles and helpers with Tiffin via `src/pages/tiffin/shared.jsx`
- `laundry/index.html` + `src/laundry-main.jsx` + `src/pages/laundry/` — Laundry page
- `src/components/ServiceHeader.jsx` — the main site header, used on the three service pages

Routes: `/`, `/browse`, `/room/:id`, `/list-room`, `/my-listings`, `/login`, `/signup`, `/my-orders` (customer), `/provider` (provider dashboard)

Service pages: `/tiffin/` (meals), `/home-services/` (cook at home + cleaning) and `/laundry/`. These are separate HTML pages in the same build
(see `vite.config.js`), so each keeps its own stylesheet without clashing with the main app.
