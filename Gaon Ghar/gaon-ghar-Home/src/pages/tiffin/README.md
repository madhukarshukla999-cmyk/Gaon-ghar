# Othuaa Tiffin

Tiffin page, served at `/tiffin/` in the Gaon Ghar app. Run it from the `gaon-ghar-Home` folder (`npm install`, then `npm run dev`).
Cooking at home and cleaning are on the Home Services page (`src/pages/home-services/HomeServices.jsx`).

## Settings
- `src/pages/tiffin/Othuaa.jsx`: `SUNDAY_PRICE`, `SPECIAL_PRICE`, `SPECIAL_DISH`, the `MEALS` plans and the weekly `MENU`.
- `src/pages/home-services/HomeServices.jsx`: `DEEP_PRICE`, the `COOK` and `CLEAN` plans.
- `src/pages/tiffin/shared.jsx`: `COUPONS` (used on both pages), styles and icons.

Customers must log in to book. Bookings are saved on the server and go to providers who offer that service (see "Accounts" in the main README).
