# Gaon Ghar (गाँव घर) — React version

Same app, rebuilt with **React + Vite + React Router**. The Node API (`server.cjs`) and
`data/listings.json` are unchanged in behaviour.

## Orders (Tiffin + Laundry bookings)
Bookings from `/tiffin/` and `/laundry/` are sent to the server and saved in `data/orders.json`
(not committed to git, because it holds customer names, phones and addresses).

To see them, set an admin password once:
1. Copy `.env.example` to `.env`
2. Change `ADMIN_KEY` to your own long password
3. Restart the server, open `/orders` and enter that password

On a hosting service, set `ADMIN_KEY` as an environment variable instead of using `.env`.
The `.env` file needs Node 20.12 or newer.

API: `POST /api/orders` (public), `GET /api/orders` and `PATCH /api/orders/:id` (need the
`X-Admin-Key` header). Statuses: new, confirmed, done, cancelled.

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
- `server.cjs` — Node HTTP server: JSON API (`/api/listings`) + serves `dist/` with SPA fallback
- `data/listings.json` — listing storage
- `src/api.js`, `src/utils.js` — ported from `main.js`
- `src/OwnerContext.jsx` — "My Listings" header badge count
- `src/components/` — Header, Footer, ListingCard
- `src/pages/` — Home, Browse, Room, ListRoom, MyListings
- `src/styles/style.css` — original stylesheet, unchanged
- `tiffin/index.html` + `src/tiffin-main.jsx` + `src/pages/tiffin/` — Tiffin & cleaning page (Othuaa). Settings: see `src/pages/tiffin/README.md`
- `laundry/index.html` + `src/laundry-main.jsx` + `src/pages/laundry/` — Laundry page

Routes: `/`, `/browse`, `/room/:id`, `/list-room`, `/my-listings`, `/orders` (admin)

Service pages: `/tiffin/` and `/laundry/`. These are separate HTML pages in the same build
(see `vite.config.js`), so each keeps its own stylesheet without clashing with the main app.
