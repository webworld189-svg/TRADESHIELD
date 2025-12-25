import express from 'express';
import {
  connectBroker,
  disconnectBroker,
  getBrokerStatus,
  refreshBrokerSession,
  getPositions,
} from '../controllers/brokerController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/connect', authenticateToken, connectBroker);
router.post('/disconnect', authenticateToken, disconnectBroker);
router.get('/status', authenticateToken, getBrokerStatus);
router.post('/refresh', authenticateToken, refreshBrokerSession);
router.get('/positions', authenticateToken, getPositions);

export default router;
