import { notificationService } from '../services/notificationService.js';
import { logger } from '../utils/logger.js';

export const subscribeToPush = async (req, res) => {
  try {
    const { subscription } = req.body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({
        success: false,
        error: 'Invalid subscription object',
      });
    }

    const result = await notificationService.saveSubscription(req.userId, subscription);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      message: 'Push notification subscription saved',
    });
  } catch (error) {
    logger.error('Subscribe to push error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const result = await notificationService.getUnreadNotifications(req.userId);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({
        success: false,
        error: 'Notification IDs array required',
      });
    }

    const result = await notificationService.markAsRead(req.userId, notificationIds);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      message: 'Notifications marked as read',
    });
  } catch (error) {
    logger.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const testPushNotification = async (req, res) => {
  try {
    const result = await notificationService.sendPushNotification(req.userId, {
      title: '🔔 Test Notification',
      body: 'TradeShield push notifications are working!',
      icon: '/icons/logo.png',
      tag: 'test',
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      message: 'Test notification sent',
    });
  } catch (error) {
    logger.error('Test push error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  subscribeToPush,
  getNotifications,
  markAsRead,
  testPushNotification,
};
