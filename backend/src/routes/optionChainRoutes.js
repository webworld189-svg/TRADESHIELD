import express from 'express';
import {
  getOptionChain,
  getExpiryList,
  getMaxPain,
  getPCR,
  subscribeToChain,
  getSpotPrice,
} from '../controllers/optionChainController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/:symbol', authenticateToken, getOptionChain);
router.get('/:symbol/expiries', authenticateToken, getExpiryList);
router.get('/:symbol/max-pain', authenticateToken, getMaxPain);
router.get('/:symbol/pcr', authenticateToken, getPCR);
router.post('/:symbol/subscribe', authenticateToken, subscribeToChain);
router.get('/:symbol/spot', authenticateToken, getSpotPrice);

export default router;
