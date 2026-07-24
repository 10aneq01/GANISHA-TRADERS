require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const CONFIG_FILE = path.join(DATA_DIR, 'shop-config.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- helpers ----------
function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function genId(prefix) {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

// ---------- shop config ----------
app.get('/api/config', (req, res) => {
  res.json(readJSON(CONFIG_FILE));
});

// ---------- products ----------
app.get('/api/products', (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  const { category, q } = req.query;
  let result = products;
  if (category) {
    result = result.filter(p => p.category === category);
  }
  if (q) {
    const term = q.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  }
  res.json(result);
});

app.get('/api/products/:id', (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// ---------- orders ----------
app.post('/api/orders', (req, res) => {
  const { customerName, phone, address, items, notes } = req.body;

  if (!customerName || !phone || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'customerName, phone and at least one item are required' });
  }

  const orders = readJSON(ORDERS_FILE);
  const order = {
    id: genId('ORD'),
    customerName,
    phone,
    address: address || '',
    items,
    notes: notes || '',
    status: 'new',
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  writeJSON(ORDERS_FILE, orders);

  // NOTE: to auto-notify the shop by email, configure SMTP details in .env
  // and wire up sendOrderEmail(order) here. See README for instructions.

  res.status(201).json({ message: 'Order received. The shop will contact you to confirm.', order });
});

app.get('/api/orders', (req, res) => {
  // Simple admin listing endpoint - protect this with real auth before going live.
  res.json(readJSON(ORDERS_FILE));
});

// ---------- contact / enquiries ----------
app.post('/api/contact', (req, res) => {
  const { name, phone, email, message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'name, phone and message are required' });
  }
  const messages = readJSON(MESSAGES_FILE);
  const entry = {
    id: genId('MSG'),
    name,
    phone,
    email: email || '',
    message,
    createdAt: new Date().toISOString()
  };
  messages.push(entry);
  writeJSON(MESSAGES_FILE, messages);
  res.status(201).json({ message: 'Thanks! We received your message and will get back to you soon.' });
});

app.listen(PORT, () => {
  console.log(`Ganisha Traders website running at http://localhost:${PORT}`);
});
