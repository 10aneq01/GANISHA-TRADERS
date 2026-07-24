document.addEventListener("config-ready", (e) => {
  const cfg = e.detail;
  document.getElementById("contact-info").innerHTML = `
    <li><span class="label">Address</span><span>${cfg.address.line1}<br>${cfg.address.line2}<br>${cfg.address.line3}</span></li>
    <li><span class="label">Phone</span><span>${cfg.phones.map(p => `<a href="tel:+91${p}">${p}</a>`).join("<br>")}</span></li>
    <li><span class="label">WhatsApp</span><span><a href="https://wa.me/${cfg.whatsapp}" target="_blank" rel="noopener">Chat with us</a></span></li>
    <li><span class="label">Email</span><span><a href="mailto:${cfg.email}">${cfg.email}</a></span></li>
    <li><span class="label">Instagram</span><span><a href="${cfg.instagram}" target="_blank" rel="noopener">@ganisha_traders_gt</a></span></li>
    <li><span class="label">Hours</span><span>9:30 AM – 9:30 PM · All 7 days</span></li>
  `;

  const mapQuery = encodeURIComponent(cfg.address.mapQuery);
  document.getElementById("map-frame").innerHTML = `
    <iframe
      src="https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed"
      allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade"
      title="Ganisha Traders location map"></iframe>
  `;
});

async function submitContact(e) {
  e.preventDefault();
  const msg = document.getElementById("contact-msg");
  const payload = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    message: document.getElementById("message").value.trim()
  };
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    msg.textContent = data.message;
    msg.className = "form-msg show ok";
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message || "Could not send message. Please call the shop directly.";
    msg.className = "form-msg show err";
  } finally {
    btn.disabled = false;
    btn.textContent = "Send Message";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("contact-form").addEventListener("submit", submitContact);
});
