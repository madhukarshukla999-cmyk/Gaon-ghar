# Othuaa

Tiffin and house cleaning page, served at `/tiffin/` in the Gaon Ghar app. Run it from the `gaon-ghar-Home` folder (`npm install`, then `npm run dev`).

## Settings
At the top of `src/pages/tiffin/Othuaa.jsx`, edit `OWNER_WHATSAPP` (your number, e.g. 919876543210), `SUNDAY_PRICE`, `DEEP_PRICE` and `COUPONS`.
Bookings are saved on the server (see `/orders`, explained in the main README). Customers can also send them on WhatsApp.


## Special meal
`SPECIAL_PRICE` and `SPECIAL_DISH` at the top of `src/pages/tiffin/Othuaa.jsx` set the one-time special lunch or dinner.

## Home cook
Edit the `COOK` list near the top of `src/pages/tiffin/Othuaa.jsx` to change the cook plans, prices and wording.
