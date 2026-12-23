# Gaon Ghar (गाँव घर): technical viva guide

Questions an examiner may ask about this project, with short answers you can say out loud. Every answer was checked against the code on the `main` branch.

- **Live site:** https://gaon-ghar-production.up.railway.app
- **Code:** https://github.com/madhukarshukla999-cmyk/Gaon-ghar
- **App folder:** `Gaon Ghar/gaon-ghar-Home/`. File paths in this guide start from that folder unless they say "repo root".

## How to use this guide

1. Learn the **★** questions first. They come up in most project vivas.
2. Practise drawing the diagrams: architecture (section 3), ER (section 6), order states and order sequence (section 8), use case and DFD (section 14).
3. Answer in your own words, and use the words in **bold**. Examiners listen for them.
4. If you don't know an answer, say what you do know and how you would find out. Don't guess.
5. Go through the demo checklist (section 17) the day before.

## Contents

1. [The project in brief](#1-the-project-in-brief)
2. [Technology choices](#2-technology-choices)
3. [Architecture and project structure](#3-architecture-and-project-structure)
4. [Front end (React)](#4-front-end-react)
5. [Back end (Node.js server and API)](#5-back-end-nodejs-server-and-api)
6. [Database (SQLite)](#6-database-sqlite)
7. [Accounts, login and security](#7-accounts-login-and-security)
8. [Orders and the first-to-accept rule](#8-orders-and-the-first-to-accept-rule)
9. [Alerts and real-time updates](#9-alerts-and-real-time-updates)
10. [Hosting and deployment](#10-hosting-and-deployment)
11. [Git and GitHub](#11-git-and-github)
12. [Testing and bugs fixed](#12-testing-and-bugs-fixed)
13. [Performance, scaling and limitations](#13-performance-scaling-and-limitations)
14. [Software engineering: SDLC, requirements and UML](#14-software-engineering-sdlc-requirements-and-uml)
15. [Web basics examiners like to check](#15-web-basics-examiners-like-to-check)
16. [Where things are in the code](#16-where-things-are-in-the-code)
17. [Demo checklist](#17-demo-checklist)

## 1. The project in brief

### Q1. ★ Explain your project in one minute.

Gaon Ghar is a website for rural India that puts **rooms and everyday services in one place**. People can find a room or house to rent or buy and call the owner directly, with no broker. Owners can list a room with photos for free. Tenants can also book **Tiffin** (daily meals), **Home Services** (a cook at home and room cleaning) and **Laundry** (pickup and drop). There are two kinds of account: **customers** book services, and **service providers** list rooms or take orders. A new order goes to every provider who offers that service, and **the first provider to accept it gets it**. The site uses **React** in the browser, a **Node.js** server and an **SQLite** database, and it is live on **Railway**.

### Q2. What problem does it solve?

In villages and small towns, most rooms are found by word of mouth or through brokers who take a fee. After moving in, a tenant still has to find meals, cleaning and laundry separately. Gaon Ghar lists rooms with direct owner contact and no commission, and lets tenants book those daily services from the same site.

### Q3. ★ Who are the users?

- **Visitor** (not logged in): searches and browses rooms, opens a room page and calls the owner.
- **Customer**: one account for all services. Books Tiffin, Home Services and Laundry, then tracks or cancels bookings in **My Orders**.
- **Service provider**: chooses one or more services (Rooms, Tiffin, Home Services, Laundry). Lists rooms, or receives and accepts orders on the **Dashboard**.

### Q4. ★ What are the main modules?

| Module | What it does | Pages |
|---|---|---|
| Rooms | List, search, view and delete room listings | `/browse`, `/room/:id`, `/list-room`, `/my-listings` |
| Tiffin (Othuaa) | Monthly meal plans, weekly menu, Sunday meals, one-time special plate | `/tiffin/` |
| Home Services | Cook at home, weekly or twice-a-week cleaning, deep clean | `/home-services/` |
| Laundry | Weight plans or pay per piece; book now or schedule a pickup | `/laundry/` |
| Accounts | Sign up, log in and log out, for customers and providers | `/signup`, `/login` |
| Orders | My Orders for customers; Dashboard with alerts for providers | `/my-orders`, `/provider` |

### Q5. How is it different from NoBroker, MagicBricks, Swiggy or Urban Company?

Those platforms each cover one need and mostly serve cities. Gaon Ghar is aimed at villages and small towns, combines a room with the services a tenant needs after moving in, charges **no commission**, and keeps contact **direct**: the renter calls the owner, and the provider calls the customer. It is also simple enough to run on a free server.

### Q6. What is in scope, and what is not included?

In scope: room listings with photos and search, booking for three services, two account types, first-to-accept order assignment, order tracking, dashboard alerts, and pages that work on phones and computers.
Not included yet: online payment, OTP or "forgot password", provider verification, ratings, maps or distance search, Hindi, and alerts while the site is closed (Q142).

### Q7. Is it live?

Yes, at https://gaon-ghar-production.up.railway.app. It runs on Railway's free plan, which puts the site to sleep when nobody is using it, so the first visit after a quiet period takes a little longer while it starts.

### Q8. Why the name "Gaon Ghar"?

*Gaon ghar* (गाँव घर) is Hindi for "village home". It describes the aim: homes and home services for villages.

### Q9. How was it built, step by step?

It was built in small working steps, each one a pull request on GitHub:

1. Three separate React apps (rooms, tiffin, laundry) were combined into one project.
2. Bookings were saved on the server instead of only on the phone.
3. Customer and provider accounts with login were added.
4. Data moved from JSON files to an SQLite database, and dashboard alerts were added.
5. A Home Services page (cooking and cleaning) and a shared site header were added.
6. The site was prepared for Railway and deployed.

### Q10. Did you use AI tools?

Answer honestly; colleges have different rules about this. For example: "I used an AI coding assistant while building it. I decided the features, tested the site and deployed it, and I can explain how each part works." Then be ready to explain any part, which is what the rest of this guide is for.

## 2. Technology choices

### Q11. ★ Which technologies did you use?

| Layer | Technology |
|---|---|
| Front end | **React 18**, **React Router 6**, JavaScript with **JSX**, plain **CSS** |
| Build tool | **Vite 5** |
| Back end | **Node.js** 22.13 or newer, using its built-in `http` module (no framework) |
| Database | **SQLite**, through Node's built-in `node:sqlite` module |
| Security | Node's built-in `crypto` module: scrypt, SHA-256, random tokens |
| Hosting | **Railway**, built with **Docker** |
| Version control | **Git** and **GitHub** |

Development tools only: `concurrently` (runs the server and Vite together) and `@vitejs/plugin-react`.

### Q12. ★ Why React?

React builds the page from small reusable **components** such as `Header`, `ListingCard` and `OrderCard`. When data changes, React updates only the parts of the page that changed (**virtual DOM**). **Hooks** like `useState` and `useEffect` keep each component's data and side effects simple. It is widely used, so documentation and help are easy to find.

### Q13. What is Vite, and why not Create React App?

Vite is the **build tool**. In development it starts instantly and updates the page in the browser when you save a file (**Hot Module Replacement**). For production, `npm run build` bundles and minifies the code into the `dist/` folder. The React team deprecated Create React App in 2025, and Vite is the common replacement.

### Q14. ★ Why Node.js for the server?

The same language, **JavaScript**, runs in the browser and on the server. Node is **event-driven and non-blocking**, which suits a site with many small requests. It also has built-in modules for everything this server needs: `http` for the web server, `crypto` for passwords and tokens, and `node:sqlite` for the database. So the server needs **no npm packages at all**.

### Q15. Why didn't you use Express?

The server has 17 API routes, and Node's built-in `http` module handles them with simple checks on the method and path. Without Express there are no extra packages to install or keep updated, so there are also fewer places for security problems. The trade-off is that routing, body reading and size limits are written by hand in `server.cjs`. For a bigger project I would use Express or Fastify.

### Q16. ★ Why SQLite and not MySQL or MongoDB?

SQLite keeps the whole database in **one file** and runs inside the Node process, so there is no separate database server to install, pay for or connect to. It still supports **SQL, transactions, primary keys, foreign keys, unique constraints and indexes**. For a site of this size it is fast and reliable, and a backup is just a copy of one file. The limits: only one write happens at a time, and only one server machine can use the file. If the site grows, the next step is **PostgreSQL** (Q139). MongoDB wasn't chosen because the data has clear relationships (users, listings, orders), which fit tables well.

### Q17. What is `node:sqlite`?

It is SQLite built into Node.js itself, so nothing has to be installed. It was added in Node 22.5 behind a flag and works without the flag from **Node 22.13**. That is why `package.json` says `"engines": { "node": ">=22.13" }`. Its `DatabaseSync` class runs each query **synchronously**, which keeps the code simple and helps the first-to-accept rule (Q107).

### Q18. Why are the server files named `.cjs`?

`package.json` has `"type": "module"`, so `.js` files are treated as **ES modules** (`import`/`export`), which Vite and React use. The server uses the older **CommonJS** style (`require`/`module.exports`), so its files end in `.cjs` to tell Node which style they use.

### Q19. What is JSX?

JSX lets you write HTML-like tags inside JavaScript, for example `<h1>{l.title}</h1>`. The Vite React plugin turns it into normal JavaScript function calls during the build. Values inside `{ }` are **escaped automatically**, which protects against XSS (Q94).

### Q20. What are npm, `package.json` and `node_modules`?

**npm** is Node's package manager. `package.json` lists the project's name, scripts and packages. **dependencies** are needed by the app itself (`react`, `react-dom`, `react-router-dom`); **devDependencies** are only needed to build or develop it (`vite`, `@vitejs/plugin-react`, `concurrently`). `npm install` downloads them into `node_modules`, which is never committed to Git.

### Q21. What do `npm run dev`, `npm run build` and `npm start` do?

- `npm run dev` runs the Node server on port 3000 and the Vite dev server on port 5173 together, using `concurrently`. Vite forwards `/api` requests to port 3000.
- `npm run build` makes the production files in `dist/`.
- `npm start` builds, then runs only the Node server, which serves `dist/` and the API on port 3000.

### Q22. Why plain CSS and not Bootstrap or Tailwind?

The design uses a small set of **CSS variables** (colours such as `--indigo` and `--mustard`, corner radius, shadow), with **Flexbox**, **CSS Grid** and **media queries** for layout. That was enough without a framework, and the pages stay light.

## 3. Architecture and project structure

![System architecture: browser, Railway edge, Node.js server and SQLite volume](diagrams/architecture.png)

### Q23. ★ Explain the architecture.

It is a **client–server** web app with three layers (**three-tier architecture**):

1. **Presentation:** React pages running in the browser.
2. **Application:** the Node.js server (`server.cjs`), which checks logins and permissions and applies the business rules. It offers a **REST API** that sends and receives **JSON**.
3. **Data:** the SQLite database file, `gaon-ghar.db`.

In production the same Node server also sends the built website files, so the pages and the API share one address (**same origin**). Railway's edge proxy in front of it provides **HTTPS**.

### Q24. Is it MVC?

It doesn't use an MVC framework, but the parts are separated in a similar way: `db.cjs` holds the tables and queries (**model**), `server.cjs` decides what each request does (**controller**), and the React pages show the data (**view**).

### Q25. ★ Is it a single-page application (SPA)?

Mostly. The main site (Home, Find a Room, Room, List a Room, Login, My Orders, Dashboard) is an **SPA**: the browser loads one HTML page, and **React Router** changes pages without reloading. Tiffin, Home Services and Laundry are **separate pages** with their own HTML entry, so the build has **four entry pages**, set in `vite.config.js`.

### Q26. Why are Tiffin, Home Services and Laundry separate pages?

They started as separate projects, and their stylesheets used the same class names as the main site (`.btn`, `.hero`, `.steps`, `.site-header`). Loaded together, those styles would overwrite each other. As separate pages, each loads only its own CSS. They share the same header component (`ServiceHeader.jsx`) and the same login cookie, so users don't notice the difference.

### Q27. What happens when someone opens the site?

1. The browser asks for the page over **HTTPS**. Railway's edge handles the certificate and forwards the request to the Node server in the container.
2. The server sends `index.html` and the JavaScript and CSS files from `dist/`.
3. React starts, asks `GET /api/auth/me` who is logged in (the browser sends the login **cookie** automatically), and draws the page.
4. Each page asks the API for its data, for example `GET /api/listings`, and shows the JSON it gets back.

### Q28. How does the front end talk to the back end?

With the browser's **`fetch`** function, sending and receiving **JSON**. All calls go to `/api/...` on the same site, so the login cookie is sent automatically. The helper functions are in `src/api.js`, `src/session.js` and `src/orders.js`.

### Q29. What is the folder structure?

```
Gaon-ghar/                                 repo root
├── Dockerfile, .dockerignore              how Railway builds and runs the site
└── Gaon Ghar/gaon-ghar-Home/              the app
    ├── server.cjs                         web server and API routes
    ├── auth.cjs                           passwords, sessions, rate limits
    ├── db.cjs                             SQLite tables and queries
    ├── index.html                         entry page of the main app
    ├── tiffin/, home-services/, laundry/  entry pages of the service pages
    ├── vite.config.js                     build settings: 4 entry pages, dev proxy
    ├── data/                              local database (the .db file is not in Git)
    └── src/
        ├── main.jsx, App.jsx              main app start and routes
        ├── AuthContext.jsx                who is logged in
        ├── components/                    Header, ListingCard, OrderCard, RequireRole, ...
        └── pages/                         Home, Browse, Room, ListRoom, MyOrders,
                                           ProviderDashboard, tiffin/, home-services/, laundry/
```

### Q30. What is the Vite dev proxy?

In development, the pages come from Vite on port 5173 and the API runs on port 3000. The proxy in `vite.config.js` forwards every `/api` request from 5173 to 3000, so the browser sees one site and cookies work. It keeps the browser's `Host` header (`changeOrigin: false`) because the server compares it with the `Origin` header to block cross-site requests (Q92). In production there is no proxy: the Node server serves both.

### Q31. What does `npm run build` produce?

The `dist/` folder: four HTML pages (main, tiffin, home-services, laundry) and an `assets/` folder with minified JavaScript and CSS. File names include a hash of their content, for example `main-DLRx_xdf.js`, so a new build gets new names and browsers never use an old file by mistake. Code used by several pages is split into its own shared file.

## 4. Front end (React)

### Q32. ★ What is a component? Give examples.

A component is a JavaScript function that returns part of the page as JSX. Examples: `Header` (top menu), `ListingCard` (one room in the search results), `OrderCard` (one booking) and `RequireRole` (shows a page only to the right kind of user). Pages such as `Browse` and `ProviderDashboard` are components too.

### Q33. ★ What is the difference between props and state?

**Props** are inputs a component receives from its parent and cannot change, for example `<OrderCard order={o} view="provider" />`. **State** is data a component owns and changes over time with `useState`, for example the list of orders on the dashboard. When state changes, React draws the component again.

### Q34. ★ Which hooks did you use, and where?

| Hook | What it does | Example in the project |
|---|---|---|
| `useState` | Keeps data that changes | Form fields, list of orders, selected tab |
| `useEffect` | Runs code after drawing, such as loading data | Load listings when Find a Room opens; start the 15-second timer on the dashboard |
| `useContext` | Reads shared data | `useAuth()` reads the logged-in user from `AuthContext` |
| `useCallback` | Keeps the same function between draws | The `load` functions used inside `useEffect` |
| `useMemo` | Remembers a calculated value | Dashboard groups orders into New, Accepted and Done; laundry total |
| `useRef` | Keeps a value without causing a redraw | IDs of orders already seen, for alerts |
| Router hooks | Read or change the URL | `useNavigate`, `useParams` (room id), `useSearchParams` (`?role=provider`), `useLocation` |

The project also has its own **custom hooks**: `useAuth`, `useAccount`, `useOrderAlerts`, `useBooking` and `useCustomerFill`.

### Q35. What is the Context API, and how do you use it?

Context shares data with many components without passing props through every level. `AuthContext.jsx` creates an `AuthProvider`, which wraps the whole main app in `main.jsx`. It stores the logged-in **user** (or `null`), plus `setUser`, `logout` and the count shown on My Listings. Any component calls `useAuth()` to read it; for example, the header shows "Log out (Asha)".

### Q36. ★ How does page navigation (routing) work?

`BrowserRouter` in `main.jsx` and `<Routes>` in `App.jsx` map each URL to a page component: `/`, `/browse`, `/room/:id`, `/list-room`, `/my-listings`, `/login`, `/signup`, `/my-orders` and `/provider`, plus a 404 page for anything else. `/orders` redirects to `/provider`. `<Link>` and `<NavLink>` change the page without a reload. For any unknown path, the server sends `index.html` (**SPA fallback**), so refreshing `/room/abc` still works.

### Q37. ★ How do you stop a customer opening the provider dashboard?

In the browser, `RequireRole` checks the user's role, and for room pages the Rooms service, and shows "Please log in as a service provider" instead of the page. The real protection is on the **server**: every protected API route checks the session and role again with `requireRole` in `server.cjs`. Browser checks can be bypassed, so they only give a clear message (Q38).

### Q38. If the page already checks the role, why check again on the server?

Anyone can change the JavaScript in their own browser, or send requests directly with a tool like curl or Postman. So the server must **never trust the client**: it checks the login, role, service and ownership on every request.

### Q39. How do forms work?

They are **controlled components**: each input's value comes from state, and `onChange` updates that state. On submit, the page checks the data (for example a 10-digit mobile number) and shows an error if something is wrong, then sends it with `fetch`. The server checks everything again.

### Q40. What is the virtual DOM?

React keeps a light copy of the page in memory. After a state change it builds a new copy, compares it with the old one, and changes only the parts of the real page (the **DOM**) that differ. That is faster and simpler than redrawing everything.

### Q41. Why do lists need a `key`?

In a list such as `orders.map((o) => <OrderCard key={o.id} ... />)`, the `key` tells React which item is which, so it updates or moves the right item when the list changes. Unique IDs make good keys.

### Q42. What does `React.StrictMode` do?

In development only, it runs some code twice to expose bugs, such as effects that don't clean up after themselves. It has no effect in the production build.

### Q43. How are prices calculated?

In the browser, from fixed price lists in each page's code:

- **Tiffin:** plan price (₹2,400, ₹4,400 or ₹6,000) + Sunday meals ₹400 a month (not for the three-meal plan, which already includes Sunday) − coupon + special plates at ₹180 each.
- **Home Services:** cook (₹2,200 or ₹3,800) + cleaning (₹800 or ₹1,400) − coupon + a one-time deep clean at ₹499.
- **Laundry:** weight plan (6 kg ₹150, 12 kg ₹280, 18 kg ₹400), doubled with ironing, or **pay per piece** (₹8 to ₹150 an item).

The coupons `OTHUAA5` (5% off) and `FIRSTMONTH` (10% off) apply to the monthly part. The server checks that the total is a whole number from 0 to 10,00,000 but doesn't recalculate it (Q101).

### Q44. What is `localStorage` used for?

Only for convenience, never for passwords or the login:

- Tiffin and Home Services remember the chosen plan, the form details and the last 5 bookings on this device (keys starting `othuaa:` and `homeservices:`).
- Laundry keeps a copy of recent bookings (`gaonGhar.laundryBookings`).
- The dashboard remembers whether alerts are on (`gg_order_alerts`).

The login itself is an **HttpOnly cookie** that JavaScript cannot read (Q88).

### Q45. How are photos uploaded?

On List a Room, the user picks up to 8 images. The browser reads each file with **`FileReader.readAsDataURL`**, which turns it into text (a **Base64 data URL**), and sends the photos inside the JSON with the listing. The server accepts only JPEG, PNG, WebP or GIF, decodes each one back to bytes and saves it in the `images` table as a **BLOB**. Pages then load each photo from `/api/images/<id>`.

### Q46. How does room search work?

The Find a Room form sends its filters as a **query string**, for example `GET /api/listings?village=gonda&roomType=2+BHK&maxPrice=3000`. The server builds the query with prepared statements: `village LIKE '%gonda%'` (not case-sensitive for English letters), exact matches for rent or sale and room type, and `price <= max price`, newest first. One detail: the search box is labelled "Village or district" but searches only the village field. The API has a separate `district` filter that the form doesn't use yet.

### Q47. Is the site responsive (mobile-friendly)?

Yes. Every page has the viewport meta tag, layouts use Flexbox and CSS Grid, and **media queries** switch to one column on small screens (for example below 640 or 820 pixels). On a phone, the menu wraps onto several lines.

### Q48. What is Hot Module Replacement (HMR)?

During `npm run dev`, when you save a file, Vite sends only the changed module to the browser, and React updates the page without a full reload, so the page keeps its current state.

### Q49. Did you think about accessibility?

Some basics are in place: form fields have labels, tabs use `role="tab"` and `aria-selected`, error messages use `role="alert"`, keyboard focus is visible, and animations are reduced when the user's device asks for that (`prefers-reduced-motion`). Gaps: room photos are shown as CSS backgrounds without text descriptions, and it hasn't been tested with a screen reader.

## 5. Back end (Node.js server and API)

### Q50. ★ How does the server work?

`server.cjs` creates a web server with `http.createServer`. For each request it looks at the **method** and the **path**. If the path starts with `/api/`, it runs the matching API code and answers with JSON; otherwise it sends a file from `dist/`. Shared code lives in `auth.cjs` (accounts, sessions, rate limits) and `db.cjs` (database).

### Q51. ★ List the API endpoints.

| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/api/auth/signup` | anyone | Create an account and log in |
| POST | `/api/auth/login` | anyone | Log in |
| POST | `/api/auth/logout` | logged in | Log out |
| GET | `/api/auth/me` | anyone | Who is logged in (or `null`) |
| PATCH | `/api/auth/me` | provider | Change the services offered |
| GET | `/api/listings` | anyone | Search rooms; `?mine=1` gives a provider's own |
| POST | `/api/listings` | provider with Rooms | Add a room |
| GET | `/api/listings/:id` | anyone | One room |
| PUT | `/api/listings/:id` | owner | Edit a room |
| DELETE | `/api/listings/:id` | owner | Delete a room and its photos |
| GET | `/api/images/:id` | anyone | One photo |
| POST | `/api/orders` | customer | Book a service |
| GET | `/api/orders/mine` | customer | My bookings |
| POST | `/api/orders/:id/cancel` | customer | Cancel while still waiting |
| GET | `/api/provider/orders` | provider | Open orders for my services, plus orders I accepted |
| POST | `/api/provider/orders/:id/accept` | provider | Take an order (first one wins) |
| PATCH | `/api/provider/orders/:id` | provider who accepted | Mark done or cancelled |

### Q52. What is REST? Is your API RESTful?

REST is a style of API where each **resource** has a URL and the **HTTP method** says what to do: GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes. The API mostly follows it, for example `/api/listings` and `/api/listings/:id`. Accept and cancel use POST to an action URL (`/accept`, `/cancel`), a common practical choice because they are more than a simple field change. Responses are JSON, and each request carries everything the server needs (the session cookie), so requests are **stateless**.

### Q53. ★ Which HTTP status codes does the server use?

| Code | Meaning | Example |
|---|---|---|
| 200 | OK | Login worked; list of orders |
| 201 | Created | New account, listing or booking |
| 400 | Bad request | Invalid mobile number; broken JSON |
| 401 | Not logged in, or wrong password | Booking without logging in |
| 403 | Not allowed | Customer opening provider orders; deleting someone else's listing; cross-site request |
| 404 | Not found | Unknown order or listing |
| 409 | Conflict | Number already registered; another provider accepted first |
| 413 | Too large | Photos over 25 MB in total |
| 429 | Too many requests | Too many wrong passwords |
| 500 | Server error | Any unexpected error (the server keeps running) |

### Q54. How does the server read the request body?

Node delivers the body in pieces (**chunks**). The `readBody` function collects them, stops with "too large" if they pass a size limit, then turns the text into an object with `JSON.parse`. Broken JSON gives a 400 error.

### Q55. Why are there size limits on requests?

So that nobody can send a huge request that fills the server's memory. The limits are 25 MB for listings (because of photos), 50 KB for bookings, 10 KB for sign-up and login, and 1 KB for status changes.

### Q56. How does the server send the website files?

For a GET request outside `/api/`, it looks for the file in `dist/` and sends it with the right **MIME type** (`text/html`, `text/javascript`, `image/png` and so on). For `/tiffin`, `/home-services` or `/laundry` it sends that folder's `index.html`. For any other unknown path it sends the main `index.html`, so React Router can show the page. It also checks that the final file path is still inside `dist/`, so a trick path using `../` cannot read other files such as `server.cjs` (**path traversal** protection).

### Q57. ★ Is Node single-threaded? How does it serve many users?

JavaScript in Node runs on **one main thread** with an **event loop**. Slow work such as network and disk access happens in the background, and Node handles other requests while it waits, so one server serves many users. Password hashing with scrypt also runs in Node's background **thread pool**. The SQLite queries run on the main thread, but they are very fast for this amount of data.

### Q58. What are `async` and `await`? Where are they used?

An `async` function returns a **Promise**, and `await` waits for that Promise without blocking other work. The server uses them to read request bodies and hash passwords. The pages use them with `fetch`, for example `const orders = await api('/api/provider/orders')`.

### Q59. How are errors handled?

Each route catches the errors it expects and answers with a clear 400, 404 or 409 message. Around everything there is one more catch: any unexpected error answers that one request with a **500** and is logged, instead of stopping the whole server. Two crash bugs were found and fixed this way (Q136).

### Q60. What is graceful shutdown?

When Railway stops or redeploys the server, it sends a **SIGTERM** signal (Ctrl+C sends SIGINT locally). The server stops taking new requests, lets open requests finish, closes the database and exits. If that takes more than 5 seconds, it exits anyway.

### Q61. Which environment variables does the server use?

| Variable | Set by | Use |
|---|---|---|
| `PORT` | Railway | Port to listen on (3000 locally) |
| `RAILWAY_VOLUME_MOUNT_PATH` | Railway | Folder of the volume; the database goes there |
| `RAILWAY_PROJECT_ID`, `RAILWAY_ENVIRONMENT_NAME` | Railway | Tell the server it is running on Railway |
| `DB_FILE` | you (optional) | A custom path for the database file |
| `TRUST_PROXY_HEADERS` | you (optional) | Trust `X-Real-IP` from a proxy; on by default only on Railway |

### Q62. Why is there no CORS setting?

**CORS** lets a website on one address read data from a server on another address. Here the pages and the API come from the **same address**, so CORS isn't needed. Because the server sends no CORS headers, scripts on other websites cannot read its responses.

### Q63. What is the difference between PUT and PATCH in your API?

`PUT /api/listings/:id` sends a listing's details to update it; its photos stay unless new ones are sent. `PATCH` changes one small part: an order's status, or a provider's list of services. The server supports editing a listing, but the site doesn't have an Edit button yet (Q142).

## 6. Database (SQLite)

![ER diagram of the users, sessions, listings, images, orders and meta tables](diagrams/er-diagram.png)

### Q64. ★ Which tables are there?

| Table | Holds | Columns |
|---|---|---|
| `users` | Customer and provider accounts | `id` (PK), `role`, `name`, `phone`, `services` (JSON list), `address`, `password_hash`, `created_at`; **UNIQUE (role, phone)** |
| `sessions` | Logged-in devices | `token_hash` (PK), `user_id` (FK to users), `expires_at` |
| `listings` | Rooms and homes | `id` (PK), `owner_id`, `title`, `listing_type`, `room_type`, `price`, `village`, `block`, `district`, `state`, `landmark`, `description`, `amenities` (JSON list), `contact_name`, `contact_phone`, `created_at` |
| `images` | Room photos | `id` (PK), `listing_id` (FK to listings), `position`, `mime`, `data` (BLOB) |
| `orders` | Bookings | `id` (PK, like `OTH-3EB4CF`), `service`, `status`, `customer_id`, `provider_id`, `provider_name`, `provider_phone`, `name`, `phone`, `address`, `total`, `lines` (JSON list), `created_at`, `accepted_at`, `updated_at` |
| `meta` | Settings | `key` (PK), `value`; records that the old JSON files were imported |

### Q65. ★ Explain the relationships (ER diagram).

- One **user** has many **sessions** (logged in on several devices).
- One **provider** owns many **listings**.
- One **listing** has many **images** (up to 8).
- One **customer** places many **orders**.
- One **provider** accepts many **orders**; each order has at most one provider.

All of them are **one-to-many** relationships.

### Q66. What are the primary keys? Why random IDs instead of 1, 2, 3?

Users, listings and images use random **UUIDs** made with `crypto.randomUUID()`, such as `fa0bcc04-9597-4d5a-9e2b-be7f02cf28d4`. They can't be guessed, so nobody can walk through other people's records by trying 1, 2, 3, and they don't reveal how many records exist. Orders use a short code that customers can read out on the phone: a service prefix (`OTH` tiffin, `GGH` home services, `GGL` laundry) plus 6 random characters. Sessions use the hash of the login token as their key.

### Q67. ★ Where do you use foreign keys? What does ON DELETE CASCADE do?

`sessions.user_id` points to `users.id`, and `images.listing_id` points to `listings.id`, both with **ON DELETE CASCADE**: deleting a listing automatically deletes its photos, and deleting a user deletes their sessions. SQLite enforces foreign keys only after `PRAGMA foreign_keys = ON`, which the server runs when it starts.

### Q68. Why are `owner_id`, `customer_id` and `provider_id` not foreign keys?

- **Listings:** rooms listed before accounts existed were tied to a random ID saved in that browser, not to a user. When that owner signs up or logs in as a provider with Rooms from the same browser, the server moves those listings to the account (`claimDeviceListings`). A foreign key would have rejected the old IDs.
- **Orders:** bookings from the first version had no customer account, and order history should stay even if an account is removed.

The server still checks ownership on every action, in code.

### Q69. ★ Is the database normalized?

Mostly. Each table holds one kind of thing, and photos sit in their own table instead of repeated columns (**1NF**). Non-key columns depend on the whole key and on nothing else (**2NF** and **3NF**). There are a few deliberate exceptions to keep things simple:

- `services`, `amenities` and an order's `lines` are short lists stored as **JSON text**, because they are always read and written as a whole.
- `orders` copies the provider's name and phone when they accept. That is a **snapshot** of who took the job, and it saves a join on every page load.

A fully normalized design would add `user_services`, `listing_amenities` and `order_items` tables.

### Q70. What indexes did you add, and why?

An **index** lets the database find rows without reading the whole table. The project adds:

- `listings(owner_id)`: a provider's own listings.
- `images(listing_id, position)`: a listing's photos, in order.
- `orders(customer_id)`: a customer's bookings.
- `orders(provider_id)`: the orders a provider accepted.
- `orders(status, service)`: open orders for a service.

Primary keys and the `UNIQUE (role, phone)` rule get indexes automatically, so finding a user by mobile number at login is fast.

### Q71. ★ How do you prevent SQL injection?

Every query uses **prepared statements** with `?` placeholders, for example:

```js
db.prepare('SELECT * FROM users WHERE role = ? AND phone = ?').get(role, phone)
```

User input is passed separately as values and is never pasted into the SQL text, so input like `' OR 1=1 --` is treated as plain text. Where the code builds a query in parts (the search filters), it only joins fixed pieces such as `village LIKE ?` and still passes the values separately.

### Q72. What is a transaction? Where do you use one?

A **transaction** groups several changes so that either all of them are saved or none are (**atomicity**). Adding or editing a listing saves the listing and its photos in one transaction, so a failed photo leaves nothing half-saved. Importing the old JSON files also runs in one transaction. Atomicity is the A in **ACID** (Atomicity, Consistency, Isolation, Durability), which SQLite supports.

### Q73. What do the PRAGMA settings do?

- `journal_mode = WAL` (**write-ahead logging**): changes are first written to a separate `-wal` file. Reading can continue while a write happens, and a crash in the middle of a write doesn't corrupt the database.
- `foreign_keys = ON`: enforce foreign keys, which SQLite leaves off by default.
- `busy_timeout = 5000`: if the database is briefly locked, wait up to 5 seconds instead of failing.

### Q74. Why store photos in the database and not in a folder?

Then everything (accounts, orders and photos) is in **one file** on the Railway volume. One copy backs up the whole site, and a photo can never get out of step with its listing. The cost is that the database grows with every photo. For a bigger site, photos would go to object storage such as Amazon S3 or Cloudinary, with only a link in the database.

### Q75. How are photos served quickly?

Each photo has its own address, `/api/images/<id>`, sent with `Cache-Control: public, max-age=31536000, immutable`. Because a photo ID never changes, the browser can keep the photo for a year. Listing data contains only photo links, not the photos, so search results load fast. The server also sends `X-Content-Type-Options: nosniff`, so the browser treats the file only as an image.

### Q76. How do you back up the data?

Stop the server, then copy `gaon-ghar.db` (on Railway it is on the volume, at `/data`). Stopping first matters: when the server closes the database, SQLite merges the `-wal` file into the main file.

### Q77. How did you move the data from JSON files to SQLite?

The first version saved everything in JSON files (`listings.json`, `users.json`, `orders.json`, `sessions.json`). On its first start, the new server reads those files and inserts everything into SQLite in one transaction, converting old photos too. It then writes a note in the `meta` table so it never imports twice. This is a simple **data migration**.

### Q78. Write a query that gets all open tiffin orders.

```sql
SELECT * FROM orders
WHERE status = 'new' AND provider_id IS NULL AND service = 'tiffin'
ORDER BY created_at DESC;
```

The dashboard uses this with all of the provider's services (`service IN (?, ?, ...)`), plus `OR provider_id = ?` for the orders they accepted.

### Q79. Write queries for orders per service and earnings per provider.

```sql
SELECT service, COUNT(*) AS orders FROM orders GROUP BY service;

SELECT provider_name, SUM(total) AS earned
FROM orders WHERE status = 'done'
GROUP BY provider_id, provider_name;
```

The site doesn't run these, but examiners often ask for a GROUP BY.

### Q80. How can you show the data in the database?

Open a local copy of `data/gaon-ghar.db` in **DB Browser for SQLite** (free), then use **Browse Data** to see the tables or **Execute SQL** to run queries like the ones above. The live database is on Railway's volume and can't be opened directly from your computer.

## 7. Accounts, login and security

![Sequence diagram of login: scrypt check, random token, hashed session, HttpOnly cookie](diagrams/login-sequence.png)

### Q81. ★ How does sign-up work?

1. The page sends the role, name, mobile number and password (and, for a provider, the services) to `POST /api/auth/signup`.
2. The server **validates** them: the role is customer or provider, the name is not empty, the mobile is 10 digits starting with 6 to 9, the password has 6 to 100 characters, and a provider picked at least one service.
3. It checks that the number isn't already registered **for that role**.
4. It **hashes** the password with **scrypt** and a random **salt**, and saves the user.
5. It creates a **session** and sends it back in a cookie, so the user is logged in straight away.

### Q82. ★ How does login work?

The server finds the user by role and mobile number, hashes the typed password with **the same salt**, and compares the result with the stored hash using `crypto.timingSafeEqual`. If they match, it creates a new session and sets the cookie. If not, it answers "Wrong mobile number or password", without saying which of the two was wrong.

### Q83. ★ Why hash passwords? Why not encrypt them?

**Hashing** is one-way: you can check a password against its hash, but you can't turn the hash back into the password. **Encryption** can be reversed by anyone who has the key. So even if someone stole the database, they wouldn't get the passwords, and even the site owner can't see them.

### Q84. ★ What is a salt? Why scrypt instead of MD5 or SHA-256?

A **salt** is 16 random bytes, made fresh for each user and stored with the hash. Because of it, two users with the same password get different hashes, and pre-computed tables of common password hashes (**rainbow tables**) don't work. MD5 and SHA-256 are designed to be fast, so an attacker can test billions of guesses a second. **scrypt** is deliberately **slow and memory-hungry**, which makes guessing very expensive. It is built into Node's `crypto` module. The stored value looks like `scrypt$<salt>$<hash>`.

### Q85. What is `timingSafeEqual`, and why hash a dummy value at login?

A normal comparison stops at the first different character, so how long it takes can leak how much of a secret was right (a **timing attack**). `crypto.timingSafeEqual` always takes the same time. Also, when the mobile number has no account, the server still runs scrypt on a dummy value. Otherwise "no such user" would answer faster than "wrong password", and an attacker could find out which numbers are registered (**user enumeration**).

### Q86. ★ What is a session? How does the site remember who is logged in?

After login, the server makes a random **token** (32 random bytes, written as 64 hex characters) and sends it in a cookie named `gg_session`. In the database it stores only the **SHA-256 hash** of the token, with the user ID and an expiry time 30 days ahead. On each request the browser sends the cookie; the server hashes it and looks up the session to find the user. Logging out deletes the session and clears the cookie, and expired sessions are cleaned up when new ones are created.

### Q87. Why store a hash of the token instead of the token itself?

If someone copied the database, the hashes would be useless for logging in, because the cookie must contain the original token. It's the same idea as password hashing. A fast hash (SHA-256) is fine here, because the token is long and completely random and can't be guessed, unlike a password.

### Q88. ★ What do the cookie settings mean?

`gg_session=<token>; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000; Secure`

- **HttpOnly:** JavaScript can't read the cookie, so even an XSS bug couldn't steal the login.
- **SameSite=Lax:** the browser doesn't send the cookie with requests started by other websites, except when the user clicks a normal link. This blocks most CSRF attacks.
- **Secure:** sent only over HTTPS. The server adds it when the request came over HTTPS.
- **Max-Age=2592000:** 30 days, in seconds.
- **Path=/:** sent for the whole site.

### Q89. Why a cookie, and not a JWT kept in localStorage?

Anything in `localStorage` can be read by JavaScript, so one XSS bug could leak the login. An HttpOnly cookie can't be read by scripts. Also, sessions are stored on the server, so logging out really ends the session; a JWT stays valid until it expires unless you build extra blocking. The cost is one database lookup per request, which is tiny here.

### Q90. Can one mobile number have two accounts?

One **customer** account and one **provider** account, yes, for someone who both books and provides services. Two accounts with the same role, no: the database has a **UNIQUE (role, phone)** rule, which also stops two sign-ups that arrive at the same moment.

### Q91. ★ How does role-based access control work?

Each account has a **role**, and providers also have a list of **services**. Before a protected action, the server's `requireRole(req, role, service)` checks three things: there is a valid session (otherwise **401**), it is the right role (otherwise **403**), and for adding a room, the provider offers Rooms (otherwise 403). Then each action checks **ownership**: only the owner can edit or delete a listing, and only the provider who accepted an order can mark it done.

### Q92. ★ What is CSRF, and how is it prevented?

**Cross-Site Request Forgery**: a bad website makes your browser send a request to our site, for example to place a booking, using your login cookie. Two protections:

1. **SameSite=Lax** cookies aren't sent with such requests by modern browsers.
2. The server checks the **Origin** header on every API request that changes data (anything except GET). If the request comes from another website, it answers **403 "Cross-site request blocked"**.

### Q93. How does the Origin check work behind Railway's proxy?

The browser sends `Origin: https://gaon-ghar-production.up.railway.app`, and the server compares that host with the `Host` header. On Railway it also accepts the public host in the `X-Forwarded-Host` header, which Railway's proxy sets itself, in case the proxy changes `Host` on the way.

### Q94. ★ What is XSS, and how is it prevented?

**Cross-Site Scripting**: an attacker hides a script in data, for example a listing title like `<script>...</script>`, that then runs in other users' browsers. Protections:

- React **escapes** everything shown with `{ }`, so a title always appears as text and never runs as code.
- The only `dangerouslySetInnerHTML` in the code draws the fixed food and cleaning icons written in the code itself, never user input.
- **SVG** uploads are rejected, because SVG files can contain scripts; only JPEG, PNG, WebP and GIF are accepted.
- Photos are sent with `X-Content-Type-Options: nosniff`.
- The login cookie is HttpOnly, so even a script that did run couldn't read it.

### Q95. ★ What is rate limiting? What limits are there?

Rate limiting caps how many times someone can try something in a period of time, which stops password guessing and spam.

| Action | Limit per IP address |
|---|---|
| Wrong passwords | 10 per 15 minutes (correct logins don't count) |
| Sign-ups | 10 per hour |
| Bookings | 20 per 10 minutes |

Over a limit, the server answers **429 Too Many Requests**. The counts are kept in memory (a JavaScript `Map` of recent request times for each IP address), so they reset when the server restarts.

### Q96. Why do only wrong passwords count toward the login limit?

Many people can share one IP address, for example on the same Wi-Fi or mobile network. If every login counted, a few normal users could block each other. Counting only failures still stops someone from guessing passwords.

### Q97. How does the server know a visitor's real IP address on Railway?

Every visitor reaches Railway's **edge proxy** first, which forwards the request, so the connection the server sees always comes from the proxy. Without a fix, every visitor would look like one IP address, and 10 wrong passwords from anyone would block logins for everyone. Railway's proxy puts the visitor's real address in the **`X-Real-IP`** header and replaces any fake copy a visitor sends. The server trusts that header only when it detects it is running on Railway, because anywhere else a visitor could fake it.

### Q98. How is input validated?

On the server, for every request, whatever the page already checked:

- **Mobile numbers** for accounts and bookings: digits only, last 10 kept, must match `^[6-9]\d{9}$`.
- **Text:** trimmed and cut to a maximum length (name 80, title 120, address 300 and description 2,000 characters).
- **Fixed choices:** role, service, listing type and order status must be one of the allowed values.
- **Numbers:** an order total must be a whole number from 0 to 10,00,000.
- **Photos:** at most 8, and only real JPEG, PNG, WebP or GIF data.
- **Lists:** an order has at most 30 lines.

### Q99. How is customer privacy protected?

- Before a provider accepts, the dashboard shows the address and details but **hides the customer's phone number**. Only the provider who accepts gets it.
- The customer sees the provider's name and number only after acceptance.
- Internal IDs (`customerId`, `providerId`, a listing's `ownerId`) are removed before data is sent to the browser.
- Customers see only their own orders. Providers see only open orders for their services and the orders they accepted.
- Passwords are hashed, and sessions are stored as hashes.

### Q100. Is HTTPS used?

Yes. Railway's edge holds the certificate and handles **TLS**, so the browser always talks HTTPS. From the edge to the container, traffic travels over Railway's private network. The login cookie gets the `Secure` flag because the proxy reports that the original request was HTTPS (`X-Forwarded-Proto: https`).

### Q101. ★ Can a user change the price before booking?

Honest answer: in theory, yes. The total is calculated in the browser, and the server only checks that it is a sensible number, so someone using developer tools could send a lower total. In practice the provider confirms every booking by phone before starting. The proper fix is to send only the chosen plan IDs and let the **server calculate the price** from its own price list (Q143).

### Q102. Can anyone sign up as a provider? Is the mobile number verified?

Right now, yes, anyone can sign up as a provider, and numbers aren't verified with an OTP. A provider sees the address of new orders for their services, and the phone number only after accepting. Before a wide public launch, the plan is to add **provider approval** by an admin and **OTP verification** by SMS (Q143).

## 8. Orders and the first-to-accept rule

![State diagram of an order: new, accepted, done and cancelled](diagrams/order-states.png)

![Sequence diagram: a customer books, two providers try to accept, the database lets only one win](diagrams/order-sequence.png)

### Q103. ★ Explain the order flow.

1. A logged-in **customer** chooses a plan on Tiffin, Home Services or Laundry and sends it with `POST /api/orders`. The order is saved with status **new** and gets an ID like `GGL-3F81C2`.
2. Every **provider** who offers that service sees it on their dashboard, which refreshes every 15 seconds, and hears an alert if alerts are on. The customer's phone stays hidden.
3. The **first** provider to press **Accept** gets the order. Its status becomes **accepted**, and it disappears from the other providers' lists.
4. Now the provider sees the customer's phone, and the customer sees the provider's name and phone in My Orders. They agree on timings by phone.
5. The provider marks it **done**, or **cancelled** if needed.

### Q104. ★ What are the order statuses, and who can change them?

| From | To | Who | Rule |
|---|---|---|---|
| (none) | new | customer | Books a service |
| new | cancelled | customer | Only while no provider has accepted |
| new | accepted | provider | Must offer that service; the first provider wins |
| accepted | done | the provider who accepted | |
| accepted | cancelled | the provider who accepted | Should tell the customer |

### Q105. ★ What is the race condition here?

Two providers press Accept on the same order at almost the same moment. If the server first **read** the order ("still new?") and then **wrote** "accepted", both requests could read "new" before either one wrote, and both providers would think they got the job.

### Q106. ★ How do you make sure only one provider gets the order?

The check and the change happen in **one SQL statement**:

```sql
UPDATE orders
SET status = 'accepted', provider_id = ?, provider_name = ?, provider_phone = ?, accepted_at = ?, updated_at = ?
WHERE id = ? AND status = 'new' AND provider_id IS NULL AND service IN (...)
```

The database runs one write at a time, and the `WHERE` part only matches while the order is still open. The first UPDATE changes 1 row and wins. The second finds no matching row and changes 0 rows, so that provider gets **409 "Another provider accepted this order first."** This was tested by sending two accepts at the same moment: one got 200 and the other 409.

### Q107. Why does it help that `node:sqlite` is synchronous?

The UPDATE finishes completely before Node runs any other JavaScript, so inside one server nothing can happen in between. Even with several servers sharing the file, SQLite's own **locking** allows only one write at a time, so the single-statement rule still holds.

### Q108. Why is the customer's phone hidden until a provider accepts?

So the number is shared only with the one provider who will do the job, not with every provider who sees the order. It protects the customer from unwanted calls.

### Q109. Why can't the customer cancel after acceptance?

Once a provider accepts, they may already be planning the work, so a cancellation should be agreed by phone. The server enforces this: the cancel UPDATE only matches while the order is still new and unaccepted; otherwise it answers 409 "Please call them to cancel."

### Q110. What is stored in an order?

The service, status and customer ID; the customer's name, phone and address; the total; and `lines`, short text lines describing what was chosen, such as "Tiffin: Lunch + dinner. Food: Less spice". The three services have different options, and readable lines let one `orders` table hold all three. After acceptance, the order also stores the provider's ID, name and phone, and the time.

### Q111. How is the address filled in next time?

When a customer books, the server saves the address on their account. The booking forms read the account (`GET /api/auth/me`) and fill in the name, phone and last address if those fields are empty.

### Q112. What if an order ID is repeated?

An order ID has 6 random hex characters (3 random bytes), which gives about 1.68 crore (16.7 million) codes per service. The `id` is the **primary key**, so the database refuses a duplicate instead of mixing two orders; the customer would see an error and could book again. A much bigger site would use longer IDs to remove even that small chance.

## 9. Alerts and real-time updates

### Q113. ★ How do providers get alerts for new orders?

The dashboard asks the server for orders every **15 seconds** using `setInterval`. The `useOrderAlerts` hook remembers which open orders it has already seen (with `useRef`). When a new one appears, it:

- plays a double beep made with the **Web Audio API** (no sound file),
- shows a pop-up with the browser's **Notification API**,
- puts the count in the tab title, such as "(2) New orders".

Orders that were already waiting when the page opened don't trigger an alert.

### Q114. Why is there a "Turn on alerts" button?

Browsers don't let a website play sound or ask for notification permission until the user clicks something (a **user gesture**). The button starts the audio, asks for notification permission and saves the choice in `localStorage`. After a page reload, sound starts working again at the next click anywhere on the page. Notifications also require **HTTPS** (or localhost).

### Q115. ★ Why polling and not WebSockets?

**Polling** (asking every 15 seconds) is simple, works on the free hosting plan, and a 15-second delay is fine for a tiffin or laundry booking. **WebSockets** keep a connection open so the server can push an order instantly, but they need more code, and the connections drop whenever the free plan puts the server to sleep. For instant alerts, the next step would be **Server-Sent Events** or WebSockets.

### Q116. Do alerts work when the site is closed?

No. They work only while the dashboard is open, in any tab. Alerts with the browser closed need **Web Push** (a service worker plus a push service), or SMS or WhatsApp messages sent by the server. That is future work.

### Q117. What are polling, long polling, Server-Sent Events, WebSockets and Web Push?

- **Polling:** the browser asks every few seconds. Simple, but with some delay and many empty answers.
- **Long polling:** the browser asks, and the server holds the answer until there is news.
- **Server-Sent Events (SSE):** one open connection that carries updates from the server to the browser.
- **WebSockets:** one open connection where both sides can send at any time.
- **Web Push:** the browser's push service delivers messages even when the site is closed.

## 10. Hosting and deployment

### Q118. ★ Where is it hosted, and how?

On **Railway**, a cloud hosting platform connected to the GitHub repo. When `main` changes, Railway builds the app from the **Dockerfile** at the root of the repo, runs it in a **container**, and serves it with HTTPS at `gaon-ghar-production.up.railway.app`. The database lives on a Railway **volume** mounted at `/data`.

### Q119. ★ What are Docker, an image and a container?

**Docker** packages an app with everything it needs to run, here Node.js and the built files. A **Dockerfile** is the recipe. Building it produces an **image**, a ready-to-run package, and a **container** is a running copy of that image. It runs the same way on any machine, which avoids "it works on my computer" problems.

### Q120. ★ Explain your Dockerfile.

It has **two stages** (a **multi-stage build**):

1. **Build stage** (`node:24-slim`): copy `package.json`, run `npm install`, copy the app, then run `npm run build` to make `dist/`.
2. **Run stage** (a fresh `node:24-slim`): copy only `server.cjs`, `auth.cjs`, `db.cjs` and `dist/` from the first stage, and start with `node server.cjs`.

The final image has no build tools and no `node_modules`, because the server uses only Node's built-in modules. That makes it smaller and leaves less that could have security problems. `package.json` is copied before the rest of the code so Docker can reuse its cached `npm install` step when only the code changes.

### Q121. What is `.dockerignore`?

Like `.gitignore`, but for Docker builds. It leaves out `.git`, `node_modules`, `dist`, `.env` and the local `data/` folder, so builds are faster and the live site doesn't start with local test data.

### Q122. ★ Why is a volume needed?

A container's own files are thrown away at every redeploy. If the database were inside the container, every update would delete all accounts and orders. A **volume** is storage that survives deploys; Railway mounts it at `/data` and tells the app its location through `RAILWAY_VOLUME_MOUNT_PATH`. On Railway, the server **refuses to start without a volume**, so data can't be lost by accident.

### Q123. ★ How do updates go live (CI/CD)?

Changes are made on a branch, reviewed in a **pull request** on GitHub and **merged** into `main`. Railway notices the new commit on `main`, builds a new image and replaces the running container a few minutes later. That is **continuous deployment**. There is no automatic test step before deploying yet; adding one with GitHub Actions would complete the CI part.

### Q124. Why not host it on GitHub Pages?

GitHub Pages serves only fixed files (HTML, CSS, JavaScript). It can't run the Node.js server or keep a database, so login, bookings and listings wouldn't work.

### Q125. What does the free plan limit?

The service **sleeps** after a few minutes without visitors, and the next visit takes longer while it starts again. The free volume is small (0.5 GB), and room photos fill it fastest. There is also a small monthly usage allowance.

### Q126. What is a reverse proxy? What does Railway's edge do?

A **reverse proxy** is a server that receives visitors' requests and forwards them to the app. Railway's edge proxy handles HTTPS certificates, sends traffic to the right container, and adds headers such as `X-Real-IP` (the visitor's address) and `X-Forwarded-Proto` (the original protocol).

### Q127. Which port does the app run on?

Whatever Railway puts in the `PORT` environment variable; Railway sends traffic to that port. Locally the server uses 3000, and the Vite dev server uses 5173.

### Q128. How do you run it on your own computer?

Install **Node.js 22.13 or newer** and Git, then run:

```
git clone https://github.com/madhukarshukla999-cmyk/Gaon-ghar.git
cd "Gaon-ghar/Gaon Ghar/gaon-ghar-Home"
npm install
npm run dev
```

Open http://localhost:5173. On Windows PowerShell, type `npm.cmd` instead of `npm` if scripts are blocked. The database is created automatically at `data/gaon-ghar.db`.

## 11. Git and GitHub

### Q129. What is Git? What is GitHub?

**Git** is a **version control system**: it records every change to the code as a **commit**, so you can see the history and go back to any version. **GitHub** is a website that stores Git repositories online and adds pull requests, reviews and links to hosting services like Railway.

### Q130. What are a commit, a branch, a pull request and a merge?

- **Commit:** a saved set of changes with a message.
- **Branch:** a separate line of work, so a feature can be built without touching `main`.
- **Pull request (PR):** a request to merge a branch, where the changes can be reviewed first.
- **Merge:** adds the branch's commits into `main`.

### Q131. How did you use them in this project?

Every feature was built on its own branch and merged with a pull request:

| PR | Change |
|---|---|
| #1 | Combine the Tiffin and Laundry apps with the main app |
| #2 | Save bookings on the server |
| #3 | Customer and service provider accounts |
| #4 | SQLite database, new-order alerts, WhatsApp links removed |
| #5 | Home Services page and a shared header on the service pages |
| #6 | Remove the outdated "No login" text |
| #7 | Railway deployment |
| #8 | Presentation |

### Q132. What is in `.gitignore`, and why?

`node_modules/` (can be downloaded again), `dist/` (rebuilt from the source), `.env` (secrets), and the database files `data/gaon-ghar.db*` and old JSON data files. The database contains **private data** (phone numbers, addresses and password hashes), which must never be on GitHub.

## 12. Testing and bugs fixed

### Q133. ★ How did you test the project?

- **Manual testing** in the browser on a computer and on a phone-sized screen, with a customer account and a provider account in two browser windows.
- **API testing** with `curl`, a command-line tool for sending HTTP requests (Postman does the same in a window). The cases in Q134 were all run against the server.
- **Code checks** with ESLint, which finds mistakes such as undefined names, plus a check that every import points to a real file.

There are no automated unit tests yet; adding them with **Vitest** or **Jest** is on the improvements list (Q143).

### Q134. ★ Show some test cases.

| # | Test | Input | Expected | Result |
|---|---|---|---|---|
| 1 | Sign up as a customer | Valid name, mobile and password | 201, logged in | Pass |
| 2 | Same number, same role | An already registered customer number | 409 "already exists" | Pass |
| 3 | Same number as provider | That customer number, role provider | Account created | Pass |
| 4 | Short password | `123` | 400 "at least 6 characters" | Pass |
| 5 | Provider with no services | Empty services list | 400 | Pass |
| 6 | Wrong password 11 times | Wrong password | 401 ten times, then 429 | Pass |
| 7 | Book without logging in | No cookie | 401 | Pass |
| 8 | Provider tries to book | Provider's cookie | 403 | Pass |
| 9 | Invalid mobile in a booking | `123` | 400 | Pass |
| 10 | Two providers accept at once | Two accepts at the same moment | One 200, one 409 | Pass |
| 11 | Customer cancels an accepted order | Cancel | 409 "call them to cancel" | Pass |
| 12 | Provider accepts a cancelled order | Accept | 409 "customer cancelled" | Pass |
| 13 | Provider without Rooms adds a listing | POST listing | 403 | Pass |
| 14 | Delete someone else's listing | DELETE | 403 | Pass |
| 15 | Request from another website | `Origin: https://evil.example` | 403 | Pass |
| 16 | Upload an SVG photo | SVG data URL | Photo not saved | Pass |
| 17 | Bad URL | `GET /%E0` | 400, server keeps running | Pass |
| 18 | Restart the server | (none) | Still logged in | Pass |
| 19 | Start on Railway without a volume | No volume attached | Refuses to start, with a message | Pass |

### Q135. What kinds of testing are there, and which did you do?

- **Unit testing:** one function on its own. Not automated yet.
- **Integration testing:** parts working together, such as the API with the database. The curl tests above.
- **System testing:** the whole site end to end, such as booking with one account and accepting with another.
- **Acceptance testing:** checking that it does what users need.
- **Black-box testing** checks inputs and outputs without looking at the code (most tests above). **White-box testing** uses knowledge of the code, like the race test aimed at the UPDATE rule.

### Q136. ★ What bugs did you find and fix?

- **One request could crash the server:** a URL with broken encoding such as `/%E0`, or a malformed `Host` header, threw an error that stopped the whole server. Fixed by handling both cases, plus a catch-all that answers 500 to any unexpected error.
- **The login limit would block everyone on Railway:** behind the proxy every visitor had the same IP address. Fixed by using `X-Real-IP`.
- **Styles breaking each other:** the three original apps used the same CSS class names. Fixed by keeping the service pages as separate pages.
- **Sign-up blocked during development:** Vite's proxy changed the `Host` header, so the cross-site check rejected requests. Fixed with `changeOrigin: false`.
- **The login limit counted correct logins:** people sharing Wi-Fi could block each other. Fixed by counting only wrong passwords.
- **Out-of-date text:** the Laundry page still said "No login" after login became required. Removed.

### Q137. ★ What challenges did you face?

- Merging three separate apps into one site without their styles clashing.
- Designing order assignment so that two providers can never both get the same order.
- Keeping data safe across deploys (a volume, and refusing to start without one).
- Making security work behind Railway's proxy: the real IP address, the HTTPS cookie and the Origin check.
- Moving from JSON files to SQLite without losing existing data.

## 13. Performance, scaling and limitations

### Q138. How many users can it handle?

For this kind of site, where people mostly browse rooms and place a few bookings, one small server with SQLite can serve many hundreds of active users. The limits are that writes happen one at a time, there is only one server, and the free plan has little memory and sleeps when idle. It hasn't been load-tested; a tool such as **k6** or **Apache JMeter** would measure it.

### Q139. ★ How would you scale it to a whole state?

1. Move from SQLite to **PostgreSQL**, which many servers can share.
2. Keep photos in **object storage** (S3 or Cloudinary) behind a **CDN**, and **compress** them on upload.
3. Run several copies of the server behind a **load balancer**, and move the rate-limit counts from memory to **Redis** so that all copies share them. Sessions are already in the database, so any copy can check a login.
4. Add **pagination** to listings, and search by distance with maps.
5. Replace polling with **WebSockets** or **Web Push**.

### Q140. What have you already done for performance?

- Photos load separately and are cached for a long time, instead of being sent inside the listing data.
- Indexes cover the common queries.
- Common prepared statements are created once and reused.
- Vite's production build is minified and split into shared files.
- The server has no framework or packages to load.

### Q141. Is there pagination?

No. `/api/listings` returns every matching listing, newest first, which is fine for a small number of rooms. With hundreds of rooms it should return one page at a time, for example `LIMIT 20 OFFSET 40`.

### Q142. ★ What are the limitations?

- No OTP verification or "forgot password".
- Anyone can sign up as a provider; there's no admin approval.
- Prices are calculated in the browser (Q101).
- No online payment.
- Providers can delete a listing but can't edit it from the site; the server supports editing, but there's no Edit page yet.
- The search box only searches the village name (Q46).
- The contact phone on a listing is only length-checked, not checked as a mobile number.
- Alerts work only while the dashboard is open, with up to a 15-second delay.
- No pagination, maps or distance search.
- Photos aren't compressed, and the free volume is small.
- English only.
- Rate-limit counts reset when the server restarts.
- No automated tests yet.

### Q143. ★ What is the future scope?

- **OTP login and "forgot password"** by SMS.
- **Provider approval** by an admin, and an admin panel.
- **Prices calculated on the server** from the chosen plan IDs.
- **UPI payment** with a QR code or payment link.
- **Ratings and reviews** after a job is done.
- A **Hindi and English** switch.
- An **Edit listing** page and **photo compression**.
- **Instant alerts** with Web Push, or SMS and WhatsApp messages.
- **Maps** and search by distance.
- **Automated tests** that run on GitHub before each deploy.

## 14. Software engineering: SDLC, requirements and UML

### Q144. ★ Which SDLC model did you follow?

An **iterative and incremental** model, similar to **Agile**: the site was built in small working steps (one pull request each), and each step was tested and used before the next one was planned. Requirements changed along the way, for example adding accounts and Home Services, and this model handles that well. A waterfall model, with all requirements fixed at the start, wouldn't have fitted.

### Q145. What did the feasibility study show?

- **Technical:** standard, well-documented tools (React, Node.js, SQLite) that run on a free server.
- **Economic:** no licence costs and a free hosting plan. The only likely future costs are a bigger hosting plan and SMS messages.
- **Operational:** simple pages that work on a basic smartphone; customers and providers need only a mobile number.
- **Schedule:** built in small steps, with a working site after each one.

### Q146. ★ What are the functional requirements?

- Visitors can search rooms by village, room type, rent or sale and maximum price, and view a room's details.
- Users can sign up and log in as a customer or a provider with a mobile number and password.
- Providers who offer Rooms can add listings with up to 8 photos, and delete their own listings.
- Customers can book Tiffin, Home Services and Laundry, see their bookings, and cancel bookings that are still waiting.
- Providers see new orders for their services, accept them (first one wins), and mark them done or cancelled.
- Providers can turn on sound and pop-up alerts, and change the services they offer.

### Q147. What are the non-functional requirements?

- **Security:** hashed passwords, safe sessions, access checks, input validation and rate limits.
- **Usability:** simple pages that work well on phones.
- **Performance:** pages and searches load quickly; photos are cached.
- **Reliability:** one bad request can't stop the server; data survives restarts and deploys.
- **Maintainability:** separate files for the server, accounts and database; small components.
- **Portability:** runs anywhere Node.js 22.13+ or Docker runs.

### Q148. What are the hardware and software requirements?

| For | Minimum |
|---|---|
| Users | Any phone or computer with a modern browser and an internet connection |
| Server | Node.js 22.13+ (or Docker), about 512 MB of RAM, disk space for the database |
| Developer | Windows, macOS or Linux; Node.js 22.13+; Git; a code editor such as VS Code |

![Use case diagram with Visitor, Customer and Service provider](diagrams/use-case.png)

### Q149. ★ Explain the use case diagram.

There are three **actors**. A **Visitor** can search and browse rooms, view a room and call the owner, and sign up or log in. A **Customer** can do everything a visitor can (the arrow labelled "is a" is a **generalization**), and can also book Tiffin, Home Services and Laundry and track or cancel bookings. A **Service provider** logs in, lists rooms with photos, views or deletes their listings, sees new orders with alerts, accepts orders, marks them done or cancelled, and changes the services they offer. The box around the use cases is the **system boundary**.

![DFD level 0, the context diagram](diagrams/dfd-level-0.png)

![DFD level 1 with five processes and four data stores](diagrams/dfd-level-1.png)

### Q150. ★ Explain the data flow diagrams (DFD).

**Level 0** (the **context diagram**) shows the whole system as one process, with two **external entities**: the customer or visitor, and the service provider. The arrows are **data flows**: what each one sends in (login details, searches, bookings, listings, accept actions) and gets back (rooms, order status, contact details, new orders).

**Level 1** splits the system into five **processes**: 1.0 Manage accounts, 2.0 Manage listings, 3.0 Search and view rooms, 4.0 Place and track orders, and 5.0 Process orders. It also shows four **data stores**: D1 Users, D2 Sessions, D3 Listings and photos, and D4 Orders. Each process reads from or writes to the stores it needs; for example, 5.0 reads and updates D4 when a provider accepts.

### Q151. What is the difference between a DFD and a flowchart?

A **DFD** shows how **data** moves between people, processes and data stores; it doesn't show order or decisions. A **flowchart** shows the **steps and decisions** of a process, in order.

### Q152. What is the difference between the front end and the back end?

The **front end** runs in the user's browser: the pages, buttons and forms (React here). The **back end** runs on the server: it stores data, checks logins and applies the rules (Node.js and SQLite here).

## 15. Web basics examiners like to check

### Q153. What is HTTP? What is the difference between HTTP and HTTPS?

**HTTP** is the protocol browsers and servers use to send requests and responses. **HTTPS** is HTTP encrypted with **TLS**, so nobody in between can read or change the data, and the site's certificate proves it is genuine.

### Q154. What is the difference between GET and POST?

**GET** asks for data; its parameters go in the URL, and it shouldn't change anything. **POST** sends data in the request body to create something or do an action, such as signing up or booking.

### Q155. What is JSON?

**JavaScript Object Notation**, a text format for data, for example `{"name": "Sita", "total": 4400}`. The API sends and receives JSON.

### Q156. What is an API?

An **Application Programming Interface**: a set of rules for how one program asks another for data or actions. Here, the React pages use the server's REST API at `/api/...`.

### Q157. What is the difference between cookies, localStorage and sessionStorage?

- **Cookie:** small data sent to the server with every request; it can be made HttpOnly. Used for the login.
- **localStorage:** stays in the browser until removed, and only JavaScript can read it. Used for form drafts and settings.
- **sessionStorage:** like localStorage, but cleared when the tab is closed. Not used in this project.

### Q158. What is the DOM?

The **Document Object Model**: the browser's tree of objects for the page's HTML elements. JavaScript (here, React) changes the DOM to update what the user sees.

### Q159. What is a Promise?

An object for a result that will be ready later, such as a `fetch` response. It starts as pending and then becomes fulfilled or rejected. `await` waits for it.

### Q160. What is the difference between synchronous and asynchronous code?

Synchronous code waits for each step to finish before starting the next. Asynchronous code starts a slow task, such as a network request, and carries on, handling the result when it is ready. Node uses asynchronous input and output to serve many users at once.

### Q161. What is a MIME type?

A label that tells the browser what kind of file it is receiving, such as `text/html`, `application/json` or `image/jpeg`. The server sends it in the `Content-Type` header.

### Q162. What is the difference between a path parameter and a query string?

In `/room/abc123`, `abc123` is a **path parameter**, read with `useParams` in React and with a regular expression on the server. In `/browse?village=Gonda`, `village=Gonda` is a **query string**, used for optional filters.

### Q163. What is a hash function? Name some.

A function that turns any input into a fixed-size value that can't be reversed, and that changes completely if the input changes slightly. Examples: SHA-256 (used here for session tokens), scrypt, bcrypt and Argon2 (made for passwords), and MD5 (old and no longer safe).

### Q164. What is a UUID?

A **Universally Unique Identifier**: a 128-bit value written like `fa0bcc04-9597-4d5a-9e2b-be7f02cf28d4`. The random kind used here makes duplicates so unlikely that IDs can be created anywhere without checking a counter.

### Q165. What is Base64?

A way to write binary data, such as a photo, using only text characters, so it can travel inside JSON. It makes the data about a third bigger. The site uses it only to upload photos; the server stores the original bytes.

### Q166. What is a CDN?

A **Content Delivery Network**: servers in many places that keep copies of files close to users. The site loads its fonts from the Google Fonts CDN; everything else comes from Railway.

## 16. Where things are in the code

Paths start from `Gaon Ghar/gaon-ghar-Home/` unless they say repo root.

| If the examiner asks about | Open |
|---|---|
| API routes, static files, cross-site check, rate limits in use | `server.cjs` |
| Password hashing, sessions, cookie, rate-limit code | `auth.cjs` |
| Tables, indexes, SQL queries, accept rule, JSON import | `db.cjs` |
| Build settings, four entry pages, dev proxy | `vite.config.js` |
| Deployment | `Dockerfile`, `.dockerignore` (repo root) |
| Main app routes | `src/App.jsx`, `src/main.jsx` |
| Who is logged in | `src/AuthContext.jsx`, `src/session.js` |
| Page guard by role | `src/components/RequireRole.jsx` |
| Top menu | `src/components/Header.jsx`; service pages: `src/components/ServiceHeader.jsx` |
| Login and sign-up page | `src/pages/Auth.jsx` |
| Find a Room, Room page | `src/pages/Browse.jsx`, `src/pages/Room.jsx` |
| List a Room, My Listings | `src/pages/ListRoom.jsx`, `src/pages/MyListings.jsx` |
| My Orders | `src/pages/MyOrders.jsx`, `src/components/OrderCard.jsx` |
| Provider dashboard | `src/pages/ProviderDashboard.jsx` |
| New-order alerts | `src/useOrderAlerts.js` |
| Sending a booking | `src/orders.js` |
| Tiffin page | `src/pages/tiffin/Othuaa.jsx`, shared parts in `src/pages/tiffin/shared.jsx` |
| Home Services page | `src/pages/home-services/HomeServices.jsx` |
| Laundry page | `src/pages/laundry/LaundryPage.jsx`, `components/`, `data.js`, `booking.js` |

## 17. Demo checklist

- **Wake the site up** a few minutes early: open https://gaon-ghar-production.up.railway.app. On the free plan, the first visit after a quiet period is slow.
- **Make two accounts beforehand** on the live site: one customer and one provider with all four services. Write down the numbers and passwords, and use made-up numbers, not real people's.
- **Use two browser windows:** a normal window for the provider and a private (incognito) window for the customer.
- On the provider's dashboard, press **Turn on alerts** and allow notifications.
- **Demo order:** Find a Room, then a room page, then (provider) List a Room with photos, then (customer) book Laundry, then (provider) hear the alert and press Accept, then (customer) My Orders shows the provider's name and phone, then (provider) Mark done.
- **Show the phone view:** use your phone, or the browser's mobile view (F12, then the phone icon).
- **Have the code open** at `server.cjs` (routes), `auth.cjs` (`hashPassword`) and `db.cjs` (`CREATE TABLE` and `acceptOrder`).
- **To show the database,** open a local copy of `data/gaon-ghar.db` in DB Browser for SQLite (Q80).
- **Don't claim features the site doesn't have,** such as editing a listing (Q142).
