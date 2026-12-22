# Gaon Ghar (गाँव घर) — React version

Same app, rebuilt with **React + Vite + React Router**. The Node API (`server.cjs`) and
`data/listings.json` are unchanged in behaviour.

## Accounts
Two kinds of account, both log in with mobile number + password at `/login` and `/signup`:

- **Customer**: one account for all services. Needed to book Tiffin or Laundry. Sees their
  bookings at `/my-orders` and can cancel while no provider has accepted yet.
- **Service provider**: picks one or more services (Rooms, Tiffin & Cleaning, Laundry).
  Room providers list and manage rooms. Tiffin/Laundry providers get a dashboard at `/provider`.

The same mobile number can have one customer account and one provider account.

### How orders reach providers
A new booking is shown to every provider who offers that service. The first one to press
**Accept** gets it: the order disappears for the others, and the accepting provider sees the
customer's phone number. The customer then sees the provider's name and number.
Statuses: new → accepted → done (or cancelled).

### Where data is stored
All in `data/` as JSON files. `listings.json` is in git; `users.json` (password hashes),
`sessions.json` and `orders.json` are not, because they hold private data. Passwords are
hashed with scrypt; logins use an HttpOnly cookie that lasts 30 days.

Rooms listed before accounts existed are moved into a provider's account the first time
that provider (with Rooms ticked) logs in or signs up from the same browser.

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
- `data/listings.json` — listing storage
- `src/api.js`, `src/utils.js` — ported from `main.js`
- `src/AuthContext.jsx` — logged-in user + "My Listings" badge count; `src/session.js` — login API used by all pages
- `src/components/` — Header, Footer, ListingCard
- `src/pages/` — Home, Browse, Room, ListRoom, MyListings
- `src/styles/style.css` — original stylesheet, unchanged
- `tiffin/index.html` + `src/tiffin-main.jsx` + `src/pages/tiffin/` — Tiffin & cleaning page (Othuaa). Settings: see `src/pages/tiffin/README.md`
- `laundry/index.html` + `src/laundry-main.jsx` + `src/pages/laundry/` — Laundry page

Routes: `/`, `/browse`, `/room/:id`, `/list-room`, `/my-listings`, `/login`, `/signup`, `/my-orders` (customer), `/provider` (provider dashboard)

Service pages: `/tiffin/` and `/laundry/`. These are separate HTML pages in the same build
(see `vite.config.js`), so each keeps its own stylesheet without clashing with the main app.
