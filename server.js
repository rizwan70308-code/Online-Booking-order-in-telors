const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ✅ Serve CSS and images from public folder
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

const DATA_FILE = path.join(__dirname, 'orders.json');

// Utility functions
function readOrders() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
}

if (!fs.existsSync(DATA_FILE)) writeOrders([]);

// Routes
app.get('/', (req, res) => {
  const orders = readOrders();
  res.render('index', { orders });
});

app.get('/orders/new', (req, res) => {
  res.render('orders_new');
});

app.post('/orders', (req, res) => {
  const orders = readOrders();
  const order = {
    id: Date.now().toString(),
    customerName: req.body.customerName,
    phone: req.body.phone,
    fabric: req.body.fabric,
    date: req.body.date || new Date().toISOString().slice(0, 10),
    measurements: {
      chest: req.body.chest,
      waist: req.body.waist,
      hip: req.body.hip,
      shoulder: req.body.shoulder,
      sleeve: req.body.sleeve,
      length: req.body.length
    },
    notes: req.body.notes
  };
  orders.unshift(order);
  writeOrders(orders);
  res.redirect('/');
});

app.get('/orders/:id', (req, res) => {
  const orders = readOrders();
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).send('Order not found');
  res.render('order_show', { order });
});

app.get('/orders/:id/edit', (req, res) => {
  const orders = readOrders();
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).send('Order not found');
  res.render('orders_edit', { order });
});

app.put('/orders/:id', (req, res) => {
  const orders = readOrders();
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).send('Order not found');

  orders[idx] = {
    ...orders[idx],
    customerName: req.body.customerName,
    phone: req.body.phone,
    fabric: req.body.fabric,
    date: req.body.date,
    measurements: {
      chest: req.body.chest,
      waist: req.body.waist,
      hip: req.body.hip,
      shoulder: req.body.shoulder,
      sleeve: req.body.sleeve,
      length: req.body.length
    },
    notes: req.body.notes
  };
  writeOrders(orders);
  res.redirect('/');
});

app.delete('/orders/:id', (req, res) => {
  let orders = readOrders();
  orders = orders.filter(o => o.id !== req.params.id);
  writeOrders(orders);
  res.redirect('/');
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
