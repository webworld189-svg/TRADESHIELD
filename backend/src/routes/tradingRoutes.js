import express from 'express';
import {
  placeOrder,
  placePaperOrder,
  getActivePositions,
  getTradeHistory,
  manualExitPosition,
} from '../controllers/tradingController.js';
import { authenticateToken, checkDisciplineBlock } from '../middleware/auth.js';
import { orderLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/order', authenticateToken, checkDisciplineBlock, orderLimiter, placeOrder);
router.post('/paper-order', authenticateToken, orderLimiter, placePaperOrder);
router.get('/positions', authenticateToken, getActivePositions);
router.get('/history', authenticateToken, getTradeHistory);
router.post('/exit/:positionId', authenticateToken, manualExitPosition);

export default router;
