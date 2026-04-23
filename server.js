const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;
const TIINGO_BASE = 'https://api.tiingo.com';

// CORS — allow requests from your GitHub Pages site (and localhost for testing)
const ALLOWED_ORIGINS = [
  'https://aidenrangel.github.io',
  'http://localhost',
  'http://127.0.0.1'
];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || ALLOWED_ORIGINS.some(o => origin.startsWith(o))) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Proxy all /tiingo/* requests to api.tiingo.com
app.get('/tiingo/*', async (req, res) => {
  // Strip /tiingo prefix to get the real Tiingo path
  const tiingoPath = req.path.replace(/^\/tiingo/, '');
  const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const url = `${TIINGO_BASE}${tiingoPath}${query}`;

  console.log(`Proxying: ${url}`);

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization || ''
      }
    });

    const data = await response.text();
    res.status(response.status).set('Content-Type', 'application/json').send(data);
  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'ok', service: 'tiingo-proxy' }));

app.listen(PORT, () => console.log(`Tiingo proxy running on port ${PORT}`));
