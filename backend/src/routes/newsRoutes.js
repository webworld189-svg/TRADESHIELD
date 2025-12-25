import express from 'express';
import {
  getMarketNews,
  getTopGainersLosers,
  getMarketPredictions,
  getMarketSentiment,
} from '../controllers/newsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getMarketNews);
router.get('/gainers-losers', authenticateToken, getTopGainersLosers);
router.get('/predictions', authenticateToken, getMarketPredictions);
router.get('/sentiment', authenticateToken, getMarketSentiment);

export default router;
