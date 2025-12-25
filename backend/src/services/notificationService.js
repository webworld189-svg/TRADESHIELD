import webpush from 'web-push';
import { config } from '../config/index.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class NotificationService {
  constructor() {
    if (config.vapid.publicKey && config.vapid.privateKey) {
      webpush.setVapidDetails(
        config.vapid.email,
        config.vapid.publicKey,
        config.vapid.privateKey
      );
    }
  }

  async saveSubscription(userId, subscription) {
    const { error } = await supabaseAdmin
      .from('push_subscriptions')
      .upsert({
        user_id: userId,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
        created_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });

    if (error) {
      logger.error('Save subscription error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  }

  async sendPushNotification(userId, payload) {
    const { data: subscription, error } = await supabaseAdmin
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !subscription) {
      return { success: false, error: 'No subscription found' };
    }

    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh,
        auth: subscription.auth,
      },
    };

    try {
      await webpush.sendNotification(
        pushSubscription,
        JSON.stringify(payload)
      );
      return { success: true };
    } catch (error) {
      logger.error('Push notification error:', error);
      
      if (error.statusCode === 410) {
        await supabaseAdmin
          .from('push_subscriptions')
          .delete()
          .eq('user_id', userId);
      }
      
      return { success: false, error: error.message };
    }
  }

  async notifyStopLossHit(userId, positionData) {
    const payload = {
      title: '🛑 Stop Loss Hit',
      body: `${positionData.symbol} SL triggered at ₹${positionData.exitPrice}. Loss: ₹${Math.abs(positionData.pnl).toFixed(2)}`,
      icon: '/icons/sl-icon.png',
      badge: '/icons/badge.png',
      tag: 'sl-hit',
      data: {
        type: 'STOP_LOSS',
        positionId: positionData.positionId,
        url: '/positions',
      },
      vibrate: [200, 100, 200],
      requireInteraction: true,
    };

    return this.sendPushNotification(userId, payload);
  }

  async notifyTargetHit(userId, positionData) {
    const payload = {
      title: '🎯 Target Hit!',
      body: `${positionData.symbol} target achieved at ₹${positionData.exitPrice}. Profit: ₹${positionData.pnl.toFixed(2)}`,
      icon: '/icons/target-icon.png',
      badge: '/icons/badge.png',
      tag: 'target-hit',
      data: {
        type: 'TARGET',
        positionId: positionData.positionId,
        url: '/positions',
      },
      vibrate: [100, 50, 100, 50, 100],
    };

    return this.sendPushNotification(userId, payload);
  }

  async notifyTrailingSLUpdate(userId, positionData) {
    const payload = {
      title: '📈 Trailing SL Updated',
      body: `${positionData.symbol} SL moved to ₹${positionData.newSL} (protecting profits)`,
      icon: '/icons/trailing-icon.png',
      tag: 'trailing-sl',
      data: {
        type: 'TRAILING_SL',
        positionId: positionData.positionId,
      },
      silent: true,
    };

    return this.sendPushNotification(userId, payload);
  }

  async notifyDisciplineWarning(userId, lossCount) {
    const payload = {
      title: '⚠️ Discipline Warning',
      body: `You've hit ${lossCount} stop losses today. One more and trading will be locked.`,
      icon: '/icons/warning-icon.png',
      badge: '/icons/badge.png',
      tag: 'discipline-warning',
      data: {
        type: 'DISCIPLINE_WARNING',
        url: '/discipline',
      },
      vibrate: [300, 100, 300],
      requireInteraction: true,
    };

    return this.sendPushNotification(userId, payload);
  }

  async notifyTradingBlocked(userId) {
    const payload = {
      title: '🚫 Trading Locked',
      body: 'Trading is locked for today to protect your capital. See you tomorrow!',
      icon: '/icons/lock-icon.png',
      badge: '/icons/badge.png',
      tag: 'trading-blocked',
      data: {
        type: 'TRADING_BLOCKED',
        url: '/discipline',
      },
      vibrate: [500, 200, 500],
      requireInteraction: true,
    };

    return this.sendPushNotification(userId, payload);
  }

  async notifyScannerSignal(userId, signalData) {
    const payload = {
      title: `📊 ${signalData.strategy} Signal`,
      body: `${signalData.symbol}: ${signalData.direction} setup detected. Confidence: ${signalData.confidence}%`,
      icon: '/icons/scanner-icon.png',
      tag: `scanner-${signalData.symbol}`,
      data: {
        type: 'SCANNER_SIGNAL',
        symbol: signalData.symbol,
        url: `/option-chain/${signalData.symbol}`,
      },
    };

    return this.sendPushNotification(userId, payload);
  }

  async sendInAppNotification(userId, notification) {
    const { error } = await supabaseAdmin
      .from('notifications')
      .insert({
        user_id: userId,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        data: notification.data || {},
        read: false,
        created_at: new Date().toISOString(),
      });

    if (error) {
      logger.error('In-app notification error:', error);
      return { success: false, error: error.message };
    }

    const io = global.io;
    if (io) {
      io.to(userId).emit('notification', notification);
    }

    return { success: true };
  }

  async getUnreadNotifications(userId) {
    const { data, error } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('read', false)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async markAsRead(userId, notificationIds) {
    const { error } = await supabaseAdmin
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .in('id', notificationIds);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  }
}

export const notificationService = new NotificationService();
export default notificationService;
