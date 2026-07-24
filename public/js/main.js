/* ==========================================================
   Ganisha Traders — shared front-end logic
   All shop details (phone/email/address/timings) are pulled
   from GET /api/config, which reads data/shop-config.json.
   Change that ONE file and the whole site updates.
========================================================== */

const API = ""; // same-origin; change if backend is hosted elsewhere
const CART_KEY = "gt_cart";

/* ---------------- cart helpers ---------------- */
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartPill();
}
function addToCart(product, qty) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id);
  if (existing) existing.qty += qty;
  else cart.push({ id: product.id, name: product.name, image: product.image, packaging: product.packaging?.[0] || "", qty });
  saveCart(cart);
}
function removeFromCart(id) {
  saveCart(getCart().filter(i => i.id !== id));
}
function cartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}
function updateCartPill() {
  document.querySelectorAll("[data-cart-count]").forEach(el => el.textContent = cartCount());
}

/* ---------------- config / header / footer ---------------- */
async function loadConfig() {
  const res = await fetch(`${API}/api/config`);
  return res.json();
}

function renderTopbar(cfg) {
  const el = document.getElementById("topbar-content");
  if (!el) return;
  el.innerHTML = `
    <div>
      <a href="tel:+91${cfg.phones[0]}">Call ${cfg.phones[0]}</a> ·
      <a href="https://wa.me/${cfg.whatsapp}" target="_blank" rel="noopener">WhatsApp</a> ·
      <a href="mailto:${cfg.email}">${cfg.email}</a>
    </div>
    <div class="rating">★ ${cfg.rating.value} (${cfg.rating.count} ratings) · ${cfg.address.line3}</div>
  `;
}

function renderFooter(cfg) {
  const el = document.getElementById("footer-content");
  if (!el) return;
  el.innerHTML = `
    <div class="footer-grid">
      <div>
        <h4>${cfg.shopName}</h4>
        <p>${cfg.tagline}</p>
        <p class="footer-address">${cfg.address.line1}, ${cfg.address.line2}, ${cfg.address.line3}</p>
      </div>
      <div>
        <h4>Shop</h4>
        <ul>
          <li><a href="/products.html">All Products</a></li>
          <li><a href="/products.html?category=tile-adhesives">Tile Adhesives</a></li>
          <li><a href="/products.html?category=aac-blocks">AAC Blocks</a></li>
          <li><a href="/products.html?category=natural-stones">Natural Stones</a></li>
        </ul>
      </div>
      <div>
        <h4>Company</h4>
        <ul>
          <li><a href="/about.html">About Us</a></li>
          <li><a href="/contact.html">Contact</a></li>
          <li><a href="/cart.html">Your Order</a></li>
        </ul>
      </div>
      <div>
        <h4>Get in touch</h4>
        <ul>
          ${cfg.phones.map(p => `<li><a href="tel:+91${p}">${p}</a></li>`).join("")}
          <li><a href="mailto:${cfg.email}">${cfg.email}</a></li>
          <li><a href="${cfg.instagram}" target="_blank" rel="noopener">Instagram</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${new Date().getFullYear()} ${cfg.shopName}. All rights reserved.</span>
      <span>Karaikal Bazaar, Puducherry</span>
    </div>
  `;

  const fab = document.getElementById("whatsapp-fab");
  if (fab) fab.href = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent("Hi, I'd like to enquire about your products.")}`;
}

function initNavToggle() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
}

function markActiveNav() {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav.main-nav a").forEach(a => {
    if (a.getAttribute("href") === `/${path}` || (path === "" && a.getAttribute("href") === "/index.html")) {
      a.classList.add("active");
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  updateCartPill();
  initNavToggle();
  markActiveNav();
  try {
    const cfg = await loadConfig();
    renderTopbar(cfg);
    renderFooter(cfg);
    window.__shopConfig = cfg;
    document.dispatchEvent(new CustomEvent("config-ready", { detail: cfg }));
  } catch (e) {
    console.error("Could not load shop config. Is the backend running?", e);
  }
});
