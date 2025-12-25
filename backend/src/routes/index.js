import express from 'express';
import authRoutes from './authRoutes.js';
import brokerRoutes from './brokerRoutes.js';
import tradingRoutes from './tradingRoutes.js';
import optionChainRoutes from './optionChainRoutes.js';
import scannerRoutes from './scannerRoutes.js';
import disciplineRoutes from './disciplineRoutes.js';
import newsRoutes from './newsRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import strategyRoutes from './strategyRoutes.js';
import alertRoutes from './alertRoutes.js';
import watchlistRoutes from './watchlistRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import calculatorRoutes from './calculatorRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/broker', brokerRoutes);
router.use('/trading', tradingRoutes);
router.use('/option-chain', optionChainRoutes);
router.use('/scanner', scannerRoutes);
router.use('/discipline', disciplineRoutes);
router.use('/news', newsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/strategy', strategyRoutes);
router.use('/alerts', alertRoutes);
router.use('/watchlist', watchlistRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/calculator', calculatorRoutes);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'TradeShield API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

export default router;
