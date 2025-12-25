import express from 'express';
import {
  runAllScanners,
  getVolumeShockers,
  getVWAPCross,
  getORBBreakout,
  getMeanReversion,
  getTopMomentum,
  startAutoScanning,
  stopAutoScanning,
} from '../controllers/scannerController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/all', authenticateToken, runAllScanners);
router.get('/volume-shockers', authenticateToken, getVolumeShockers);
router.get('/vwap-cross', authenticateToken, getVWAPCross);
router.get('/orb-breakout', authenticateToken, getORBBreakout);
router.get('/mean-reversion', authenticateToken, getMeanReversion);
router.get('/top-momentum', authenticateToken, getTopMomentum);
router.post('/auto/start', authenticateToken, startAutoScanning);
router.post('/auto/stop', authenticateToken, stopAutoScanning);

export default router;
