const express = require('express');
const client = require('prom-client');
const app = express();

const env = process.env.APP_ENV || "dev";

let counter = 0;
let errors = 0;

// Registre Prometheus 
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const requestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

const errorCounter = new client.Counter({
  name: 'http_errors_total',
  help: 'Total number of HTTP errors',
});

const requestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

register.registerMetric(requestCounter);
register.registerMetric(errorCounter);
register.registerMetric(requestDuration);

// Middleware de logging simple
app.use((req, res, next) => {
  const start = process.hrtime();

  res.on('finish', () => {
    if (req.path !== '/metrics') {
      const [sec, ns] = process.hrtime(start);
      const duration = sec + ns / 1e9;
      const labels = { method: req.method, route: req.path, status_code: String(res.statusCode) };

      requestCounter.inc(labels);
      requestDuration.observe(labels, duration);
    }
  });

  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - Env: ${env}`);
  next();
});

app.get('/', (req, res) => {
  counter++;
  res.json({
    message: "Bienvenue sur l'API",
    env: env,
    counter: counter
  });
});

app.get('/error', (req, res) => {
  errors++;
  errorCounter.inc();
  res.status(500).json({ error: "Une erreur simulée s'est produite" });
});

// Endpoint Prometheus
app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  register.metrics().then(metrics => res.end(metrics));
});

module.exports = app;