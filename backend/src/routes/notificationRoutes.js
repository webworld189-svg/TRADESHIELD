import express from 'express';
import {
  subscribeToPush,
  getNotifications,
  markAsRead,
  testPushNotification,
} from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/subscribe', authenticateToken, subscribeToPush);
router.get('/', authenticateToken, getNotifications);
router.post('/read', authenticateToken, markAsRead);
router.post('/test', authenticateToken, testPushNotification);

export default router;
