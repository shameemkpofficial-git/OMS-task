const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// In-memory storage for orders
let orders = [];
let orderIdCounter = 1;

// GET all orders
app.get('/api/orders', (req, res) => {
  res.json({
    success: true,
    data: orders
  });
});

// POST create order (sync endpoint)
app.post('/api/orders', (req, res) => {
  const { id, items, amount, createdAt } = req.body;

  // Validate request
  if (!items || !amount) {
    return res.status(400).json({
      success: false,
      error: 'Items and amount are required'
    });
  }

  // Create order with provided id or generate new one
  const order = {
    id: id || `order_${orderIdCounter++}`,
    items,
    amount,
    createdAt: createdAt || new Date().toISOString(),
    syncedAt: new Date().toISOString(),
    status: 'synced'
  };

  orders.push(order);

  console.log(`✅ Order synced: ${order.id}`);

  res.status(201).json({
    success: true,
    data: order
  });
});

// POST batch sync orders
app.post('/api/orders/batch', (req, res) => {
  const { orders: batchOrders } = req.body;

  if (!Array.isArray(batchOrders)) {
    return res.status(400).json({
      success: false,
      error: 'Orders must be an array'
    });
  }

  const syncedOrders = batchOrders.map(order => ({
    ...order,
    syncedAt: new Date().toISOString(),
    status: 'synced'
  }));

  orders.push(...syncedOrders);

  console.log(`✅ Batch synced ${syncedOrders.length} orders`);

  res.status(201).json({
    success: true,
    data: syncedOrders
  });
});

// DELETE order by id
app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const index = orders.findIndex(order => order.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Order not found'
    });
  }

  orders.splice(index, 1);

  res.json({
    success: true,
    message: 'Order deleted'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   GET    /api/orders`);
  console.log(`   POST   /api/orders`);
  console.log(`   POST   /api/orders/batch`);
  console.log(`   DELETE /api/orders/:id`);
});
