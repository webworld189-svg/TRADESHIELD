import express from 'express';
import cors from 'cors';
import { mockDb } from './config/mockDb.js';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'mock-jwt-secret-for-testing-only-32chars';

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Auth middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  const result = await mockDb.createUser(email, password, name);
  
  if (result.error) {
    return res.status(400).json({ success: false, error: result.error.message });
  }
  
  const token = jwt.sign({ userId: result.data.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, data: { user: result.data, token } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await mockDb.getUser(email);
  
  if (result.error || result.data.password !== password) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ userId: result.data.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, data: { user: { ...result.data, password: undefined }, token } });
});

app.get('/api/auth/profile', auth, async (req, res) => {
  const result = await mockDb.getUserById(req.userId);
  if (result.error) return res.status(404).json({ success: false, error: 'User not found' });
  res.json({ success: true, data: result.data });
});

// Broker Routes
app.get('/api/broker/status', auth, (req, res) => {
  res.json({ success: true, data: { connected: false, clientId: null } });
});

app.post('/api/broker/connect', auth, (req, res) => {
  res.json({ success: true, data: { connected: true, message: 'Mock connection successful' } });
});

// Trading Routes
let livePositions = [];
let paperPositions = [];
let tradeHistory = [];

app.get('/api/trading/positions', auth, (req, res) => {
  const isPaper = req.query.isPaper === 'true';
  res.json({ success: true, data: isPaper ? paperPositions : livePositions });
});

app.get('/api/trading/history', auth, (req, res) => {
  res.json({ success: true, data: tradeHistory });
});

app.get('/api/trading/daily-stats', auth, (req, res) => {
  const allPositions = [...livePositions, ...paperPositions];
  const unrealizedPnL = allPositions.reduce((sum, p) => sum + (p.pnl || 0), 0);
  const realizedPnL = tradeHistory.reduce((sum, t) => sum + (t.pnl || 0), 0);
  
  res.json({
    success: true,
    data: {
      totalPnL: realizedPnL + unrealizedPnL,
      realizedPnL,
      unrealizedPnL,
      activePositions: allPositions.length,
      todayTrades: tradeHistory.length + allPositions.length,
    }
  });
});

app.post('/api/trading/order', auth, (req, res) => {
  const { tradingSymbol, quantity, transactionType, price, productType } = req.body;
  const orderId = `ORD-${Date.now()}`;
  
  // Create position
  const position = {
    id: orderId,
    symbol: tradingSymbol,
    qty: quantity,
    entryPrice: price || 100,
    ltp: price || 100,
    pnl: Math.floor(Math.random() * 1000) - 200,
    type: transactionType,
    productType,
    sl: (price || 100) * 0.99,
    target: (price || 100) * 1.03,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
  
  livePositions.push(position);
  
  res.json({ 
    success: true, 
    data: { 
      orderId, 
      message: 'Live order placed successfully',
      position 
    } 
  });
});

app.post('/api/trading/paper-order', auth, (req, res) => {
  const { tradingSymbol, quantity, transactionType, price, productType } = req.body;
  const orderId = `PAPER-${Date.now()}`;
  
  // Create paper position
  const position = {
    id: orderId,
    symbol: tradingSymbol,
    qty: quantity,
    entryPrice: price || 100,
    ltp: price || 100,
    pnl: Math.floor(Math.random() * 500) - 100,
    type: transactionType,
    productType,
    sl: (price || 100) * 0.99,
    target: (price || 100) * 1.03,
    status: 'ACTIVE',
    isPaper: true,
    createdAt: new Date().toISOString(),
  };
  
  paperPositions.push(position);
  
  res.json({ 
    success: true, 
    data: { 
      orderId, 
      message: 'Paper order placed successfully',
      position 
    } 
  });
});

app.post('/api/trading/exit/:positionId', auth, (req, res) => {
  const { positionId } = req.params;
  
  // Find and remove from live positions
  const liveIdx = livePositions.findIndex(p => p.id === positionId);
  if (liveIdx !== -1) {
    const [position] = livePositions.splice(liveIdx, 1);
    tradeHistory.push({ ...position, exitedAt: new Date().toISOString() });
    return res.json({ success: true, data: { message: 'Position exited' } });
  }
  
  // Find and remove from paper positions
  const paperIdx = paperPositions.findIndex(p => p.id === positionId);
  if (paperIdx !== -1) {
    const [position] = paperPositions.splice(paperIdx, 1);
    tradeHistory.push({ ...position, exitedAt: new Date().toISOString() });
    return res.json({ success: true, data: { message: 'Paper position exited' } });
  }
  
  res.status(404).json({ success: false, error: 'Position not found' });
});

// F&O Stock Data for mock
const fnoStockData = {
  // Indices
  NIFTY: { spotPrice: 24250, lotSize: 25, step: 50 },
  BANKNIFTY: { spotPrice: 52100, lotSize: 15, step: 100 },
  FINNIFTY: { spotPrice: 23500, lotSize: 25, step: 50 },
  MIDCPNIFTY: { spotPrice: 12800, lotSize: 50, step: 25 },
  // Banking
  HDFCBANK: { spotPrice: 1750, lotSize: 550, step: 10 },
  ICICIBANK: { spotPrice: 1280, lotSize: 700, step: 10 },
  SBIN: { spotPrice: 840, lotSize: 750, step: 5 },
  KOTAKBANK: { spotPrice: 1780, lotSize: 400, step: 10 },
  AXISBANK: { spotPrice: 1150, lotSize: 625, step: 10 },
  // IT
  TCS: { spotPrice: 4250, lotSize: 175, step: 25 },
  INFY: { spotPrice: 1920, lotSize: 400, step: 10 },
  WIPRO: { spotPrice: 580, lotSize: 1500, step: 5 },
  HCLTECH: { spotPrice: 1850, lotSize: 350, step: 10 },
  TECHM: { spotPrice: 1720, lotSize: 600, step: 10 },
  // Oil & Gas
  RELIANCE: { spotPrice: 1280, lotSize: 250, step: 10 },
  ONGC: { spotPrice: 275, lotSize: 1925, step: 2.5 },
  BPCL: { spotPrice: 340, lotSize: 1800, step: 2.5 },
  // Auto
  TATAMOTORS: { spotPrice: 780, lotSize: 550, step: 5 },
  MARUTI: { spotPrice: 11200, lotSize: 50, step: 100 },
  'M&M': { spotPrice: 3050, lotSize: 350, step: 25 },
  BAJAJ_AUTO: { spotPrice: 9200, lotSize: 125, step: 50 },
  // Pharma
  SUNPHARMA: { spotPrice: 1920, lotSize: 350, step: 10 },
  DRREDDY: { spotPrice: 1280, lotSize: 125, step: 10 },
  CIPLA: { spotPrice: 1520, lotSize: 650, step: 10 },
  // Metals
  TATASTEEL: { spotPrice: 145, lotSize: 4061, step: 1 },
  JSWSTEEL: { spotPrice: 980, lotSize: 675, step: 5 },
  HINDALCO: { spotPrice: 640, lotSize: 1075, step: 5 },
  VEDL: { spotPrice: 480, lotSize: 1650, step: 5 },
  // FMCG
  HINDUNILVR: { spotPrice: 2380, lotSize: 300, step: 10 },
  ITC: { spotPrice: 480, lotSize: 1600, step: 5 },
  TITAN: { spotPrice: 3680, lotSize: 175, step: 25 },
  // Others
  LT: { spotPrice: 3650, lotSize: 150, step: 25 },
  ADANIENT: { spotPrice: 2450, lotSize: 250, step: 25 },
  ADANIPORTS: { spotPrice: 1180, lotSize: 625, step: 10 },
  BHARTIARTL: { spotPrice: 1680, lotSize: 475, step: 10 },
  POWERGRID: { spotPrice: 320, lotSize: 2700, step: 2.5 },
  NTPC: { spotPrice: 390, lotSize: 1800, step: 2.5 },
  TATAPOWER: { spotPrice: 420, lotSize: 1350, step: 2.5 },
  BAJFINANCE: { spotPrice: 7200, lotSize: 125, step: 50 },
  BAJAJFINSV: { spotPrice: 1620, lotSize: 500, step: 10 },
  ASIANPAINT: { spotPrice: 2280, lotSize: 200, step: 10 },
  ULTRACEMCO: { spotPrice: 11500, lotSize: 50, step: 100 },
  INDIGO: { spotPrice: 4550, lotSize: 175, step: 25 },
  ZOMATO: { spotPrice: 285, lotSize: 2900, step: 2.5 },
  PAYTM: { spotPrice: 920, lotSize: 800, step: 5 },
  DMART: { spotPrice: 3450, lotSize: 125, step: 25 },
  COALINDIA: { spotPrice: 480, lotSize: 2400, step: 5 },
  HAL: { spotPrice: 4350, lotSize: 150, step: 25 },
  BEL: { spotPrice: 295, lotSize: 2750, step: 2.5 },
  IRCTC: { spotPrice: 780, lotSize: 625, step: 5 },
  DLF: { spotPrice: 850, lotSize: 825, step: 5 },
  APOLLOHOSP: { spotPrice: 7200, lotSize: 125, step: 50 },
  DIXON: { spotPrice: 16500, lotSize: 50, step: 100 },
  POLYCAB: { spotPrice: 7100, lotSize: 125, step: 50 },
};

// Option Chain Routes
app.get('/api/option-chain/:symbol', auth, (req, res) => {
  const { symbol } = req.params;
  const upperSymbol = symbol.toUpperCase();
  
  // Get stock data or use defaults
  const stockData = fnoStockData[upperSymbol] || {
    spotPrice: 1000 + Math.floor(Math.random() * 2000),
    lotSize: 500,
    step: 10
  };
  
  const { spotPrice, lotSize, step } = stockData;
  
  const chain = [];
  for (let i = -10; i <= 10; i++) {
    const strike = Math.round(spotPrice / step) * step + (i * step);
    chain.push({
      strike,
      isATM: i === 0,
      isITM: { call: strike < spotPrice, put: strike > spotPrice },
      call: {
        symbol: `${upperSymbol}${strike}CE`,
        token: `${strike}CE`,
        ltp: Math.max(5, Math.round((spotPrice - strike + 100) * (0.5 + Math.random() * 0.5))),
        change: (Math.random() - 0.5) * 20,
        oi: Math.floor(Math.random() * 500000),
        delta: (0.5 - i * 0.05).toFixed(2),
        theta: (-2 - Math.random() * 3).toFixed(2),
        iv: (15 + Math.random() * 10).toFixed(2),
      },
      put: {
        symbol: `${upperSymbol}${strike}PE`,
        token: `${strike}PE`,
        ltp: Math.max(5, Math.round((strike - spotPrice + 100) * (0.5 + Math.random() * 0.5))),
        change: (Math.random() - 0.5) * 20,
        oi: Math.floor(Math.random() * 500000),
        delta: (-0.5 + i * 0.05).toFixed(2),
        theta: (-2 - Math.random() * 3).toFixed(2),
        iv: (15 + Math.random() * 10).toFixed(2),
      },
    });
  }
  
  res.json({
    success: true,
    data: {
      symbol: upperSymbol,
      spotPrice,
      atmStrike: Math.round(spotPrice / step) * step,
      expiry: '26-DEC-2024',
      lotSize,
      chain,
    },
  });
});

// Strategy Builder Routes
app.post('/api/strategy/build', auth, (req, res) => {
  const { strategyId, symbol, lots } = req.body;
  const spotPrice = fnoStockData[symbol]?.spotPrice || 24250;
  const lotSize = fnoStockData[symbol]?.lotSize || 25;
  const step = fnoStockData[symbol]?.step || 50;
  const atmStrike = Math.round(spotPrice / step) * step;
  
  let legs = [];
  let summary = {};
  let greeks = { delta: 0, theta: 0, gamma: 0, vega: 0 };
  let analysis = {};
  
  switch (strategyId) {
    case 'LONG_STRADDLE':
      legs = [
        { legNumber: 1, action: 'BUY', strike: atmStrike, type: 'CE', ltp: 150, quantity: lots * lotSize, netPremium: -150 * lots * lotSize, delta: 0.5 },
        { legNumber: 2, action: 'BUY', strike: atmStrike, type: 'PE', ltp: 145, quantity: lots * lotSize, netPremium: -145 * lots * lotSize, delta: -0.5 },
      ];
      summary = { maxProfit: Infinity, maxLoss: -(150 + 145) * lots * lotSize, totalPremium: -(150 + 145) * lots * lotSize, netCredit: false, breakevens: [atmStrike - 295, atmStrike + 295] };
      greeks = { delta: 0, theta: -25 * lots, gamma: 0.08, vega: 15 * lots };
      analysis = { outlook: 'Neutral (expecting big move)', volatilityView: 'Long Volatility', timeDecay: 'Works Against', recommendation: ['Best before major events', 'Exit if IV drops significantly'] };
      break;
    case 'SHORT_STRADDLE':
      legs = [
        { legNumber: 1, action: 'SELL', strike: atmStrike, type: 'CE', ltp: 150, quantity: lots * lotSize, netPremium: 150 * lots * lotSize, delta: -0.5 },
        { legNumber: 2, action: 'SELL', strike: atmStrike, type: 'PE', ltp: 145, quantity: lots * lotSize, netPremium: 145 * lots * lotSize, delta: 0.5 },
      ];
      summary = { maxProfit: (150 + 145) * lots * lotSize, maxLoss: -Infinity, totalPremium: (150 + 145) * lots * lotSize, netCredit: true, breakevens: [atmStrike - 295, atmStrike + 295] };
      greeks = { delta: 0, theta: 25 * lots, gamma: -0.08, vega: -15 * lots };
      analysis = { outlook: 'Neutral (expecting range-bound)', volatilityView: 'Short Volatility', timeDecay: 'Works For', recommendation: ['Avoid before major events', 'Use strict stop loss'] };
      break;
    case 'IRON_CONDOR':
      legs = [
        { legNumber: 1, action: 'SELL', strike: atmStrike - step, type: 'PE', ltp: 80, quantity: lots * lotSize, netPremium: 80 * lots * lotSize, delta: 0.3 },
        { legNumber: 2, action: 'BUY', strike: atmStrike - step * 2, type: 'PE', ltp: 40, quantity: lots * lotSize, netPremium: -40 * lots * lotSize, delta: -0.15 },
        { legNumber: 3, action: 'SELL', strike: atmStrike + step, type: 'CE', ltp: 75, quantity: lots * lotSize, netPremium: 75 * lots * lotSize, delta: -0.3 },
        { legNumber: 4, action: 'BUY', strike: atmStrike + step * 2, type: 'CE', ltp: 35, quantity: lots * lotSize, netPremium: -35 * lots * lotSize, delta: 0.15 },
      ];
      summary = { maxProfit: (80 + 75 - 40 - 35) * lots * lotSize, maxLoss: -step * lots * lotSize + (80 + 75 - 40 - 35) * lots * lotSize, totalPremium: 80 * lots * lotSize, netCredit: true, breakevens: [atmStrike - step - 80, atmStrike + step + 75] };
      greeks = { delta: 0, theta: 18 * lots, gamma: -0.04, vega: -10 * lots };
      analysis = { outlook: 'Neutral (range-bound)', volatilityView: 'Short Volatility', timeDecay: 'Works For', recommendation: ['Best in low volatility', 'Defined risk strategy'] };
      break;
    default:
      legs = [
        { legNumber: 1, action: 'BUY', strike: atmStrike, type: 'CE', ltp: 150, quantity: lots * lotSize, netPremium: -150 * lots * lotSize, delta: 0.5 },
      ];
      summary = { maxProfit: Infinity, maxLoss: -150 * lots * lotSize, totalPremium: -150 * lots * lotSize, netCredit: false, breakevens: [atmStrike + 150] };
      greeks = { delta: 0.5 * lots, theta: -12 * lots, gamma: 0.04, vega: 8 * lots };
      analysis = { outlook: 'Bullish', volatilityView: 'Long Volatility', timeDecay: 'Works Against', recommendation: ['Best for directional plays'] };
  }
  
  res.json({
    success: true,
    data: {
      strategyId,
      symbol,
      spotPrice,
      atmStrike,
      legs,
      summary,
      greeks,
      analysis,
      margin: { totalMargin: Math.abs(summary.maxLoss) || 50000 * lots },
    },
  });
});

// Discipline Routes
app.get('/api/discipline/daily', auth, (req, res) => {
  res.json({
    success: true,
    data: {
      totalTrades: 3,
      totalPnL: 2500,
      targetHitCount: 2,
      stopLossCount: 1,
      isBlocked: false,
    },
  });
});

app.get('/api/discipline/status', auth, (req, res) => {
  res.json({ success: true, data: { isBlocked: false, slCount: 1, warningLevel: 0 } });
});

app.get('/api/discipline/weekly', auth, (req, res) => {
  res.json({
    success: true,
    data: {
      summary: { totalTrades: 15, totalPnL: 12500, winRate: 65, totalSL: 5, daysBlocked: 0 },
      days: [],
    },
  });
});

// Scanner Routes - All 19 Scanners
app.get('/api/scanner/all', auth, (req, res) => {
  const scannerData = {
    // Price Action Scanners
    orbBreakout: [
      { symbol: 'NIFTY', direction: 'BULLISH', ltp: 24280, confidence: 88, strategy: 'ORB Breakout', change: 0.45 },
      { symbol: 'INFY', direction: 'BEARISH', ltp: 1520, confidence: 75, strategy: 'ORB Breakout', change: -0.82 },
    ],
    pdhPdl: [
      { symbol: 'RELIANCE', direction: 'BULLISH', ltp: 2485, confidence: 82, strategy: 'PDH Cross', change: 1.2 },
      { symbol: 'TATASTEEL', direction: 'BEARISH', ltp: 142, confidence: 78, strategy: 'PDL Cross', change: -1.5 },
    ],
    gapUpDown: [
      { symbol: 'HCLTECH', direction: 'BULLISH', ltp: 1890, confidence: 85, strategy: 'Gap Up', change: 2.3 },
      { symbol: 'WIPRO', direction: 'BEARISH', ltp: 485, confidence: 72, strategy: 'Gap Down', change: -1.8 },
      { symbol: 'SBIN', direction: 'BULLISH', ltp: 825, confidence: 80, strategy: 'Gap Up', change: 1.9 },
    ],
    week52: [
      { symbol: 'TRENT', direction: 'BULLISH', ltp: 7250, confidence: 92, strategy: '52W High', change: 3.5 },
      { symbol: 'ZOMATO', direction: 'BULLISH', ltp: 285, confidence: 88, strategy: '52W High', change: 4.2 },
    ],

    // Volume Based Scanners
    volumeShockers: [
      { symbol: 'RELIANCE', direction: 'BULLISH', ltp: 2450, confidence: 85, strategy: 'Volume Shocker', change: 1.8 },
      { symbol: 'TCS', direction: 'BULLISH', ltp: 3890, confidence: 78, strategy: 'Volume Shocker', change: 0.9 },
      { symbol: 'BAJFINANCE', direction: 'BULLISH', ltp: 7420, confidence: 82, strategy: 'Volume Shocker', change: 2.1 },
    ],
    volumeBreakout: [
      { symbol: 'ICICIBANK', direction: 'BULLISH', ltp: 1285, confidence: 86, strategy: 'Vol Breakout', change: 1.6 },
      { symbol: 'AXISBANK', direction: 'BULLISH', ltp: 1180, confidence: 79, strategy: 'Vol Breakout', change: 1.3 },
    ],
    unusualVolume: [
      { symbol: 'ADANIENT', direction: 'BULLISH', ltp: 2920, confidence: 75, strategy: 'Unusual Vol', change: 2.8 },
      { symbol: 'LT', direction: 'BEARISH', ltp: 3650, confidence: 71, strategy: 'Unusual Vol', change: -0.9 },
    ],

    // Technical Indicator Scanners
    vwapCross: [
      { symbol: 'HDFCBANK', direction: 'BULLISH', ltp: 1680, confidence: 82, strategy: 'VWAP Cross Up', change: 0.7 },
      { symbol: 'KOTAKBANK', direction: 'BEARISH', ltp: 1820, confidence: 76, strategy: 'VWAP Cross Down', change: -0.5 },
    ],
    emaCrossover: [
      { symbol: 'MARUTI', direction: 'BULLISH', ltp: 12450, confidence: 84, strategy: '9/21 EMA Cross', change: 1.4 },
      { symbol: 'M&M', direction: 'BULLISH', ltp: 3120, confidence: 81, strategy: '9/21 EMA Cross', change: 1.1 },
      { symbol: 'BHARTIARTL', direction: 'BEARISH', ltp: 1680, confidence: 77, strategy: '9/21 EMA Cross', change: -0.8 },
    ],
    rsiDivergence: [
      { symbol: 'SUNPHARMA', direction: 'BULLISH', ltp: 1920, confidence: 79, strategy: 'RSI Oversold', change: 0.6 },
      { symbol: 'DRREDDY', direction: 'BEARISH', ltp: 6850, confidence: 74, strategy: 'RSI Overbought', change: -0.4 },
    ],
    macdCrossover: [
      { symbol: 'TITAN', direction: 'BULLISH', ltp: 3680, confidence: 83, strategy: 'MACD Cross Up', change: 1.5 },
      { symbol: 'HINDUNILVR', direction: 'BEARISH', ltp: 2420, confidence: 72, strategy: 'MACD Cross Down', change: -0.7 },
    ],
    bollingerBand: [
      { symbol: 'ASIANPAINT', direction: 'BULLISH', ltp: 2890, confidence: 76, strategy: 'Lower BB Touch', change: 0.8 },
      { symbol: 'NESTLEIND', direction: 'BEARISH', ltp: 2650, confidence: 73, strategy: 'Upper BB Touch', change: -0.3 },
    ],

    // Momentum Scanners
    topGainers: [
      { symbol: 'TRENT', direction: 'BULLISH', ltp: 7250, confidence: 95, strategy: 'Top Gainer', change: 4.8 },
      { symbol: 'ZOMATO', direction: 'BULLISH', ltp: 285, confidence: 92, strategy: 'Top Gainer', change: 4.2 },
      { symbol: 'ADANIPORTS', direction: 'BULLISH', ltp: 1420, confidence: 88, strategy: 'Top Gainer', change: 3.5 },
      { symbol: 'POWERGRID', direction: 'BULLISH', ltp: 342, confidence: 85, strategy: 'Top Gainer', change: 3.1 },
    ],
    topLosers: [
      { symbol: 'TECHM', direction: 'BEARISH', ltp: 1680, confidence: 90, strategy: 'Top Loser', change: -3.2 },
      { symbol: 'WIPRO', direction: 'BEARISH', ltp: 485, confidence: 87, strategy: 'Top Loser', change: -2.8 },
      { symbol: 'HEROMOTOCO', direction: 'BEARISH', ltp: 4520, confidence: 82, strategy: 'Top Loser', change: -2.1 },
    ],
    momentumBurst: [
      { symbol: 'TATAMOTORS', direction: 'BULLISH', ltp: 1050, confidence: 86, strategy: 'Momentum Burst', change: 2.9 },
      { symbol: 'JSWSTEEL', direction: 'BULLISH', ltp: 945, confidence: 81, strategy: 'Momentum Burst', change: 2.4 },
    ],
    meanReversion: [
      { symbol: 'COALINDIA', direction: 'BULLISH', ltp: 485, confidence: 77, strategy: 'Mean Reversion', change: 0.3 },
      { symbol: 'ONGC', direction: 'BULLISH', ltp: 268, confidence: 74, strategy: 'Mean Reversion', change: 0.5 },
    ],

    // Options Specific Scanners
    oiBuildup: [
      { symbol: 'NIFTY 24300 CE', direction: 'BULLISH', ltp: 185, confidence: 84, strategy: 'Long Buildup', change: 12.5 },
      { symbol: 'BANKNIFTY 52000 PE', direction: 'BEARISH', ltp: 320, confidence: 80, strategy: 'Short Buildup', change: -8.2 },
      { symbol: 'NIFTY 24200 PE', direction: 'BEARISH', ltp: 145, confidence: 78, strategy: 'Long Buildup', change: 15.3 },
    ],
    pcrChange: [
      { symbol: 'NIFTY', direction: 'BULLISH', ltp: 24250, confidence: 82, strategy: 'PCR Rising', change: 0.85 },
      { symbol: 'BANKNIFTY', direction: 'BEARISH', ltp: 52100, confidence: 76, strategy: 'PCR Falling', change: 0.72 },
    ],
    ivSurge: [
      { symbol: 'NIFTY 24350 CE', direction: 'BULLISH', ltp: 125, confidence: 79, strategy: 'IV Surge', change: 22.5 },
      { symbol: 'RELIANCE 2500 CE', direction: 'BULLISH', ltp: 45, confidence: 75, strategy: 'IV Surge', change: 18.2 },
    ],
  };

  // Calculate summary
  let totalBullish = 0, totalBearish = 0;
  Object.values(scannerData).forEach(signals => {
    signals.forEach(s => {
      if (s.direction === 'BULLISH') totalBullish++;
      else totalBearish++;
    });
  });

  res.json({
    success: true,
    data: {
      ...scannerData,
      summary: { 
        totalSignals: totalBullish + totalBearish, 
        bullishSignals: totalBullish, 
        bearishSignals: totalBearish, 
        lastScan: new Date().toISOString() 
      },
    },
  });
});

// Premium Scanner - Top 5 Gainers & Top 5 Losers (70% Probability)
// Based on 13 conditions for Bullish/Bearish entry
app.get('/api/scanner/premium', auth, (req, res) => {
  // FNO stocks matching all 13 bullish conditions
  const topGainers = [
    { 
      symbol: 'TRENT', 
      sector: 'Retail', 
      ltp: 7250, 
      change: 4.8, 
      conditionsMet: 13,
      conditions: {
        marketStrong: true,
        positiveNews: true,
        sectorOutperform: true,
        oiLongBuildup: true,
        aboveEma200: true,
        aboveVwap: true,
        openAboveR4: true,
        cleanGapUp: true,
        firstCandlesGreen: true,
        volumeExpansion: true,
        deliveryIncrease: true,
        sidewaysBreakout: true,
        highProbability: true
      }
    },
    { 
      symbol: 'ZOMATO', 
      sector: 'Internet', 
      ltp: 285, 
      change: 4.2, 
      conditionsMet: 12,
      conditions: {
        marketStrong: true,
        positiveNews: true,
        sectorOutperform: true,
        oiLongBuildup: true,
        aboveEma200: true,
        aboveVwap: true,
        openAboveR4: true,
        cleanGapUp: true,
        firstCandlesGreen: true,
        volumeExpansion: true,
        deliveryIncrease: false,
        sidewaysBreakout: true,
        highProbability: true
      }
    },
    { 
      symbol: 'POLICYBZR', 
      sector: 'Insurance', 
      ltp: 1890, 
      change: 3.8, 
      conditionsMet: 12,
      conditions: {
        marketStrong: true,
        positiveNews: true,
        sectorOutperform: true,
        oiLongBuildup: true,
        aboveEma200: true,
        aboveVwap: true,
        openAboveR4: false,
        cleanGapUp: true,
        firstCandlesGreen: true,
        volumeExpansion: true,
        deliveryIncrease: true,
        sidewaysBreakout: true,
        highProbability: true
      }
    },
    { 
      symbol: 'ADANIENT', 
      sector: 'Conglomerate', 
      ltp: 2850, 
      change: 3.5, 
      conditionsMet: 11,
      conditions: {
        marketStrong: true,
        positiveNews: true,
        sectorOutperform: true,
        oiLongBuildup: true,
        aboveEma200: true,
        aboveVwap: true,
        openAboveR4: true,
        cleanGapUp: true,
        firstCandlesGreen: false,
        volumeExpansion: true,
        deliveryIncrease: true,
        sidewaysBreakout: false,
        highProbability: true
      }
    },
    { 
      symbol: 'TATAMOTORS', 
      sector: 'Auto', 
      ltp: 985, 
      change: 3.2, 
      conditionsMet: 11,
      conditions: {
        marketStrong: true,
        positiveNews: true,
        sectorOutperform: true,
        oiLongBuildup: true,
        aboveEma200: true,
        aboveVwap: true,
        openAboveR4: true,
        cleanGapUp: false,
        firstCandlesGreen: true,
        volumeExpansion: true,
        deliveryIncrease: true,
        sidewaysBreakout: false,
        highProbability: true
      }
    },
  ];

  // FNO stocks matching all 13 bearish conditions
  const topLosers = [
    { 
      symbol: 'INDUSINDBK', 
      sector: 'Banking', 
      ltp: 1020, 
      change: -4.5, 
      conditionsMet: 13,
      conditions: {
        marketWeak: true,
        negativeNews: true,
        sectorUnderperform: true,
        oiShortBuildup: true,
        belowEma200: true,
        belowVwap: true,
        openBelowS4: true,
        cleanGapDown: true,
        firstCandlesRed: true,
        sellingVolume: true,
        deliveryDecrease: true,
        sidewaysBreakdown: true,
        highProbability: true
      }
    },
    { 
      symbol: 'FEDERALBNK', 
      sector: 'Banking', 
      ltp: 158, 
      change: -3.8, 
      conditionsMet: 12,
      conditions: {
        marketWeak: true,
        negativeNews: true,
        sectorUnderperform: true,
        oiShortBuildup: true,
        belowEma200: true,
        belowVwap: true,
        openBelowS4: true,
        cleanGapDown: true,
        firstCandlesRed: true,
        sellingVolume: false,
        deliveryDecrease: true,
        sidewaysBreakdown: true,
        highProbability: true
      }
    },
    { 
      symbol: 'BANDHANBNK', 
      sector: 'Banking', 
      ltp: 185, 
      change: -3.5, 
      conditionsMet: 12,
      conditions: {
        marketWeak: true,
        negativeNews: true,
        sectorUnderperform: true,
        oiShortBuildup: true,
        belowEma200: true,
        belowVwap: true,
        openBelowS4: false,
        cleanGapDown: true,
        firstCandlesRed: true,
        sellingVolume: true,
        deliveryDecrease: true,
        sidewaysBreakdown: true,
        highProbability: true
      }
    },
    { 
      symbol: 'PNB', 
      sector: 'Banking', 
      ltp: 98, 
      change: -3.2, 
      conditionsMet: 11,
      conditions: {
        marketWeak: true,
        negativeNews: true,
        sectorUnderperform: true,
        oiShortBuildup: true,
        belowEma200: true,
        belowVwap: true,
        openBelowS4: true,
        cleanGapDown: false,
        firstCandlesRed: true,
        sellingVolume: true,
        deliveryDecrease: true,
        sidewaysBreakdown: false,
        highProbability: true
      }
    },
    { 
      symbol: 'IDEA', 
      sector: 'Telecom', 
      ltp: 12.5, 
      change: -2.8, 
      conditionsMet: 11,
      conditions: {
        marketWeak: true,
        negativeNews: true,
        sectorUnderperform: true,
        oiShortBuildup: true,
        belowEma200: true,
        belowVwap: true,
        openBelowS4: true,
        cleanGapDown: true,
        firstCandlesRed: false,
        sellingVolume: true,
        deliveryDecrease: false,
        sidewaysBreakdown: true,
        highProbability: true
      }
    },
  ];

  res.json({
    topGainers,
    topLosers,
    lastUpdated: new Date().toISOString(),
    probability: 70,
  });
});

// News Routes
app.get('/api/news', auth, (req, res) => {
  res.json({
    success: true,
    data: [
      { title: 'Markets rally on positive FII inflows', source: 'Economic Times', sentiment: { tag: 'BULLISH' } },
      { title: 'RBI keeps rates unchanged', source: 'Moneycontrol', sentiment: { tag: 'NEUTRAL' } },
      { title: 'IT stocks under pressure', source: 'LiveMint', sentiment: { tag: 'BEARISH' } },
    ],
  });
});

app.get('/api/news/predictions', auth, (req, res) => {
  res.json({
    success: true,
    data: {
      nifty: { currentLevel: 24250, predictedDirection: 'BULLISH', probability: 72 },
      bankNifty: { currentLevel: 52100, predictedDirection: 'BULLISH', probability: 68 },
    },
  });
});

app.get('/api/news/sentiment', auth, (req, res) => {
  res.json({
    success: true,
    data: { overall: 'BULLISH', score: 65, bullishNews: 8, neutralNews: 4, bearishNews: 3 },
  });
});

// Alerts Routes
app.get('/api/alerts', auth, async (req, res) => {
  const result = await mockDb.getAlerts(req.userId);
  res.json({ success: true, data: result.data });
});

app.post('/api/alerts', auth, async (req, res) => {
  const result = await mockDb.createAlert(req.userId, req.body);
  res.json({ success: true, data: result.data });
});

app.get('/api/alerts/types', auth, (req, res) => {
  res.json({
    success: true,
    data: {
      types: [
        { id: 'PRICE', name: 'Price Alert' },
        { id: 'VOLUME', name: 'Volume Alert' },
      ],
      conditions: [
        { id: 'ABOVE', name: 'Goes Above' },
        { id: 'BELOW', name: 'Goes Below' },
      ],
    },
  });
});

// Watchlist Routes
app.get('/api/watchlist', auth, async (req, res) => {
  const result = await mockDb.getWatchlist(req.userId);
  res.json({ success: true, data: result.data });
});

app.post('/api/watchlist', auth, async (req, res) => {
  const result = await mockDb.addToWatchlist(req.userId, req.body);
  res.json({ success: true, data: result.data });
});

// Analytics Routes  
app.get('/api/analytics/portfolio', auth, (req, res) => {
  res.json({
    success: true,
    data: {
      summary: { totalTrades: 45, winningTrades: 28, losingTrades: 17, winRate: 62.2, totalPnL: 45000, avgPnL: 1000, avgWin: 2500, avgLoss: 1200, profitFactor: 2.1, expectancy: 650 },
      riskMetrics: { maxDrawdown: 15000, maxDrawdownPercent: 12.5, sharpeRatio: 1.8, sortinoRatio: 2.2, calmarRatio: 3.0, valueAtRisk95: -3500, valueAtRisk99: -5000 },
      streaks: { current: 3, maxWin: 7, maxLoss: 3 },
      dailyPnL: [],
      symbolStats: [{ symbol: 'NIFTY', count: 30, pnl: 35000, winRate: 65 }, { symbol: 'BANKNIFTY', count: 15, pnl: 10000, winRate: 55 }],
      riskRating: { rating: 'GOOD', score: 4, color: 'green' },
    },
  });
});

// Calculator Routes
app.post('/api/calculator/position-size', auth, (req, res) => {
  const { accountBalance, riskPercentage, entryPrice, stopLossPrice, lotSize } = req.body;
  const riskAmount = accountBalance * (riskPercentage / 100);
  const riskPerUnit = Math.abs(entryPrice - stopLossPrice);
  const lots = Math.floor((riskAmount / riskPerUnit) / lotSize);
  
  res.json({
    success: true,
    data: {
      recommendedLots: lots,
      recommendedQuantity: lots * lotSize,
      riskPerUnit,
      maxRiskAmount: riskAmount,
      actualRiskAmount: riskPerUnit * lots * lotSize,
      actualRiskPercent: ((riskPerUnit * lots * lotSize) / accountBalance * 100).toFixed(2),
      reward1R: entryPrice + riskPerUnit,
      reward2R: entryPrice + riskPerUnit * 2,
      reward3R: entryPrice + riskPerUnit * 3,
    },
  });
});

app.post('/api/calculator/brokerage', auth, (req, res) => {
  const { buyPrice, sellPrice, quantity } = req.body;
  const turnover = (buyPrice + sellPrice) * quantity;
  const brokerage = 40;
  const stt = turnover * 0.0001;
  const charges = brokerage + stt + 10 + 5;
  
  res.json({
    success: true,
    data: {
      turnover,
      breakdown: { brokerage, stt: stt.toFixed(2), transactionCharges: 10, gst: 7.2, sebiCharges: 0.5, stampDuty: 2 },
      totalCharges: charges.toFixed(2),
      grossPnL: (sellPrice - buyPrice) * quantity,
      netPnL: ((sellPrice - buyPrice) * quantity - charges).toFixed(2),
      breakeven: (buyPrice + charges / quantity).toFixed(2),
    },
  });
});

app.post('/api/calculator/risk-reward', auth, (req, res) => {
  const { entryPrice, stopLoss, target, quantity } = req.body;
  const risk = Math.abs(entryPrice - stopLoss) * quantity;
  const reward = Math.abs(target - entryPrice) * quantity;
  const ratio = (reward / risk).toFixed(2);
  
  res.json({
    success: true,
    data: { risk, reward, ratio, isAcceptable: ratio >= 2, recommendation: ratio >= 2 ? 'Good' : 'Poor' },
  });
});

app.post('/api/calculator/compounding', auth, (req, res) => {
  const { startingBalance, monthlyReturn, months } = req.body;
  const projections = [];
  let balance = startingBalance;
  
  for (let i = 1; i <= months; i++) {
    balance *= (1 + monthlyReturn / 100);
    projections.push({ month: i, balance: Math.round(balance) });
  }
  
  res.json({
    success: true,
    data: { projections, finalBalance: Math.round(balance), totalGain: Math.round(balance - startingBalance), totalGainPercent: (((balance - startingBalance) / startingBalance) * 100).toFixed(2) },
  });
});

// Strategy Routes
app.get('/api/strategy/list', auth, (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'LONG_STRADDLE', name: 'Long Straddle', legCount: 2 },
      { id: 'SHORT_STRADDLE', name: 'Short Straddle', legCount: 2 },
      { id: 'IRON_CONDOR', name: 'Iron Condor', legCount: 4 },
    ],
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'TradeShield Mock API running', mode: 'MOCK' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 TradeShield Mock Server running on http://localhost:${PORT}`);
  console.log(`📊 Mode: MOCK (No database required)`);
  console.log(`\n✅ You can now test the UI!\n`);
});
