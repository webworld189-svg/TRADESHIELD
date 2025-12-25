import { supabaseAdmin } from '../config/supabase.js';
import { notificationService } from './notificationService.js';
import { logger } from '../utils/logger.js';

class AlertService {
  constructor() {
    this.activeAlerts = new Map();
    this.checkInterval = null;
  }

  async createAlert(userId, alertData) {
    const alert = {
      user_id: userId,
      symbol: alertData.symbol,
      symbol_token: alertData.symbolToken,
      exchange: alertData.exchange || 'NSE',
      alert_type: alertData.alertType,
      condition: alertData.condition,
      target_value: alertData.targetValue,
      current_value: alertData.currentValue,
      message: alertData.message,
      is_active: true,
      triggered: false,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from('alerts')
      .insert(alert)
      .select()
      .single();

    if (error) {
      logger.error('Create alert error:', error);
      return { success: false, error: error.message };
    }

    this.activeAlerts.set(data.id, { ...data, userId });
    
    return { success: true, data };
  }

  async getAlerts(userId, activeOnly = true) {
    let query = supabaseAdmin
      .from('alerts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async deleteAlert(userId, alertId) {
    const { error } = await supabaseAdmin
      .from('alerts')
      .delete()
      .eq('id', alertId)
      .eq('user_id', userId);

    if (error) {
      return { success: false, error: error.message };
    }

    this.activeAlerts.delete(alertId);
    return { success: true };
  }

  async toggleAlert(userId, alertId, isActive) {
    const { data, error } = await supabaseAdmin
      .from('alerts')
      .update({ is_active: isActive })
      .eq('id', alertId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    if (isActive) {
      this.activeAlerts.set(alertId, data);
    } else {
      this.activeAlerts.delete(alertId);
    }

    return { success: true, data };
  }

  checkCondition(alert, currentValue) {
    const target = parseFloat(alert.target_value);
    const current = parseFloat(currentValue);

    switch (alert.condition) {
      case 'ABOVE':
        return current > target;
      case 'BELOW':
        return current < target;
      case 'CROSSES_ABOVE':
        return alert.current_value <= target && current > target;
      case 'CROSSES_BELOW':
        return alert.current_value >= target && current < target;
      case 'CHANGE_PERCENT_UP':
        return ((current - alert.current_value) / alert.current_value) * 100 >= target;
      case 'CHANGE_PERCENT_DOWN':
        return ((alert.current_value - current) / alert.current_value) * 100 >= target;
      default:
        return false;
    }
  }

  async triggerAlert(alert, currentValue) {
    await supabaseAdmin
      .from('alerts')
      .update({
        triggered: true,
        triggered_at: new Date().toISOString(),
        triggered_value: currentValue,
        is_active: false,
      })
      .eq('id', alert.id);

    await notificationService.sendPushNotification(alert.user_id, {
      title: `🔔 Alert: ${alert.symbol}`,
      body: alert.message || `${alert.symbol} ${alert.condition} ${alert.target_value}`,
      icon: '/icons/alert-icon.png',
      tag: `alert-${alert.id}`,
      data: {
        type: 'PRICE_ALERT',
        alertId: alert.id,
        symbol: alert.symbol,
      },
    });

    await notificationService.sendInAppNotification(alert.user_id, {
      title: `Alert Triggered: ${alert.symbol}`,
      message: alert.message || `${alert.symbol} ${alert.condition} ${alert.target_value}. Current: ${currentValue}`,
      type: 'ALERT',
      data: { alertId: alert.id },
    });

    this.activeAlerts.delete(alert.id);
    logger.info(`Alert triggered: ${alert.id} for ${alert.symbol}`);
  }

  async loadActiveAlerts() {
    const { data, error } = await supabaseAdmin
      .from('alerts')
      .select('*')
      .eq('is_active', true)
      .eq('triggered', false);

    if (error) {
      logger.error('Load alerts error:', error);
      return;
    }

    data.forEach(alert => {
      this.activeAlerts.set(alert.id, alert);
    });

    logger.info(`Loaded ${data.length} active alerts`);
  }

  async checkAlerts(priceData) {
    for (const [alertId, alert] of this.activeAlerts) {
      if (alert.symbol_token === priceData.token || alert.symbol === priceData.symbol) {
        const currentValue = this.getValueForAlertType(alert.alert_type, priceData);
        
        if (currentValue !== null && this.checkCondition(alert, currentValue)) {
          await this.triggerAlert(alert, currentValue);
        }
      }
    }
  }

  getValueForAlertType(alertType, priceData) {
    switch (alertType) {
      case 'PRICE':
        return priceData.ltp;
      case 'VOLUME':
        return priceData.volume;
      case 'OI':
        return priceData.oi;
      case 'PERCENT_CHANGE':
        return priceData.changePercent;
      default:
        return priceData.ltp;
    }
  }

  getAlertTypes() {
    return [
      { id: 'PRICE', name: 'Price Alert', description: 'Trigger when price reaches target' },
      { id: 'VOLUME', name: 'Volume Alert', description: 'Trigger on volume spike' },
      { id: 'OI', name: 'OI Alert', description: 'Trigger on OI change' },
      { id: 'PERCENT_CHANGE', name: 'Percent Change', description: 'Trigger on % move' },
    ];
  }

  getConditions() {
    return [
      { id: 'ABOVE', name: 'Goes Above', symbol: '>' },
      { id: 'BELOW', name: 'Goes Below', symbol: '<' },
      { id: 'CROSSES_ABOVE', name: 'Crosses Above', symbol: '↗' },
      { id: 'CROSSES_BELOW', name: 'Crosses Below', symbol: '↘' },
      { id: 'CHANGE_PERCENT_UP', name: 'Up by %', symbol: '+%' },
      { id: 'CHANGE_PERCENT_DOWN', name: 'Down by %', symbol: '-%' },
    ];
  }
}

export const alertService = new AlertService();
export default alertService;
