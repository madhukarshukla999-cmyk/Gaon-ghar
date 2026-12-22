# Othuaa

Tiffin and house cleaning page for a room rental site (React + Vite).

## Run it
1. Install Node.js 18 or newer.
2. Open this folder in VS Code (`code .` in a terminal inside the folder).
3. In the VS Code terminal run:
   - `npm install`
   - `npm run dev`
4. Open the address it prints (usually http://localhost:5173).

Build for hosting: `npm run build` (output goes to `dist/`).

## Settings
At the top of `src/Othuaa.jsx`, edit `OWNER_WHATSAPP` (your number, e.g. 919876543210), `SUNDAY_PRICE`, `DEEP_PRICE` and `COUPONS`.
Bookings are sent to you on WhatsApp. There is no backend.


## Special meal
`SPECIAL_PRICE` and `SPECIAL_DISH` at the top of `src/Othuaa.jsx` set the one-time special lunch or dinner.

## Home cook
Edit the `COOK` list near the top of `src/Othuaa.jsx` to change the cook plans, prices and wording.
