function renderCart() {
  const container = document.getElementById("cart-content");
  const cart = getCart();
  const submitBtn = document.getElementById("submit-order");

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🧾</div>
        <h3>Your order request is empty</h3>
        <p class="text-muted mb-lg">Browse the catalogue and add items you'd like to order.</p>
        <a href="/products.html" class="btn brick">Browse Products</a>
      </div>
    `;
    if (submitBtn) submitBtn.disabled = true;
    return;
  }

  if (submitBtn) submitBtn.disabled = false;

  container.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Item</th><th>Packaging</th><th>Qty</th><th></th></tr>
      </thead>
      <tbody>
        ${cart.map(item => `
          <tr>
            <td>
              <div class="cart-item-row">
                <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
                <span class="cart-item-name">${item.name}</span>
              </div>
            </td>
            <td class="cart-item-meta">${item.packaging || "—"}</td>
            <td>
              <div class="qty-control">
                <button type="button" data-minus="${item.id}">−</button>
                <input type="number" min="1" value="${item.qty}" data-qty="${item.id}">
                <button type="button" data-plus="${item.id}">+</button>
              </div>
            </td>
            <td><button class="remove-btn" data-remove="${item.id}">Remove</button></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  container.querySelectorAll("[data-remove]").forEach(btn =>
    btn.addEventListener("click", () => { removeFromCart(btn.dataset.remove); renderCart(); })
  );
  container.querySelectorAll("[data-qty]").forEach(input =>
    input.addEventListener("change", () => {
      const cart = getCart();
      const item = cart.find(i => i.id === input.dataset.qty);
      if (item) { item.qty = Math.max(1, parseInt(input.value) || 1); saveCart(cart); }
    })
  );
  container.querySelectorAll("[data-minus]").forEach(btn =>
    btn.addEventListener("click", () => {
      const cart = getCart();
      const item = cart.find(i => i.id === btn.dataset.minus);
      if (item) { item.qty = Math.max(1, item.qty - 1); saveCart(cart); renderCart(); }
    })
  );
  container.querySelectorAll("[data-plus]").forEach(btn =>
    btn.addEventListener("click", () => {
      const cart = getCart();
      const item = cart.find(i => i.id === btn.dataset.plus);
      if (item) { item.qty += 1; saveCart(cart); renderCart(); }
    })
  );
}

async function submitOrder(e) {
  e.preventDefault();
  const msg = document.getElementById("order-msg");
  const cart = getCart();
  if (cart.length === 0) return;

  const payload = {
    customerName: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    notes: document.getElementById("notes").value.trim(),
    items: cart.map(i => ({ id: i.id, name: i.name, packaging: i.packaging, qty: i.qty }))
  };

  const btn = document.getElementById("submit-order");
  btn.disabled = true;
  btn.textContent = "Sending…";

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong");

    saveCart([]);
    msg.textContent = `Order request sent! Reference: ${data.order.id}. The shop will call you at ${payload.phone} to confirm.`;
    msg.className = "form-msg show ok";
    document.getElementById("order-form").reset();
    renderCart();
  } catch (err) {
    msg.textContent = err.message || "Could not send your order. Please call the shop directly.";
    msg.className = "form-msg show err";
  } finally {
    btn.disabled = false;
    btn.textContent = "Send Order Request";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  document.getElementById("order-form").addEventListener("submit", submitOrder);
});
