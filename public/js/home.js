async function loadFeatured() {
  const grid = document.getElementById("featured-products");
  if (!grid) return;
  try {
    const res = await fetch("/api/products?category=tile-adhesives");
    const products = (await res.json()).slice(0, 4);
    grid.innerHTML = products.map(productCardHTML).join("");
  } catch (e) {
    grid.innerHTML = `<p>Could not load products. Please check that the server is running.</p>`;
  }
}

function productCardHTML(p) {
  return `
    <div class="product-card">
      <a href="/product.html?id=${p.id}" class="thumb">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
      </a>
      <div class="body">
        <span class="brand-tag">${p.brand}</span>
        <h3><a href="/product.html?id=${p.id}">${p.name}</a></h3>
        <p class="tagline">${p.tagline}</p>
        <div class="card-actions">
          <a href="/product.html?id=${p.id}" class="btn small full">View Details</a>
        </div>
      </div>
    </div>
  `;
}

async function loadReviews() {
  const grid = document.getElementById("review-grid");
  if (!grid) return;
  document.addEventListener("config-ready", (e) => {
    const cfg = e.detail;
    grid.innerHTML = cfg.reviews.map(r => `
      <div class="review-card">
        <div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
        <p>${r.text}</p>
      </div>
    `).join("");
  }, { once: true });
}

document.addEventListener("DOMContentLoaded", () => {
  loadFeatured();
  loadReviews();
});
