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

## Put the site online (Railway)
Railway builds the site from the `Dockerfile` at the root of the repo and rebuilds it every time
`main` changes on GitHub. One-time setup:

1. Go to https://railway.com and log in with GitHub.
2. **New Project** → **Deploy from GitHub repo** → pick `Gaon-ghar`. If the repo isn't listed,
   choose **Configure GitHub App** and give Railway access to it.
3. The first deploy crashes, and its log says *"No volume is attached"*. That's on purpose:
   without a volume, every deploy would wipe all accounts and orders.
4. Add the volume: on the project canvas, right-click an empty spot (or press Ctrl+K and type
   "volume"), create a volume, connect it to the Gaon-ghar service, and set the mount path to
   `/data`. Railway redeploys. If a **Deploy** button appears at the top, click it.
5. Click the service → **Settings** → **Networking** → **Generate Domain**. If it asks for a port,
   keep the one it suggests. Your site is now at the `….up.railway.app` address it shows.

After that, merging a pull request on GitHub updates the live site a few minutes later.
The live site has its own database on the volume (`/data/gaon-ghar.db`). It starts empty: the
test data in your local `data/` folder isn't uploaded.

On Railway's Free plan the site sleeps after a few minutes without visitors, and the first
visitor after that waits a moment while it wakes up. The free volume holds 0.5 GB.

If Railway says your account is on a *Limited Trial* or that deployments are blocked, it couldn't
verify your GitHub account yet. Try https://railway.com/verify; otherwise Railway asks for a card.

### Settings (environment variables)
- `PORT`: set by Railway. Locally the server uses 3000.
- `DB_FILE`: full path of the database file. By default `data/gaon-ghar.db`, or the Railway volume.
- `TRUST_PROXY_HEADERS`: `1` to trust `X-Real-IP` / `X-Forwarded-Host` from a proxy in front of
  the server. On automatically on Railway, whose proxy sets these headers itself; off elsewhere,
  because visitors could fake them.

## Structure
- `server.cjs` — Node HTTP server: JSON API (`/api/auth`, `/api/listings`, `/api/orders`, `/api/provider`) + serves `dist/` with SPA fallback
- `auth.cjs` — accounts, password hashing, login sessions, rate limits
- `db.cjs` — SQLite tables and queries, one-time import of the old JSON files
- `../../Dockerfile`, `../../.dockerignore` (repo root) — how Railway builds and runs the site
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
