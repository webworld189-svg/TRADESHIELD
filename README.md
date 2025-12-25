# TradeShield - Professional Trading Platform

A full-stack trading platform with automated risk management, live option chain, paper trading, and discipline protection.

## Features

### 🔐 Module 1: SaaS Auth & Broker Connect
- Multi-user authentication with Supabase
- Angel One SmartAPI OAuth integration
- AES-256 encrypted credential storage
- Automatic token refresh

### 📊 Module 2: Live Option Chain
- Real-time NIFTY/BANKNIFTY/FINNIFTY option chains
- Black-Scholes Greeks calculation (Delta, Theta, Gamma, Vega)
- WebSocket-based live price updates
- ATM strike highlighting with flash effects

### 🛡️ Module 3: Risk & Execution Engine
- Automatic 1% Stop Loss & 3% Target
- Intelligent Trailing SL system:
  - +1% profit → SL moves to entry
  - +2% profit → SL moves to +1%
- 500ms position monitoring
- Locked SL/Target (user cannot modify)

### 🚫 Module 4: Discipline Engine
- Daily trade tracking
- Warning at 3 stop losses
- Trading lock at 4 stop losses (until midnight)
- Visual discipline status with 4-dot indicator

### 🎮 Module 5: Paper Trading
- ₹10,00,000 virtual starting balance
- Same risk rules as live trading
- Separate paper trade history
- Practice without risk

### 🚀 Module 6: Quant Scanners
- **Volume Shockers**: 3x+ average volume
- **VWAP Cross**: Price crossing VWAP
- **ORB Breakout**: 15-min opening range breakout
- **Mean Reversion**: RSI divergence (<30 or >70)
- Auto-scan every 2 minutes
- Confidence scores (70-95%)

### 🤖 Module 7: AI Insights & News
- Market news aggregation
- Sentiment analysis (Bullish/Bearish/Neutral)
- Top gainers/losers tracking
- Market predictions with probability

### 🌍 Module 8: Global UI/UX
- Dark mode by default
- PWA (Progressive Web App) - installable on mobile
- Web push notifications for SL/Target hits
- Trading journal with P&L heatmap calendar

## Tech Stack

### Backend
- Node.js + Express
- Supabase (PostgreSQL)
- Socket.io for real-time updates
- Angel One SmartAPI integration

### Frontend
- React 18 + Vite
- TailwindCSS
- Zustand (state management)
- Chart.js for visualizations
- PWA with service worker

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- Angel One SmartAPI credentials

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Database Setup

1. Create a new Supabase project
2. Run the SQL schema in `backend/database/schema.sql`
3. Update `.env` with Supabase credentials

## Environment Variables

### Backend (.env)
```
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key
JWT_SECRET=your_jwt_secret
ANGEL_API_KEY=your_angel_api_key
ENCRYPTION_KEY=32_character_encryption_key
FRONTEND_URL=http://localhost:5173
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile

### Broker
- `POST /api/broker/connect` - Connect Angel One
- `GET /api/broker/status` - Get connection status
- `POST /api/broker/disconnect` - Disconnect broker

### Trading
- `POST /api/trading/order` - Place live order
- `POST /api/trading/paper-order` - Place paper order
- `GET /api/trading/positions` - Get active positions
- `GET /api/trading/history` - Get trade history
- `POST /api/trading/exit/:id` - Manual exit position

### Option Chain
- `GET /api/option-chain/:symbol` - Get option chain
- `GET /api/option-chain/:symbol/expiries` - Get expiry list
- `GET /api/option-chain/:symbol/max-pain` - Get max pain
- `GET /api/option-chain/:symbol/pcr` - Get PCR data

### Scanner
- `GET /api/scanner/all` - Run all scanners
- `GET /api/scanner/volume-shockers` - Volume scanner
- `GET /api/scanner/vwap-cross` - VWAP scanner
- `GET /api/scanner/orb-breakout` - ORB scanner
- `GET /api/scanner/mean-reversion` - RSI scanner

### Discipline
- `GET /api/discipline/daily` - Daily stats
- `GET /api/discipline/status` - Discipline status
- `GET /api/discipline/weekly` - Weekly stats
- `GET /api/discipline/calendar` - Monthly calendar

### News
- `GET /api/news` - Market news
- `GET /api/news/predictions` - Market predictions
- `GET /api/news/sentiment` - Market sentiment

## Risk Management Rules

| Rule | Value |
|------|-------|
| Stop Loss | 1% of entry |
| Target | 3% of entry |
| Trailing SL Step 1 | At +1%, SL → Entry |
| Trailing SL Step 2 | At +2%, SL → +1% |
| Daily SL Limit | 4 stop losses |
| Warning | At 3 stop losses |
| Lock Duration | Until midnight IST |

## Project Structure

```
tradeshield/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   ├── database/
│   │   └── schema.sql
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   └── package.json
└── README.md
```

## License

MIT License - Use at your own risk. Trading involves substantial risk of loss.

## Disclaimer

This software is for educational purposes only. Trading in derivatives involves substantial risk. The developers are not responsible for any financial losses incurred through the use of this software. Always do your own research and consider consulting a financial advisor.
