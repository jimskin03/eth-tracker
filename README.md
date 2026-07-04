# ETH Price Tracker

A simple Ethereum price tracker application with web and mobile support.

## Features

- ✅ Real-time ETH price updates
- ✅ Multi-currency support (165+ currencies)
- ✅ Web and mobile (React Native) versions
- ✅ Simple, clean UI
- ✅ Auto-refresh functionality

## Project Structure

```
eth-tracker/
├── backend/          # Node.js Express API
├── web/              # React web app
├── mobile/           # React Native (Expo) app
└── README.md
```

## Quick Start

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your RapidAPI key: RAPIDAPI_KEY=your_key_here

# Run server
npm start
```

### Web Setup

```bash
cd web
npm install

# Create .env file
cp .env.example .env

# Run dev server
npm run dev
```

### Mobile Setup

```bash
cd mobile
npm install

# Create .env file
cp .env.example .env

# Start Expo
npx expo start
```

## API Documentation

### Get ETH Price

```
GET /api/eth/price?currency=USD

Response:
{
  "price": 2450.85,
  "currency": "USD",
  "timestamp": "2026-07-04T10:30:00Z"
}
```

### Get Available Currencies

```
GET /api/currencies

Response:
{
  "currencies": ["USD", "EUR", "GBP", "JPY", ...]
}
```

## Get API Key

1. Go to https://rapidapi.com/
2. Sign up (free)
3. Search for "Global Ethereum Price Index GEX"
4. Subscribe to the API (free tier available)
5. Copy your API key
6. Add to `.env` files

## Deployment

### Deploy Backend to Vercel

```bash
cd backend
npm install -g vercel
vercel
```

### Deploy Web to Vercel

```bash
cd web
vercel
```

### Deploy Mobile

Use Expo for easy testing:
```bash
npx expo start
```

Or build for app stores:
```bash
eas build --platform all
```

## License

MIT
