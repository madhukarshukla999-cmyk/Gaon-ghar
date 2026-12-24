"""Text of the Gaon Ghar project progress report, written into the department template.

Yellow [[...]] marks information only the team can supply.
"""

import os

TITLE = "Gaon Ghar: A Web Platform for Rural Room Rentals and Home Services"
SHORT_TITLE = "Gaon Ghar: Rural Rooms and Home Services"
LIVE = "https://gaon-ghar-production.up.railway.app"
REPO = "https://github.com/madhukarshukla999-cmyk/Gaon-ghar"

ASSETS = os.environ.get("GG_ASSETS", "/projects/sandbox/.rep/assets")
DIAG = ASSETS + "/diagrams/"
SHOT = ASSETS + "/shots/"


def build(d):
    d.cover(
        TITLE,
        "Dr. Arpit Jain",
        [
            "Saurabh Shukla (2312140100057)",
            "Madhukar Shukla (2312140100030)",
            "Abhijeet Singh (2312140100001)",
            "Dhananjay Chaudhary (2312140100025)",
        ],
        "December 2026",
        [
            "Department of Computer Science & Engineering",
            "Maa Pateshwari Devi, Rajkiya Engineering College, Gonda",
            "Dr. A.P.J. Abdul Kalam Technical University",
        ],
    )
    d.toc()
    import content2
    chapter_1_title(d)
    chapter_2_domain(d)
    chapter_3_problem(d)
    chapter_4_description(d)
    content2.chapter_5_methodology(d)
    content2.chapter_6_technologies(d)
    content2.chapter_7_advantages(d)
    content2.chapter_8_future(d)
    content2.chapter_9_team(d)
    content2.chapter_10_conclusion(d)
    content2.chapter_11_references(d)


# ---------------------------------------------------------------- 1
def chapter_1_title(d):
    d.h1("1 Project Title")
    d.p(f"**{TITLE}**")
    d.p(
        "*Gaon ghar* is Hindi for \u201cvillage home\u201d. The name states the aim of the "
        "project: homes, and the services a home needs, for people in villages and small towns. **Web platform** means "
        "that the product is a website that works in any browser on a phone or a computer, with no app to install. "
        "**Rural room rentals** is the first part of the work: owners list rooms and houses for rent or sale, and "
        "people looking for a room search the listings and call the owner directly. **Home services** is the second "
        "part: a tenant can book daily meals (Tiffin), a cook or room cleaning (Home Services) and Laundry from the same "
        "site, and local service providers receive and accept those bookings."
    )
    d.h2("1.1 Purpose of this Report")
    d.p(
        "This report records the progress of the mini project from the first idea to the deployed website. It "
        "describes what the system does, how it was designed and built, how it was tested, which defects were found "
        "and fixed, and what remains to be done. The sections follow the department template so that each part can be "
        "checked against the synopsis."
    )
    d.p(
        "All screenshots in this report were taken from the running website with **sample data** (made-up names, "
        "phone numbers, rooms and orders) entered for demonstration. They do not show real users."
    )
    d.h2("1.2 Status at a Glance")
    d.table(
        ["Item", "Status"],
        [
            ["Website", f"Complete and live at {LIVE}"],
            ["Source code", f"On GitHub: {REPO}"],
            ["Modules", "Rooms, Tiffin, Home Services, Laundry, Accounts, Orders: all working"],
            ["Back end", "Node.js server with 17 REST API routes and an SQLite database"],
            ["Accounts", "Customer and service-provider accounts with secure login"],
            ["Order handling", "First provider to accept gets the order; dashboard alerts every 15 seconds"],
            ["Testing", "19 API test cases and manual system testing on phone and desktop: all passing"],
            ["Defects", "8 defects found during testing and deployment: all fixed"],
            ["Deployment", "Docker image on Railway with a persistent volume for the database"],
            ["Not yet done", "Online payment, OTP verification, provider approval, listing edit screen"],
        ],
        widths=[1, 2.6],
        caption="Project status at the time of this report",
    )
    d.h2("1.3 Progress Against Objectives")
    d.p("The synopsis set out the objectives below. The table shows how far each one has been met.")
    d.table(
        ["Objective", "Result", "Status"],
        [
            ["Let owners list rooms with photos for free", "List a Room form, up to 8 photos, no fee", "Done"],
            ["Let seekers search rooms without a broker", "Search by village, type, rent/sale and price; owner\u2019s phone shown", "Done"],
            ["Offer meals, cleaning and laundry on the same site", "Tiffin, Home Services and Laundry pages with booking", "Done"],
            ["Separate customers from service providers", "Two roles; providers choose their services", "Done"],
            ["Assign each order to one provider fairly", "First-to-accept rule enforced in the database", "Done"],
            ["Tell providers about new orders quickly", "Dashboard refreshes every 15 s with sound and notification", "Done"],
            ["Keep passwords and personal data safe", "scrypt hashing, HttpOnly cookies, phone hidden until accepted", "Done"],
            ["Work on low-cost phones", "Responsive pages, small bundle, no app install", "Done"],
            ["Run online at no cost", "Railway free plan, Docker, persistent volume", "Done"],
            ["Online payment", "Not started; payment is made directly to the provider", "Future scope"],
        ],
        widths=[1.6, 2, 0.7],
        caption="Progress against the objectives in the synopsis",
    )


# ---------------------------------------------------------------- 2
def chapter_2_domain(d):
    d.h1("2 Domain")
    d.p(
        "The project belongs to **Web Application Development**, in particular **full-stack web development**: the "
        "team built both the part that runs in the browser (front end) and the part that runs on the server (back end), "
        "with a database behind it. The application domain is **e-commerce for local services** in a **rural** "
        "setting, often called a two-sided marketplace, because it connects two groups of users: customers and providers."
    )
    d.table(
        ["Domain", "Role in Gaon Ghar"],
        [
            ["Front-end development", "React pages for searching rooms, booking services and managing orders"],
            ["Back-end development", "Node.js server that checks logins and rules and offers a REST API in JSON"],
            ["Database systems", "SQLite tables for users, sessions, listings, photos and orders, with keys and indexes"],
            ["Web security", "Password hashing, sessions, CSRF and XSS protection, rate limiting, input validation"],
            ["Cloud deployment", "Docker container on Railway with HTTPS and a persistent volume"],
            ["Local services e-commerce", "Bookings for meals, cooking, cleaning and laundry, assigned to local providers"],
        ],
        widths=[1, 2.4],
        caption="Domains covered by the project",
    )
    d.h2("2.1 Full-Stack Web Development")
    d.p(
        "A web application is split into a **client**, which runs in the user\u2019s browser, and a **server**, which runs "
        "on a computer on the internet. The client draws the pages and reacts to clicks. The server stores the data, "
        "decides who may do what, and answers requests from many clients at once. A full-stack project covers both. In "
        "Gaon Ghar the client is written in React and the server in Node.js, so the whole system uses one language, "
        "JavaScript."
    )
    d.h2("2.2 Two-Sided Marketplaces for Local Services")
    d.p(
        "Platforms such as Urban Company (home services), Swiggy (food) and NoBroker (rentals) connect customers with "
        "providers. Each covers one need and mostly serves large cities. In villages and small towns the same needs exist: "
        "a student or worker moving to a town needs a room, then meals, cleaning and laundry. Gaon Ghar combines these "
        "needs on one simple site. It takes no commission and keeps contact direct between the two sides."
    )
    d.h2("2.3 Web Security")
    d.p(
        "Any site with accounts must protect passwords, sessions and personal details. The project applies standard "
        "practices from the OWASP guidance: passwords are hashed with a slow, salted function; login tokens are random "
        "and kept in cookies that scripts cannot read; every request that changes data is checked for its origin; all "
        "input is validated on the server; and database queries use prepared statements."
    )
    d.h2("2.4 Cloud Deployment")
    d.p(
        "The finished site is packed into a **Docker** container image and run on **Railway**, a cloud hosting service. "
        "Railway provides the public address and HTTPS certificate, and a **volume** (a persistent disk) keeps the "
        "database file safe when the container is restarted or redeployed."
    )


# ---------------------------------------------------------------- 3
def chapter_3_problem(d):
    d.h1("3 Problem Statement")
    d.p(
        "In villages and small towns of Uttar Pradesh, such as those around Gonda, people find rooms mostly by word of "
        "mouth or through local brokers. Brokers often charge a fee of up to one month\u2019s rent, and information about "
        "free rooms is scattered. Owners with a spare room have no simple, free way to advertise it to people outside "
        "their circle."
    )
    d.p(
        "After moving in, a tenant, usually a student, a teacher or a worker from another district, still has to find "
        "a tiffin service, someone to cook or clean, and a laundry. Small providers of these services, often women "
        "running a kitchen from home or a local dhobi, depend on word of mouth too, and have no tool to receive and "
        "track bookings. Large city platforms do not serve these places, and their apps are heavy for low-cost phones."
    )
    d.p("**Problem statement:** *Design and build a simple, free web platform for rural areas where owners can list "
        "rooms, seekers can find them and contact the owner directly, and tenants can book meals, home services and "
        "laundry that are assigned fairly to local service providers, with accounts and data kept secure.*")
    d.h2("3.1 Existing System and its Limitations")
    d.table(
        ["Existing way", "Limitations"],
        [
            ["Word of mouth, notice boards", "Slow, reaches few people, no photos, no search"],
            ["Local brokers", "Fee of up to one month\u2019s rent; owner and tenant cannot always talk directly"],
            ["City rental portals (NoBroker, MagicBricks)", "Few village listings; paid plans for owners; complex forms"],
            ["Service apps (Urban Company, Swiggy)", "Not available in most villages; one service per app; commission"],
            ["WhatsApp groups", "Messages get lost; no order status; phone numbers shared with everyone"],
        ],
        widths=[1.3, 2.4],
        caption="Existing ways of finding rooms and services, and their limitations",
    )
    d.h2("3.2 Proposed Solution")
    d.p(
        "Gaon Ghar is a single website with four services. Rooms are listed free with photos and the owner\u2019s phone "
        "number. Tiffin, Home Services and Laundry have clear price lists and a booking form. A booking goes to every "
        "provider of that service; the first to accept it gets the job and the customer\u2019s phone number, and the "
        "customer sees who accepted. Customers track bookings on a My Orders page and providers manage them on a "
        "Dashboard that alerts them when new orders arrive."
    )
    d.h2("3.3 Requirements")
    d.h3("Functional requirements")
    d.table(
        ["ID", "Requirement"],
        [
            ["FR1", "A visitor can search rooms by village, room type, rent or sale and maximum price."],
            ["FR2", "A visitor can open a room\u2019s page with photos, details and the owner\u2019s phone number."],
            ["FR3", "A user can sign up and log in as a customer or as a service provider."],
            ["FR4", "A provider chooses one or more services: Rooms, Tiffin, Home Services, Laundry."],
            ["FR5", "A provider offering Rooms can add a listing with up to 8 photos, and delete own listings."],
            ["FR6", "A logged-in customer can book Tiffin, Home Services or Laundry and see the price before booking."],
            ["FR7", "Each new order is shown to all providers of that service; the first to accept gets it."],
            ["FR8", "The customer can cancel an order while no provider has accepted it."],
            ["FR9", "The provider who accepted can mark the order done or cancelled."],
            ["FR10", "The dashboard alerts the provider with a sound and a notification when a new order arrives."],
        ],
        widths=[0.4, 4],
        caption="Functional requirements",
    )
    d.h3("Non-functional requirements")
    d.table(
        ["ID", "Requirement", "How it is met"],
        [
            ["NFR1", "Security", "Hashed passwords, HttpOnly cookies, CSRF and XSS protection, rate limits"],
            ["NFR2", "Privacy", "Customer phone hidden from providers until one accepts the order"],
            ["NFR3", "Usability", "Simple forms, large buttons, clear prices, works without training"],
            ["NFR4", "Responsiveness", "Layouts adapt to phones from 360 px wide up to desktops"],
            ["NFR5", "Reliability", "One bad request cannot stop the server; data kept on a persistent volume"],
            ["NFR6", "Low cost", "No paid services; runs on a free hosting plan"],
            ["NFR7", "Maintainability", "Small codebase, no back-end packages, code in GitHub with pull requests"],
        ],
        widths=[0.5, 1, 3],
        caption="Non-functional requirements",
    )


# ---------------------------------------------------------------- 4
def chapter_4_description(d):
    d.h1("4 Project Description")
    d.p(
        "Gaon Ghar is a full-stack web application. The browser loads React pages, which talk to a Node.js server "
        "through a REST API that sends and receives JSON. The server stores everything in an SQLite database file. In "
        "production, the same server also sends the website files, so the pages and the API share one address. Railway "
        "runs the server in a Docker container and provides HTTPS."
    )
    d.figure("img:" + DIAG + "architecture.png", "System architecture of Gaon Ghar", 5.6)
    d.p(
        "There are three kinds of user. A **visitor** who is not logged in can search and view rooms. A **customer** "
        "has one account for every service and can book, track and cancel orders. A **service provider** chooses the "
        "services they offer; with Rooms they can list rooms, and with Tiffin, Home Services or Laundry they receive "
        "orders on their Dashboard."
    )
    d.figure("img:" + SHOT + "d-home.jpg", "Home page of the live website (sample data)", 3.6)
    d.h2("4.1 Scope")
    d.h3("In scope")
    d.bullets(
        [
            "Room and house listings for rent or sale, with up to 8 photos, amenities and the owner\u2019s contact.",
            "Room search by village, listing type, room type and maximum price.",
            "Booking of three services: Tiffin (monthly meal plans, Sunday meals, special plates), Home Services "
            "(cook at home, room cleaning, deep clean) and Laundry (weight plans or pay per piece).",
            "Customer and service-provider accounts, with roles and per-provider service lists.",
            "First-to-accept assignment of orders, order status tracking and cancellation rules.",
            "Provider dashboard with automatic refresh, sound and browser notification alerts.",
            "Responsive pages for phones and computers, and deployment on a public HTTPS address.",
        ]
    )
    d.h3("Out of scope for this version")
    d.bullets(
        [
            "Online payment. Customers pay the provider directly.",
            "OTP verification of mobile numbers and \u201cforgot password\u201d.",
            "Admin approval of providers, ratings and reviews.",
            "Maps and distance search, Hindi interface and push alerts while the site is closed.",
        ]
    )
    d.h3("Users and their permissions")
    d.table(
        ["Action", "Visitor", "Customer", "Provider"],
        [
            ["Search and view rooms, call owner", "Yes", "Yes", "Yes"],
            ["Book Tiffin, Home Services, Laundry", "No (asked to log in)", "Yes", "No"],
            ["See and cancel own orders", "No", "Yes", "No"],
            ["List and delete own rooms", "No", "No", "With Rooms service"],
            ["See open orders and accept them", "No", "No", "For own services"],
            ["Mark accepted orders done or cancelled", "No", "No", "Only orders they accepted"],
        ],
        widths=[2, 1, 0.8, 1.2],
        caption="Permissions of each type of user",
    )
    d.h2("4.2 Modules")
    d.p("The system has six modules. Each module has its own pages in the browser and its own API routes on the server.")
    d.table(
        ["Module", "What it does", "Pages"],
        [
            ["Rooms", "List, search, view and delete room listings", "/browse, /room/:id, /list-room, /my-listings"],
            ["Tiffin (Othuaa)", "Monthly meal plans, weekly menu, Sunday meals, special plate", "/tiffin/"],
            ["Home Services", "Cook at home, weekly or twice-weekly cleaning, deep clean", "/home-services/"],
            ["Laundry", "Weight plans or pay per piece; book now or schedule pickup", "/laundry/"],
            ["Accounts", "Sign up, log in and log out for customers and providers", "/signup, /login"],
            ["Orders", "My Orders for customers; Dashboard with alerts for providers", "/my-orders, /provider"],
        ],
        widths=[1, 2, 1.6],
        caption="Modules of Gaon Ghar",
    )
    d.h3("4.2.1 Rooms module")
    d.p(
        "The Find a Room page shows a search form and the matching listings as cards with a photo, rent, room type and "
        "village. The filters are sent to the server as a query string, for example "
        "*/api/listings?village=gonda&roomType=2+BHK&maxPrice=3000*. The server searches with prepared statements and "
        "returns the newest listings first. Opening a card shows the room page with a photo gallery, details, "
        "amenities and a button to call the owner. No login is needed to search or call."
    )
    d.figure("img:" + SHOT + "d-browse.jpg", "Find a Room page with search filters (sample data)", 3.5)
    d.figure("img:" + SHOT + "d-room.jpg", "Room details page with photos and owner contact (sample data)", 3.5)
    d.p(
        "A provider who offers Rooms opens List a Room, fills in the title, type, price, address and amenities, and "
        "picks up to 8 photos. The browser reads each photo as a Base64 data URL and sends the photos with the listing. "
        "The server accepts only JPEG, PNG, WebP and GIF data, and saves the listing and its photos in one transaction. "
        "My Listings shows the provider\u2019s own rooms with a delete button."
    )
    d.figure("img:" + SHOT + "d-list-room.jpg", "List a Room form for providers (sample data)", 3.4)
    d.h3("4.2.2 Tiffin module")
    d.p(
        "The Tiffin page (branded *Othuaa*) offers monthly meal plans of one, two or three meals a day at \u20b92,400, "
        "\u20b94,400 and \u20b96,000. Sunday meals can be added for \u20b9400 a month, except on the three-meal plan which "
        "already includes them. A one-time special plate costs \u20b9180. The weekly menu is shown so that customers know "
        "what they will eat. The page calculates the total as the customer chooses, applies a coupon if given, and "
        "sends the booking."
    )
    d.figure("img:" + SHOT + "d-tiffin-plans.jpg", "Tiffin meal plans and prices", 3.3)
    d.h3("4.2.3 Home Services module")
    d.p(
        "Home Services covers a cook at home (\u20b92,200 for one meal a day or \u20b93,800 for two), room cleaning "
        "(\u20b9800 weekly or \u20b91,400 twice a week) and a one-time deep clean at \u20b9499. The customer can combine a "
        "cooking plan with a cleaning plan in one booking. The coupons *OTHUAA5* (5% off) and *FIRSTMONTH* (10% off) "
        "apply to the monthly part of Tiffin and Home Services bookings."
    )
    d.figure("img:" + SHOT + "d-homeservices.jpg", "Home Services page with cooking and cleaning plans", 3.3)
    d.h3("4.2.4 Laundry module")
    d.p(
        "Laundry offers weight-based plans (6 kg \u20b9150, 12 kg \u20b9280, 18 kg \u20b9400; with ironing the price doubles) "
        "or pay per piece from \u20b98 to \u20b9150 an item. A piece calculator adds up the chosen items. The customer can "
        "ask for an immediate pickup or schedule one for a date and time."
    )
    d.figure("img:" + SHOT + "d-laundry-plans.jpg", "Laundry weight plans", 3.0)
    d.table(
        ["Service", "Item", "Price (\u20b9)"],
        [
            ["Tiffin", "1 / 2 / 3 meals a day, monthly", "2,400 / 4,400 / 6,000"],
            ["Tiffin", "Sunday meals (monthly add-on)", "400"],
            ["Tiffin", "Special plate (one time)", "180"],
            ["Home Services", "Cook: 1 meal / 2 meals a day, monthly", "2,200 / 3,800"],
            ["Home Services", "Cleaning: weekly / twice a week, monthly", "800 / 1,400"],
            ["Home Services", "Deep clean (one time)", "499"],
            ["Laundry", "6 kg / 12 kg / 18 kg (ironing doubles price)", "150 / 280 / 400"],
            ["Laundry", "Per piece", "8 to 150"],
            ["Coupons", "OTHUAA5 / FIRSTMONTH on the monthly part", "5% / 10% off"],
        ],
        widths=[1, 2.2, 1.2],
        caption="Price list used by the service pages",
    )
    d.h3("4.2.5 Accounts module")
    d.p(
        "Sign-up asks for the role, name, 10-digit mobile number and a password of at least 6 characters. A provider "
        "also picks the services they offer. The same mobile number can have one customer and one provider account. "
        "After sign-up or login the server sets a session cookie, and the header shows the user\u2019s name and the "
        "links for their role."
    )
    d.figure("img:" + SHOT + "d-signup-provider.jpg", "Provider sign-up with service selection (sample data)", 3.4)
    d.h3("4.2.6 Orders module")
    d.p(
        "A customer\u2019s bookings appear on **My Orders** with their status. While an order is *new* the customer can "
        "cancel it. When a provider accepts it, the customer sees the provider\u2019s name and phone number."
    )
    d.p(
        "The provider\u2019s **Dashboard** has tabs for New, Accepted and Done orders. It asks the server for orders every "
        "15 seconds. When an order appears that it has not seen before, it plays a short sound made with the Web Audio "
        "API and shows a browser notification, if the provider has turned alerts on. Before acceptance the customer\u2019s "
        "phone is hidden. The first provider to press Accept gets the order; any other provider who presses Accept "
        "afterwards is told that another provider accepted first."
    )
    d.figure("img:" + SHOT + "d-dashboard.jpg", "Provider dashboard with new orders (sample data)", 3.4)
    d.figure("img:" + SHOT + "d-my-orders.jpg", "My Orders page of a customer (sample data)", 3.2)
