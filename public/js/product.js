function getProductId() {
  return new URLSearchParams(location.search).get("id");
}

async function loadProduct() {
  const id = getProductId();
  const container = document.getElementById("product-detail");
  if (!id) {
    container.innerHTML = `<p>No product selected. <a href="/products.html">Go back to products</a>.</p>`;
    return;
  }
  try {
    const res = await fetch(`/api/products/${id}`);
    if (!res.ok) throw new Error("Not found");
    const p = await res.json();

    document.getElementById("page-title").textContent = `${p.name} — Ganisha Traders`;
    document.getElementById("breadcrumb").innerHTML =
      `<a href="/index.html">Home</a> / <a href="/products.html">Products</a> / <a href="/products.html?category=${p.category}">${p.category.replace("-", " ")}</a> / ${p.name}`;

    container.innerHTML = `
      <div class="gallery">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div>
        <span class="brand-tag">${p.brand}</span>
        <h1>${p.name}</h1>
        <p class="product-tagline">${p.tagline}</p>
        <p class="product-desc">${p.description}</p>

        <div class="feature-tags">
          ${p.features.map(f => `<span>${f}</span>`).join("")}
        </div>

        <table class="spec-table">
          <tr><th>Packaging</th><td>${p.packaging.join(", ")}</td></tr>
          <tr><th>Recommended for</th><td>${p.support.join(", ")}</td></tr>
          <tr><th>Category</th><td>${p.category.replace("-", " ")}</td></tr>
        </table>

        <p class="product-note">Price confirmed on call/WhatsApp — quantity, delivery & current stock vary.</p>

        <div class="qty-row">
          <div class="qty-control">
            <button type="button" id="qty-minus" aria-label="Decrease quantity">−</button>
            <input type="number" id="qty-input" value="1" min="1">
            <button type="button" id="qty-plus" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn brick" id="add-to-order">Add to Order Request</button>
        </div>
        <div class="form-msg" id="add-msg"></div>

        <div class="product-actions">
          <a href="/cart.html" class="btn secondary small">View Order Request →</a>
        </div>
      </div>
    `;

    document.getElementById("qty-minus").addEventListener("click", () => {
      const input = document.getElementById("qty-input");
      input.value = Math.max(1, parseInt(input.value || "1") - 1);
    });
    document.getElementById("qty-plus").addEventListener("click", () => {
      const input = document.getElementById("qty-input");
      input.value = parseInt(input.value || "1") + 1;
    });
    document.getElementById("add-to-order").addEventListener("click", () => {
      const qty = Math.max(1, parseInt(document.getElementById("qty-input").value || "1"));
      addToCart(p, qty);
      const msg = document.getElementById("add-msg");
      msg.textContent = `Added ${qty} × ${p.name} to your order request.`;
      msg.className = "form-msg show ok";
    });

  } catch (e) {
    container.innerHTML = `<p>Product not found. <a href="/products.html">Browse all products</a>.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadProduct);
