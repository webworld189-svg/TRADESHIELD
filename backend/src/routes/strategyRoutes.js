import express from 'express';
import { getStrategies, buildStrategy, getPayoffChart } from '../controllers/strategyController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/list', authenticateToken, getStrategies);
router.post('/build', authenticateToken, buildStrategy);
router.get('/payoff', authenticateToken, getPayoffChart);

export default router;
