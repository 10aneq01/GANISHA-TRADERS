const CATEGORIES = [
  { id: "", label: "All" },
  { id: "tile-adhesives", label: "Tile Adhesives" },
  { id: "aac-blocks", label: "AAC Blocks" },
  { id: "elevation-tiles", label: "Elevation Tiles" },
  { id: "upvc-windows", label: "UPVC Windows" },
  { id: "jaali-bricks", label: "Jaali Bricks" },
  { id: "natural-stones", label: "Natural Stones" },
  { id: "sanitary-ware", label: "Sanitary Ware" }
];

function currentCategory() {
  return new URLSearchParams(location.search).get("category") || "";
}

function renderFilterBar() {
  const bar = document.getElementById("filter-bar");
  const active = currentCategory();
  bar.innerHTML = CATEGORIES.map(c => `
    <button class="chip ${c.id === active ? "active" : ""}" data-cat="${c.id}">${c.label}</button>
  `).join("");
  bar.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;
      const url = cat ? `/products.html?category=${cat}` : "/products.html";
      history.pushState({}, "", url);
      renderFilterBar();
      loadProducts();
    });
  });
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
          <a href="/product.html?id=${p.id}" class="btn small full">View & Enquire</a>
        </div>
      </div>
    </div>
  `;
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  const cat = currentCategory();
  const q = document.getElementById("search-input")?.value.trim() || "";
  const params = new URLSearchParams();
  if (cat) params.set("category", cat);
  if (q) params.set("q", q);
  grid.innerHTML = `<p>Loading products…</p>`;
  try {
    const res = await fetch(`/api/products?${params.toString()}`);
    const products = await res.json();
    grid.innerHTML = products.length
      ? products.map(productCardHTML).join("")
      : `<p>No products found. Try a different search or category.</p>`;
  } catch (e) {
    grid.innerHTML = `<p>Could not load products. Please check the server is running.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderFilterBar();
  loadProducts();
  document.getElementById("search-input").addEventListener("input", () => loadProducts());
});
