"""Chapters 5 to 11 of the Gaon Ghar progress report."""

from content import DIAG, SHOT, LIVE, REPO


# ---------------------------------------------------------------- 5
def chapter_5_methodology(d):
    d.h1("5 Implementation Methodology")
    d.p(
        "The project followed an **iterative and incremental** model. Instead of building everything at once, the team "
        "added one working feature at a time. Each step was developed on its own Git branch, tested, reviewed and merged "
        "into the main branch through a **pull request** (PR) on GitHub. After every step the website still ran, so "
        "problems were found early and each change was small enough to understand."
    )
    d.table(
        ["Step", "Work done", "Result"],
        [
            ["Base", "Rooms website in React and Vite: home, search, room page, list a room", "Working rooms site"],
            ["PR #1", "Separate Tiffin and Laundry apps merged into the Home project", "One project, one build"],
            ["PR #2", "Orders saved on the server through an orders API; admin orders page", "Bookings no longer only on the phone"],
            ["PR #3", "Customer and provider accounts, login, first-to-accept orders", "Roles and secure sessions"],
            ["PR #4", "JSON files replaced by SQLite; dashboard sound and notification alerts", "Reliable database, faster providers"],
            ["PR #5", "Home Services page (cooking, cleaning); shared header on service pages", "Fourth service"],
            ["PR #6", "Removed out-of-date \u201cno login\u201d text", "Consistent pages"],
            ["PR #7", "Docker, Railway volume, crash fixes, real client IP behind proxy", "Live public website"],
        ],
        widths=[0.6, 3, 1.6],
        caption="Development steps (one pull request each)",
    )
    d.figure("img:" + DIAG + "timeline.png", "Project timeline (approximate weeks)", 3.0)

    d.h2("5.1 Phases of Development")
    d.numbered(
        [
            "**Requirement analysis.** The team talked to likely users (students renting rooms in Gonda, a tiffin "
            "provider, room owners) and wrote the functional and non-functional requirements in Section 3.3.",
            "**Design.** Pages were sketched first, then the data model (ER diagram), the API routes and the order "
            "rules (state diagram). Data flow diagrams were drawn to check that every piece of data has a source and an owner.",
            "**Implementation.** Front end in React with React Router; back end in Node.js with its built-in http, "
            "crypto and sqlite modules; plain CSS with variables, Flexbox and Grid.",
            "**Testing.** API tests with curl, system tests in the browser with two accounts at once, tests on phone "
            "and desktop sizes, and a check of the production build.",
            "**Deployment.** A two-stage Dockerfile builds the site and runs the server; Railway runs it with a volume "
            "at /data for the database.",
        ]
    )

    d.h2("5.2 Data Flow Diagrams")
    d.p(
        "The level-0 DFD (context diagram) shows the whole system as one process with its external entities. The "
        "customer or visitor sends searches, sign-up details and bookings, and receives rooms and order status. The "
        "service provider sends listings and order decisions, and receives new orders."
    )
    d.figure("img:" + DIAG + "dfd-level-0.png", "DFD level 0 (context diagram)", 3.4)
    d.p(
        "The level-1 DFD splits the system into five processes: manage accounts, manage listings, search and view rooms, "
        "place and track orders, and process orders. Four data stores hold users, sessions, listings with photos, and "
        "orders."
    )
    d.figure("img:" + DIAG + "dfd-level-1.png", "DFD level 1", 5.6)

    d.h2("5.3 Use Case Diagram")
    d.p(
        "The use case diagram shows what each actor can do. A customer can do everything a visitor can, and also book "
        "and manage orders. A service provider lists rooms and handles orders for the services they offer."
    )
    d.figure("img:" + DIAG + "use-case.png", "Use case diagram", 5.0)

    d.h2("5.4 ER Diagram and Database Design")
    d.p(
        "The database has six tables. All relationships are one-to-many: one user has many sessions, a provider owns "
        "many listings, a listing has up to 8 images, a customer places many orders, and a provider accepts many orders."
    )
    d.figure("img:" + DIAG + "er-diagram.png", "ER diagram", 5.2)
    d.table(
        ["Table", "Holds", "Main columns and keys"],
        [
            ["users", "Customer and provider accounts", "id (PK), role, name, phone, services (JSON), password_hash; UNIQUE (role, phone)"],
            ["sessions", "Logged-in devices", "token_hash (PK), user_id (FK users, ON DELETE CASCADE), expires_at"],
            ["listings", "Rooms and homes", "id (PK), owner_id, title, listing_type, room_type, price, village, district, amenities"],
            ["images", "Room photos", "id (PK), listing_id (FK listings, ON DELETE CASCADE), position, mime, data (BLOB)"],
            ["orders", "Bookings", "id (PK, e.g. OTH-3EB4CF), service, status, customer_id, provider_id, total, lines (JSON)"],
            ["meta", "Settings", "key (PK), value; records the one-time import of old JSON files"],
        ],
        widths=[0.8, 1.3, 3.4],
        caption="Database tables",
    )
    d.p(
        "Users, listings and images use random UUIDs as keys, so records cannot be found by guessing 1, 2, 3. Order IDs "
        "are short codes that can be read out on the phone: a prefix for the service (OTH tiffin, GGH home services, GGL "
        "laundry) and 6 random characters. Indexes on listings(owner_id), images(listing_id, position), "
        "orders(customer_id), orders(provider_id) and orders(status, service) keep the common queries fast. The "
        "database runs with write-ahead logging (WAL), foreign keys switched on and a 5-second busy timeout."
    )
    d.code(
        """CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('customer', 'provider')),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  services TEXT NOT NULL DEFAULT '[]',
  address TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (role, phone)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);"""
    )
    d.caption("Figure", "Part of the database schema in db.cjs")

    d.h2("5.5 Flowchart of a Booking")
    d.p("The flowchart follows one booking from the customer choosing a plan to the provider marking it done.")
    d.figure("img:" + DIAG + "flowchart.png", "Booking flowchart", 6.6)

    d.h2("5.6 Order States and the First-to-Accept Rule")
    d.p(
        "Every order starts as *new*. The customer may cancel it while it is new. A provider who offers that service may "
        "accept it, which makes it *accepted*. The provider who accepted it can then mark it *done* or *cancelled*."
    )
    d.figure("img:" + DIAG + "order-states.png", "State diagram of an order", 2.6)
    d.table(
        ["From", "To", "Who", "Rule"],
        [
            ["(none)", "new", "Customer", "Books a service while logged in"],
            ["new", "cancelled", "Customer", "Only while no provider has accepted"],
            ["new", "accepted", "Provider", "Must offer that service; the first provider wins"],
            ["accepted", "done", "Provider who accepted", "After the job is finished"],
            ["accepted", "cancelled", "Provider who accepted", "If the job cannot be done"],
        ],
        widths=[0.8, 0.8, 1.4, 2.6],
        caption="Allowed changes of order status",
    )
    d.p(
        "Two providers may press Accept at almost the same moment. The rule is enforced in one SQL statement, so the "
        "database itself decides. The UPDATE changes the row only if the order is still new and has no provider. "
        "SQLite runs one write at a time, so the first statement changes one row and the second changes none; the "
        "server answers the second provider with *409 Another provider accepted first*."
    )
    d.code(
        """function acceptOrder(id, provider) {
  const marks = provider.services.map(() => '?').join(',') || "''";
  const now = new Date().toISOString();
  const { changes } = db.prepare(`UPDATE orders
      SET status = 'accepted', provider_id = ?, provider_name = ?, provider_phone = ?,
          accepted_at = ?, updated_at = ?
      WHERE id = ? AND status = 'new' AND provider_id IS NULL AND service IN (${marks})`)
    .run(provider.id, provider.name, provider.phone, now, now, id, ...provider.services);
  return changes === 1;
}"""
    )
    d.caption("Figure", "The first-to-accept rule in db.cjs")
    d.figure("img:" + DIAG + "order-sequence.png", "Sequence diagram: booking and first to accept", 6.8)

    d.h2("5.7 API Design")
    d.p(
        "The server offers 17 routes under /api. Requests and responses are JSON. Every request carries the session "
        "cookie, so the API is stateless: each request contains everything the server needs."
    )
    d.table(
        ["Method", "Path", "Who", "What it does"],
        [
            ["POST", "/api/auth/signup", "Anyone", "Create an account and log in"],
            ["POST", "/api/auth/login", "Anyone", "Log in"],
            ["POST", "/api/auth/logout", "Logged in", "Log out"],
            ["GET", "/api/auth/me", "Anyone", "Who is logged in (or null)"],
            ["PATCH", "/api/auth/me", "Provider", "Change the services offered"],
            ["GET", "/api/listings", "Anyone", "Search rooms; ?mine=1 for own listings"],
            ["POST", "/api/listings", "Provider with Rooms", "Add a room"],
            ["GET", "/api/listings/:id", "Anyone", "One room"],
            ["PUT", "/api/listings/:id", "Owner", "Edit a room"],
            ["DELETE", "/api/listings/:id", "Owner", "Delete a room and its photos"],
            ["GET", "/api/images/:id", "Anyone", "One photo"],
            ["POST", "/api/orders", "Customer", "Book a service"],
            ["GET", "/api/orders/mine", "Customer", "My bookings"],
            ["POST", "/api/orders/:id/cancel", "Customer", "Cancel while still new"],
            ["GET", "/api/provider/orders", "Provider", "Open orders for my services and orders I accepted"],
            ["POST", "/api/provider/orders/:id/accept", "Provider", "Take an order (first one wins)"],
            ["PATCH", "/api/provider/orders/:id", "Provider who accepted", "Mark done or cancelled"],
        ],
        widths=[0.9, 2.1, 1.3, 2.1],
        caption="REST API routes",
    )
    d.table(
        ["Code", "Meaning", "Example"],
        [
            ["200", "OK", "Login worked; list of orders"],
            ["201", "Created", "New account, listing or booking"],
            ["400", "Bad request", "Invalid mobile number; broken JSON"],
            ["401", "Not logged in or wrong password", "Booking without logging in"],
            ["403", "Not allowed", "Customer opening provider orders; cross-site request"],
            ["404", "Not found", "Unknown order or listing"],
            ["409", "Conflict", "Number already registered; another provider accepted first"],
            ["413", "Too large", "Photos over 25 MB in total"],
            ["429", "Too many requests", "Too many wrong passwords"],
            ["500", "Server error", "Unexpected error; the server keeps running"],
        ],
        widths=[0.5, 1.6, 2.8],
        caption="HTTP status codes used by the server",
    )

    d.h2("5.8 Authentication and Security")
    d.p(
        "On sign-up the password is hashed with **scrypt**, a deliberately slow and memory-hungry function, using a "
        "fresh 16-byte random salt. The stored value has the form scrypt$salt$hash, so even the site owner cannot see "
        "passwords. At login the typed password is hashed with the same salt and compared with *crypto.timingSafeEqual*, "
        "which takes the same time whether or not the values match."
    )
    d.code(
        """function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) return reject(err);
      resolve(`scrypt$${salt.toString('hex')}$${key.toString('hex')}`);
    });
  });
}"""
    )
    d.caption("Figure", "Password hashing in auth.cjs")
    d.p(
        "After a successful login the server creates a random 32-byte token and sends it in the cookie *gg_session* with "
        "the flags HttpOnly, SameSite=Lax, Secure (over HTTPS) and a lifetime of 30 days. The database stores only the "
        "SHA-256 hash of the token, so a copied database cannot be used to log in."
    )
    d.figure("img:" + DIAG + "login-sequence.png", "Sequence diagram of login", 5.6)
    d.table(
        ["Threat", "Protection in Gaon Ghar"],
        [
            ["Password theft from the database", "Salted scrypt hashes; session tokens stored as SHA-256 hashes"],
            ["Password guessing", "10 wrong passwords per 15 minutes per IP address, then 429"],
            ["Spam sign-ups and bookings", "10 sign-ups per hour and 20 bookings per 10 minutes per IP address"],
            ["SQL injection", "Every query uses prepared statements with ? placeholders"],
            ["Cross-site scripting (XSS)", "React escapes output; SVG uploads rejected; HttpOnly cookie; nosniff header"],
            ["Cross-site request forgery (CSRF)", "SameSite=Lax cookie and an Origin check on every request that changes data"],
            ["Access to others\u2019 data", "Role, service and ownership checked on the server for every action"],
            ["Path traversal", "Static files are served only from inside the dist folder"],
            ["Huge requests", "Body size limits: 25 MB listings, 50 KB bookings, 10 KB login"],
            ["Privacy of customers", "Phone hidden until a provider accepts; internal IDs removed from responses"],
        ],
        widths=[1.5, 3],
        caption="Security threats and protections",
    )
    d.p(
        "On Railway every request arrives through Railway\u2019s edge proxy, so without care every visitor would appear to "
        "have the same IP address and one person\u2019s wrong passwords would block everybody. The server therefore reads "
        "the visitor\u2019s address from the *X-Real-IP* header, which the proxy sets, and trusts that header only when it "
        "detects that it is running on Railway."
    )

    d.h2("5.9 Deployment")
    d.p(
        "The Dockerfile has two stages. The first stage, based on *node:24-slim*, installs the npm packages and runs "
        "*npm run build*, which produces the minified pages in dist/. The second stage copies only server.cjs, auth.cjs, "
        "db.cjs and dist/ into a fresh node:24-slim image. Because the server uses only Node\u2019s built-in modules, the "
        "final image needs no npm packages. Railway builds this image from GitHub on every push to main, provides HTTPS, "
        "and mounts a volume at /data where the SQLite file is kept. On shutdown the server stops taking requests, "
        "closes the database and exits."
    )
    d.table(
        ["Variable", "Set by", "Use"],
        [
            ["PORT", "Railway", "Port to listen on (3000 locally)"],
            ["RAILWAY_VOLUME_MOUNT_PATH", "Railway", "Folder of the volume; the database goes there"],
            ["DB_FILE", "Team (optional)", "Custom path for the database file"],
            ["TRUST_PROXY_HEADERS", "Team (optional)", "Trust X-Real-IP; on by default only on Railway"],
        ],
        widths=[2, 1.1, 2.4],
        caption="Environment variables",
    )

    d.h2("5.10 Testing")
    d.p("The following kinds of testing were carried out.")
    d.table(
        ["Type", "What was done"],
        [
            ["Integration (API) testing", "19 test cases sent to the running server with curl (Table 18)"],
            ["System testing", "Full journeys in the browser: sign up, list a room, book, accept with a second account, mark done"],
            ["Concurrency testing", "Two providers accepting the same order at the same moment"],
            ["Security testing", "Cross-site requests, SVG uploads, other users\u2019 listings, rate limits"],
            ["Compatibility testing", "Chrome and Firefox; phone (360 px) and desktop widths"],
            ["Deployment testing", "Restart and redeploy on Railway with the volume; start without a volume"],
            ["Static checks", "ESLint and a check that every import points to a real file; production build"],
        ],
        widths=[1.4, 3],
        caption="Types of testing carried out",
    )
    d.table(
        ["#", "Test", "Input", "Expected", "Result"],
        [
            ["1", "Sign up as a customer", "Valid name, mobile, password", "201, logged in", "Pass"],
            ["2", "Same number, same role", "Registered customer number", "409 already exists", "Pass"],
            ["3", "Same number as provider", "That number, role provider", "Account created", "Pass"],
            ["4", "Short password", "123", "400 at least 6 characters", "Pass"],
            ["5", "Provider with no services", "Empty services list", "400", "Pass"],
            ["6", "Wrong password 11 times", "Wrong password", "401 ten times, then 429", "Pass"],
            ["7", "Book without logging in", "No cookie", "401", "Pass"],
            ["8", "Provider tries to book", "Provider\u2019s cookie", "403", "Pass"],
            ["9", "Invalid mobile in booking", "123", "400", "Pass"],
            ["10", "Two providers accept at once", "Two accepts together", "One 200, one 409", "Pass"],
            ["11", "Customer cancels accepted order", "Cancel", "409 call them to cancel", "Pass"],
            ["12", "Provider accepts cancelled order", "Accept", "409 customer cancelled", "Pass"],
            ["13", "Provider without Rooms adds listing", "POST listing", "403", "Pass"],
            ["14", "Delete someone else\u2019s listing", "DELETE", "403", "Pass"],
            ["15", "Request from another website", "Origin: https://evil.example", "403", "Pass"],
            ["16", "Upload an SVG photo", "SVG data URL", "Photo not saved", "Pass"],
            ["17", "Bad URL", "GET /%E0", "400, server keeps running", "Pass"],
            ["18", "Restart the server", "(none)", "Still logged in", "Pass"],
            ["19", "Start on Railway without a volume", "No volume attached", "Refuses to start with a message", "Pass"],
        ],
        widths=[0.35, 1.9, 1.7, 1.8, 0.75],
        caption="API test cases",
    )
    d.h3("System test scenarios")
    d.table(
        ["Scenario", "Steps", "Result"],
        [
            ["Room listing", "Provider with Rooms signs up, lists a room with 3 photos, room appears in search", "Pass"],
            ["Room search", "Search by village and maximum price; open the room; call link shows owner\u2019s number", "Pass"],
            ["Tiffin booking", "Customer picks 2-meal plan, Sunday meals and FIRSTMONTH; total matches the price list", "Pass"],
            ["Alert", "Provider dashboard open with alerts on; customer books; sound and notification within 15 s", "Pass"],
            ["Accept and contact", "Provider accepts; customer\u2019s My Orders shows provider name and phone", "Pass"],
            ["Mobile layout", "All pages at 360 px width: no sideways scrolling, menu wraps", "Pass"],
        ],
        widths=[1.1, 3.4, 0.7],
        caption="System test scenarios",
    )
    d.figure("img:" + SHOT + "e-order-accepted.png", "An accepted order showing the provider\u2019s contact (sample data)", 2.2)

    d.h2("5.11 Defect Log")
    d.p("Defects found during testing and deployment, with their cause and fix. All are closed.")
    d.table(
        ["ID", "Defect", "Severity", "Cause", "Fix", "Status"],
        [
            ["D1", "A URL such as /%E0 stopped the whole server", "Critical", "decodeURIComponent threw an uncaught error",
             "Catch bad encoding, answer 400; catch-all answers 500", "Closed"],
            ["D2", "A malformed Host header stopped the server", "Critical", "URL parsing of the Host header threw",
             "Validate the host before parsing", "Closed"],
            ["D3", "On Railway, 10 wrong passwords by anyone blocked all logins", "High", "All requests came from the proxy\u2019s IP",
             "Use X-Real-IP when running on Railway", "Closed"],
            ["D4", "Correct logins counted towards the login limit", "Medium", "Every attempt was counted",
             "Count only wrong passwords", "Closed"],
            ["D5", "Merged service pages broke each other\u2019s styles", "Medium", "Same CSS class names in the three apps",
             "Separate entry pages, each with its own CSS", "Closed"],
            ["D6", "Sign-up blocked in development (403)", "Medium", "Vite proxy changed the Host header",
             "changeOrigin: false in vite.config.js", "Closed"],
            ["D7", "Laundry page still said \u201cNo login\u201d", "Low", "Text not updated after login became required",
             "Text removed (PR #6)", "Closed"],
            ["D8", "Data lost after redeploy on Railway", "High", "Database file inside the container",
             "Database on a volume; refuse to start on Railway without one", "Closed"],
        ],
        widths=[0.4, 1.5, 0.85, 1.4, 1.5, 0.75],
        caption="Defect log",
    )


# ---------------------------------------------------------------- 6
def chapter_6_technologies(d):
    d.h1("6 Technologies to be used")
    d.h2("6.1 Software Platform")
    d.h3("a) Front-end")
    d.table(
        ["Technology", "Version", "Use in the project"],
        [
            ["React", "18.3", "Builds the pages from components; hooks for state and effects"],
            ["React Router", "6.26", "Page navigation in the main app without reloading"],
            ["JavaScript (ES2022) and JSX", "\u2014", "Language of the pages"],
            ["HTML5", "\u2014", "Four entry pages: main, tiffin, home-services, laundry"],
            ["CSS3", "\u2014", "Plain CSS with variables, Flexbox, Grid and media queries"],
            ["Web Audio and Notifications APIs", "\u2014", "Sound and pop-up alerts on the provider dashboard"],
            ["Fetch API", "\u2014", "Calls to the REST API with JSON"],
        ],
        widths=[1.6, 0.7, 2.6],
        caption="Front-end technologies",
    )
    d.p(
        "React builds each page from small reusable components such as Header, ListingCard, OrderCard and RequireRole. "
        "The hooks useState, useEffect, useContext, useMemo, useCallback and useRef are used, together with custom hooks "
        "such as useAuth and useOrderAlerts. The logged-in user is shared through the Context API (AuthContext)."
    )
    d.h3("b) Back-end")
    d.table(
        ["Technology", "Version", "Use in the project"],
        [
            ["Node.js", "22.13 or newer (24 in Docker)", "Runs the server"],
            ["node:http", "built in", "Web server and routing of the 17 API routes"],
            ["node:crypto", "built in", "scrypt hashing, SHA-256, random tokens and UUIDs"],
            ["SQLite via node:sqlite", "built in (SQLite 3)", "Database in one file, with SQL, keys and transactions"],
            ["Docker", "node:24-slim base", "Container image for deployment"],
            ["Railway", "cloud service", "Hosting, HTTPS and persistent volume"],
        ],
        widths=[1.5, 1.4, 2.2],
        caption="Back-end technologies",
    )
    d.p(
        "The server uses no npm packages at all. This keeps it small and means there are no third-party packages on "
        "the server to update or audit. The trade-off is that routing, body reading and size limits were written by "
        "hand in server.cjs, which is about 500 lines long."
    )
    d.table(
        ["File", "Lines", "Purpose"],
        [
            ["server.cjs", "498", "Web server, API routes, static files, security checks"],
            ["db.cjs", "408", "SQLite tables, queries, one-time import of old JSON files"],
            ["auth.cjs", "158", "Passwords, sessions, validation, rate limits"],
            ["src/pages/ (main app)", "\u2248 950", "Home, Browse, Room, ListRoom, MyListings, Auth, MyOrders, Dashboard"],
            ["src/pages/tiffin, home-services, laundry", "\u2248 1,700", "Service pages, price logic, booking forms"],
            ["src/styles and other CSS", "\u2248 1,000", "Styles"],
        ],
        widths=[2, 0.8, 2.6],
        caption="Main source files and their size",
    )
    d.h2("6.2 Hardware Platform")
    d.table(
        ["Item", "Development", "Server (production)", "User"],
        [
            ["Processor", "Intel Core i3 or better", "Shared vCPU on Railway", "Any smartphone or PC"],
            ["RAM", "4 GB or more", "512 MB or less used", "1 GB or more"],
            ["Storage", "1 GB free", "Railway volume (database)", "\u2014"],
            ["Network", "Internet for npm and GitHub", "Railway network, HTTPS", "2G/3G/4G or Wi-Fi"],
            ["Operating system", "Windows 10/11 or Linux", "Debian (node:24-slim)", "Android, iOS, Windows"],
        ],
        widths=[1, 1.4, 1.4, 1.3],
        caption="Hardware requirements",
    )
    d.h2("6.3 Tools")
    d.table(
        ["Tool", "Vendor", "Version", "Use"],
        [
            ["Visual Studio Code", "Microsoft", "1.9x", "Code editor"],
            ["Node.js and npm", "OpenJS Foundation", "22.13+ / 10.x", "Run the server, install packages"],
            ["Vite", "Vite team (VoidZero)", "5.4", "Development server and production build"],
            ["@vitejs/plugin-react", "Vite team", "4.3", "JSX and fast refresh"],
            ["concurrently", "open source", "9.0", "Run server and Vite together"],
            ["Git", "Software Freedom Conservancy", "2.4x", "Version control"],
            ["GitHub", "GitHub (Microsoft)", "web", "Code hosting, pull requests"],
            ["Docker", "Docker Inc.", "Engine 2x", "Container build"],
            ["Railway", "Railway Corp.", "web", "Hosting"],
            ["curl", "Daniel Stenberg and contributors", "8.x", "API testing"],
            ["ESLint", "OpenJS Foundation", "9.x", "Code checks"],
            ["DB Browser for SQLite", "sqlitebrowser.org", "3.12", "Viewing the database"],
            ["Google Chrome DevTools", "Google", "current", "Debugging, mobile view"],
        ],
        widths=[1.6, 1.7, 1, 1.6],
        caption="Tools used: name, vendor and version",
    )
    d.p("[[Check the versions in the Tools table against the computers you used.]]")


# ---------------------------------------------------------------- 7
def chapter_7_advantages(d):
    d.h1("7 Advantages")
    d.bullets(
        [
            "**No broker and no commission.** Seekers call owners directly, and customers pay providers directly.",
            "**Rooms and daily services in one place.** A tenant finds a room and books meals, cleaning and laundry on the same site with one account.",
            "**Fair assignment of orders.** Every provider of a service sees a new order, and the first to accept gets it. The database enforces this, so two providers can never get the same order.",
            "**Fast response.** Providers get a sound and a notification within about 15 seconds of a booking.",
            "**Privacy.** A customer\u2019s phone number is shared only with the provider who accepts the order.",
            "**Secure accounts.** Salted scrypt hashes, HttpOnly session cookies, CSRF and XSS protection, and rate limits.",
            "**Works on cheap phones.** No app to install; pages are light and adapt to small screens.",
            "**Clear prices.** Every plan shows its price, and the total updates as the customer chooses.",
            "**Low running cost.** One server, one database file and no paid services; it runs on a free hosting plan.",
            "**Easy to maintain.** A small codebase with no back-end packages; every change is a reviewed pull request.",
            "**Simple backup.** All data, including photos, is in one SQLite file.",
        ]
    )
    d.figure("img:" + SHOT + "m-home.jpg", "Home page on a mobile phone (sample data)", 4.2)


# ---------------------------------------------------------------- 8
def chapter_8_future(d):
    d.h1("8 Future Scope")
    d.table(
        ["Improvement", "Why", "How"],
        [
            ["Online payment", "Customers can pay in advance; providers get assured payment", "UPI through a payment gateway such as Razorpay"],
            ["OTP verification", "Confirm that mobile numbers are real", "SMS OTP at sign-up and for forgot password"],
            ["Provider approval", "Stop fake providers", "Admin panel to approve providers and listings"],
            ["Server-side prices", "Stop a changed total being sent", "Send plan IDs only; server calculates from its own price list"],
            ["Edit listing screen", "Owners can change rent or photos", "Form for the existing PUT /api/listings/:id route"],
            ["Ratings and reviews", "Help customers choose", "Rating after an order is marked done"],
            ["Maps and distance", "Find rooms near a college or office", "Store coordinates; map view; sort by distance"],
            ["Hindi interface", "Many users prefer Hindi", "Translation files and a language switch"],
            ["Push alerts", "Alerts when the site is closed", "Web Push with a service worker, or an Android app"],
            ["Search by district", "Search box covers only the village", "Use the existing district filter in the form"],
            ["Automated tests", "Catch regressions", "Vitest or Jest unit tests; tests on every pull request"],
            ["Scaling", "More users and towns", "PostgreSQL and object storage (S3) for photos"],
        ],
        widths=[1.2, 1.8, 2.2],
        caption="Planned improvements",
    )
    d.p(
        "The first three items (payment, OTP and provider approval) are needed before a wide public launch. The others "
        "can be added step by step in the same way as the existing features, one pull request at a time."
    )


# ---------------------------------------------------------------- 9
def chapter_9_team(d):
    d.h1("9 Team Details")
    d.table(
        ["Project Name & ID", "Course Name", "Student ID", "Student Name", "Role", "Signature"],
        [
            ["Gaon Ghar / [[Project ID]]", "B.Tech (CSE)", "2312140100057", "Saurabh Shukla", "Developer", ""],
            ["", "", "2312140100030", "Madhukar Shukla", "Developer", ""],
            ["", "", "2312140100001", "Abhijeet Singh", "Designer", ""],
            ["", "", "2312140100025", "Dhananjay Chaudhary", "Tester", ""],
        ],
        widths=[1.3, 1, 1.2, 1.3, 0.9, 1],
        caption="Team details",
    )
    d.h2("9.1 Contribution of Members")
    d.table(
        ["Member", "Work done"],
        [
            ["Saurabh Shukla", "[[ ]]"],
            ["Madhukar Shukla", "[[ ]]"],
            ["Abhijeet Singh", "[[ ]]"],
            ["Dhananjay Chaudhary", "[[ ]]"],
        ],
        widths=[1, 3],
        caption="Individual contributions",
    )


# ---------------------------------------------------------------- 10
def chapter_10_conclusion(d):
    d.h1("10 Conclusion")
    d.p(
        "The team has built and deployed Gaon Ghar, a working web platform that brings room rentals and everyday home "
        "services to villages and small towns. Owners list rooms free with photos, seekers search and call owners "
        "directly, and tenants book Tiffin, Home Services and Laundry from one account. Service providers receive new "
        "orders with alerts, and the first to accept gets the job, a rule that the database enforces in a single "
        "UPDATE statement."
    )
    d.p(
        "The system uses React and Vite in the browser, a Node.js server with no npm packages, and an SQLite database, "
        "and runs in a Docker container on Railway. Security was part of the design from the start: salted scrypt "
        "password hashes, hashed session tokens in HttpOnly cookies, CSRF and XSS protection, input validation, "
        "prepared statements and rate limits. All 19 API test cases and the system test scenarios pass, and the eight "
        "defects found during testing and deployment have been fixed."
    )
    d.p(
        "The project taught the team full-stack development, database design, web security and cloud deployment, and "
        "the value of building in small, tested steps. The main remaining work is online payment, OTP verification and "
        "provider approval, which are needed before a wide public launch."
    )
    d.p(f"The website is live at **{LIVE}** and the source code is at **{REPO}**.")


# ---------------------------------------------------------------- 11
def chapter_11_references(d):
    d.h1("11 References")
    d.numbered(
        [
            "React documentation. Meta Open Source. https://react.dev/",
            "React Router documentation, version 6. https://reactrouter.com/6.28.0",
            "Vite documentation: Getting Started and Building for Production. https://vite.dev/guide/",
            "Node.js documentation: HTTP module. https://nodejs.org/api/http.html",
            "Node.js documentation: SQLite (node:sqlite). https://nodejs.org/api/sqlite.html",
            "Node.js documentation: Crypto (scrypt, randomBytes, timingSafeEqual). https://nodejs.org/api/crypto.html",
            "SQLite documentation: Write-Ahead Logging and Foreign Key Support. https://www.sqlite.org/docs.html",
            "Percival, C., & Josefsson, S. (2016). The scrypt Password-Based Key Derivation Function. RFC 7914, IETF.",
            "OWASP Foundation. Password Storage Cheat Sheet. https://cheatsheetseries.owasp.org/",
            "OWASP Foundation. Cross-Site Request Forgery Prevention Cheat Sheet. https://cheatsheetseries.owasp.org/",
            "OWASP Foundation. OWASP Top 10: 2021. https://owasp.org/Top10/",
            "MDN Web Docs. Using HTTP cookies (HttpOnly, SameSite, Secure). https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies",
            "MDN Web Docs. Web Audio API and Notifications API. https://developer.mozilla.org/en-US/docs/Web/API",
            "Fielding, R. T. (2000). Architectural Styles and the Design of Network-based Software Architectures (REST). "
            "Doctoral dissertation, University of California, Irvine.",
            "Fielding, R., Nottingham, M., & Reschke, J. (2022). HTTP Semantics. RFC 9110, IETF.",
            "Docker documentation: Multi-stage builds. https://docs.docker.com/build/building/multi-stage/",
            "Railway documentation: Volumes and Public Networking. https://docs.railway.com/",
            "Pressman, R. S., & Maxim, B. R. (2020). Software Engineering: A Practitioner\u2019s Approach (9th ed.). McGraw-Hill.",
            "Silberschatz, A., Korth, H. F., & Sudarshan, S. (2019). Database System Concepts (7th ed.). McGraw-Hill.",
            "Git documentation and GitHub Docs: About pull requests. https://docs.github.com/",
        ]
    )
