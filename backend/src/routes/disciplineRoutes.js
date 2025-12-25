import express from 'express';
import {
  getDailyStats,
  getDisciplineStatus,
  checkTradingAllowed,
  getWeeklyStats,
  getMonthlyCalendar,
} from '../controllers/disciplineController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/daily', authenticateToken, getDailyStats);
router.get('/status', authenticateToken, getDisciplineStatus);
router.get('/check', authenticateToken, checkTradingAllowed);
router.get('/weekly', authenticateToken, getWeeklyStats);
router.get('/calendar', authenticateToken, getMonthlyCalendar);

export default router;
