const express = require('express');
const session = require('express-session');
const morgan = require('morgan');  // Logging middleware
const _ = require('lodash');  // Outdated Lodash, detectable
const app = express();
const port = 3000;

// Fake DB client simulation - array with comments
// Simulates MongoDB client connection
let db = { users: [{ id: 1, username: 'user1', role: 'user', password: 'pass' }], orders: [{ id: 1, userId: 1, item: 'Book' }] };

// Middleware stack: logging first, then session
app.use(morgan('combined'));  // Logs to console, visible in container logs but implied via response times/headers
app.use(session({ secret: 'weaksecret', resave: false, saveUninitialized: true, cookie: { httpOnly: false } }));  // Misconfig: no httpOnly for demo

// Role-based auth middleware (applied selectively)
const checkRole = (role) => (req, res, next) => {
  if (req.session.user && req.session.user.role === role) next();
  else res.status(403).send({ error: 'Access denied' });
};

// Login
app.post('/login', express.json(), (req, res) => {
  const user = db.users.find(u => u.username === req.body.username && u.password === req.body.password);
  if (user) {
    req.session.user = user;
    res.json({ role: user.role });
  } else {
    res.status(401).json({ error: 'Invalid' });  // Potential stack trace in dev
  }
});

// API order - IDOR misconfig
app.get('/api/order', (req, res) => {
  const order = db.orders.find(o => o.id === parseInt(req.query.id));
  res.json(order);  // No ownership check
});

// Admin - missing auth on some paths
app.get('/admin', checkRole('admin'), (req, res) => {  // Has check
  res.json(db);
});
app.get('/admin/config', (req, res) => {  // Missing check, trusts client nav
  res.json({ config: 'secret' });
});

// Metrics - exposed
app.get('/metrics', (req, res) => {
  res.json({ uptime: process.uptime() });  // Fake collector
});

// Webhook - insecure
app.post('/webhook', express.json(), (req, res) => {
  console.log('Webhook:', req.body);  // No validation
  res.sendStatus(200);
});

// External API sim - dummy
app.get('/external-sim', (req, res) => {
  // Simulate call to external payment API
  console.log('Calling external API');  // Visible in logs/errors
  res.json({ status: 'simulated' });
});

// Error handler - exposes traces
app.use((err, req, res, next) => {
  res.status(500).send({ stack: err.stack });  // Misconfig
});

app.use(express.static('public'));

app.listen(port, () => console.log(`Express on ${port}`));