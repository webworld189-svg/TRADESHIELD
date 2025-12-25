import express from 'express';
import {
  calculatePositionSize,
  calculateKelly,
  calculateRiskReward,
  calculateBrokerage,
  calculateOptionsBrokerage,
  compareBrokers,
  getIVAnalysis,
  calculateIVCrush,
  getOptimalRisk,
  calculateCompounding,
} from '../controllers/calculatorController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/position-size', authenticateToken, calculatePositionSize);
router.post('/kelly', authenticateToken, calculateKelly);
router.post('/risk-reward', authenticateToken, calculateRiskReward);
router.post('/brokerage', authenticateToken, calculateBrokerage);
router.post('/options-brokerage', authenticateToken, calculateOptionsBrokerage);
router.post('/compare-brokers', authenticateToken, compareBrokers);
router.get('/iv/:symbol', authenticateToken, getIVAnalysis);
router.post('/iv-crush', authenticateToken, calculateIVCrush);
router.post('/optimal-risk', authenticateToken, getOptimalRisk);
router.post('/compounding', authenticateToken, calculateCompounding);

export default router;
