# Ganisha Traders — Website

A full front-end + back-end website for **Ganisha Traders** (Karaikal Bazaar) —
AAC Blocks, Weber Tile Adhesives, Elevation Tiles, UPVC Windows, Jaali Bricks,
Natural Stones & Sanitary Ware.

- **Backend:** Node.js + Express (REST API, serves JSON files as a simple database)
- **Frontend:** Plain HTML/CSS/JavaScript (no framework, no build step)
- **Data:** JSON files in `/data` — easy to hand-edit, easy to later swap for a real database

---

## 1. Run it in VS Code

1. Install [Node.js](https://nodejs.org) (v18 or later) if you don't have it.
2. Open this folder (`ganisha-traders`) in VS Code.
3. Open a terminal in VS Code (`` Ctrl+` ``) and run:
   ```bash
   npm install
   npm start
   ```
4. Open **http://localhost:3000** in your browser.

For auto-reload while editing the backend, run `npm run dev` instead (uses `nodemon`,
already listed in `devDependencies`).

---

## 2. Project structure

```
ganisha-traders/
├── server.js                 # Express server + API routes
├── package.json
├── .env.example               # copy to .env for optional email settings
├── data/
│   ├── shop-config.json       # ⭐ shop name, phones, email, address, hours, reviews
│   ├── products.json          # ⭐ full product catalogue
│   ├── orders.json            # order requests submitted by customers (auto-created)
│   └── messages.json          # contact form messages (auto-created)
└── public/
    ├── index.html              # home page
    ├── products.html           # catalogue with filter + search
    ├── product.html            # single product page (add to order)
    ├── cart.html                # order request review + submit
    ├── about.html
    ├── contact.html
    ├── css/style.css
    ├── js/                      # one file per page + shared main.js
    └── images/                  # product & shop photos
```

---

## 3. The two files you'll edit most

### `data/shop-config.json`
Everything about the **shop itself** lives here — it feeds the header, footer,
about page, contact page and WhatsApp button automatically:

```json
{
  "phones": ["9842452152", "9842852152", "9942952152"],
  "email": "ganishatraders1@gmail.com",
  "address": { ... },
  "timings": [ ... ],
  "reviews": [ ... ]
}
```

Change a phone number or the address here once, and it updates on every page —
nothing is hard-coded into the HTML.

> **Note on the phone numbers:** the site uses the three numbers you gave me
> (9842452152, 9842852152, 9942952152) everywhere — not the default "just dial"
> number from the Google listing.

### `data/products.json`
Each product is one JSON object: `id`, `name`, `brand`, `category`, `tagline`,
`image`, `description`, `features[]`, `packaging[]`, `support[]`.
Add a new product by copying an existing block and changing the values —
no code changes needed. `category` must match one of:

```
tile-adhesives · aac-blocks · elevation-tiles · upvc-windows
jaali-bricks · natural-stones · sanitary-ware
```

The **Weber tile adhesive range** is filled in with full details from the
information and photos you provided. The other categories (AAC Blocks, Elevation
Tiles, UPVC Windows, Jaali Bricks, Natural Stones, Sanitary Ware) are set up
with honest placeholder descriptions — add real specs, sizes and photos as you
get them from the shop.

---

## 4. How "ordering" works

There's no payment gateway wired up yet, since the shop doesn't currently take
online payments. Instead:

1. A customer adds products to an **Order Request** (`cart.html`), stored in
   their browser (`localStorage`).
2. They fill in name, phone, address and notes, and submit.
3. The request is saved to `data/orders.json` via `POST /api/orders` and shown
   with a reference number (e.g. `ORD-...`).
4. The shop calls the customer back to confirm price, stock and delivery.

To view submitted orders right now, open `data/orders.json` directly, or hit
`GET /api/orders` in a browser while the server is running.

**Adding a payment gateway later:** once the shop has merchant/KYC details
sorted, this is the place to plug in Razorpay, Cashfree or similar — the
`POST /api/orders` route in `server.js` is the natural spot to create a
payment order before saving.

---

## 5. Adding email notifications for new orders/enquiries

Right now, orders and messages are only saved to the JSON files. To also get
an email when one comes in:

1. Copy `.env.example` to `.env` and fill in real SMTP details (e.g. a Gmail
   [app password](https://support.google.com/accounts/answer/185833)).
2. In `server.js`, add near the top:
   ```js
   const nodemailer = require('nodemailer');
   const transporter = nodemailer.createTransport({
     host: process.env.SMTP_HOST,
     port: process.env.SMTP_PORT,
     auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
   });
   ```
3. Inside the `POST /api/orders` and `POST /api/contact` handlers, after saving
   to the JSON file, call `transporter.sendMail({ ... })` with the order/message
   details, sending to `process.env.NOTIFY_EMAIL`.

`nodemailer` is already listed in `package.json`, so this is just wiring, no
new install needed.

---

## 6. Adding an AI assistant later

You mentioned wanting to add AI on top of this later — a good approach is a
small chat widget on the site that calls a backend route (e.g.
`POST /api/assistant`), which in turn calls an LLM API using the product data
in `data/products.json` as context, so it can answer things like "do you have
tile adhesive for outdoor flooring?" and suggest an order. That's a separate,
self-contained addition — happy to help build it as a next step once this base
site is live.

---

## 7. Deploying it live

Any Node-friendly host works (Render, Railway, a VPS, etc.). Steps are
generally: push this folder to a git repo, connect the host, set `npm start`
as the start command, and set any `.env` values in the host's dashboard.
The JSON-file "database" works fine for a small shop's traffic, but if you
outgrow it later, swap the `readJSON`/`writeJSON` helpers in `server.js` for
a real database (e.g. SQLite or PostgreSQL) without touching the frontend.

---

## 8. Credits / sources

Shop details, product information and photos were provided directly by you
for this project. Weber product descriptions are summarized from Ganisha
Traders' own listing information.
