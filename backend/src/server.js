const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST;
const PORT = process.env.PORT || 3000;

// Cache to store prices and avoid too many API calls
let priceCache = {
  data: null,
  timestamp: null,
  ttl: 60000 // 1 minute
};

// Supported currencies
const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'MXN',
  'BRL', 'SGD', 'HKD', 'NZD', 'KRW', 'SEK', 'NOK', 'DKK', 'PLN', 'THB'
];

// Check if cache is still valid
function isCacheValid() {
  return priceCache.data && priceCache.timestamp && 
         Date.now() - priceCache.timestamp < priceCache.ttl;
}

// Fetch ETH price from RapidAPI
async function fetchEthPrice(currency = 'USD') {
  try {
    // Check cache first
    if (isCacheValid() && priceCache.data[currency]) {
      console.log(`Returning cached price for ${currency}`);
      return priceCache.data[currency];
    }

    console.log(`Fetching ETH price for ${currency} from API...`);
    
    const options = {
      method: 'GET',
      url: `https://${RAPIDAPI_HOST}/indices/ticker/lastvalue/gex${currency}`,
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);
    
    // Initialize cache if needed
    if (!priceCache.data) {
      priceCache.data = {};
    }

    // Store in cache
    priceCache.data[currency] = {
      price: response.data.price,
      currency: currency,
      timestamp: new Date().toISOString()
    };
    priceCache.timestamp = Date.now();

    return priceCache.data[currency];
  } catch (error) {
    console.error('Error fetching ETH price:', error.message);
    throw error;
  }
}

// Routes

// GET /api/eth/price?currency=USD
app.get('/api/eth/price', async (req, res) => {
  try {
    const currency = (req.query.currency || 'USD').toUpperCase();

    if (!CURRENCIES.includes(currency)) {
      return res.status(400).json({
        error: `Currency ${currency} not supported`,
        supported: CURRENCIES
      });
    }

    const price = await fetchEthPrice(currency);
    res.json(price);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch ETH price',
      details: error.message
    });
  }
});

// GET /api/currencies
app.get('/api/currencies', (req, res) => {
  res.json({
    currencies: CURRENCIES
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'ETH Price Tracker API',
    version: '1.0.0',
    endpoints: {
      'GET /api/eth/price': 'Get current ETH price (query: currency=USD)',
      'GET /api/currencies': 'Get list of supported currencies',
      'GET /api/health': 'Health check'
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: 'Internal server error',
    details: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 ETH Price Tracker API running on http://localhost:${PORT}`);
  console.log(`\n📚 API Documentation:`);
  console.log(`   GET http://localhost:${PORT}/api/eth/price?currency=USD`);
  console.log(`   GET http://localhost:${PORT}/api/currencies`);
  console.log(`   GET http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
