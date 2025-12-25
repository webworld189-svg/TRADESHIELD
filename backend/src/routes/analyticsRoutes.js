import express from 'express';
import {
  getPortfolioAnalytics,
  getOIAnalysis,
  getOIChart,
  calculateMargin,
  exportTrades,
  getTaxReport,
  getPerformanceReport,
} from '../controllers/analyticsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/portfolio', authenticateToken, getPortfolioAnalytics);
router.get('/oi/:symbol', authenticateToken, getOIAnalysis);
router.get('/oi/:symbol/chart', authenticateToken, getOIChart);
router.post('/margin', authenticateToken, calculateMargin);
router.get('/export', authenticateToken, exportTrades);
router.get('/tax/:financialYear', authenticateToken, getTaxReport);
router.get('/performance', authenticateToken, getPerformanceReport);

export default router;
