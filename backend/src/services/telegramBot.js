import axios from 'axios';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class TelegramBotService {
  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN;
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendMessage(chatId, message, options = {}) {
    if (!this.botToken) {
      logger.warn('Telegram bot token not configured');
      return { success: false, error: 'Bot not configured' };
    }

    try {
      const response = await axios.post(`${this.baseUrl}/sendMessage`, {
        chat_id: chatId,
        text: message,
        parse_mode: options.parseMode || 'HTML',
        disable_notification: options.silent || false,
      });

      return { success: true, data: response.data };
    } catch (error) {
      logger.error('Telegram send error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async saveTelegramChatId(userId, chatId) {
    const { error } = await supabaseAdmin
      .from('profiles')
      .update({ telegram_chat_id: chatId })
      .eq('id', userId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  }

  async getUserChatId(userId) {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('telegram_chat_id')
      .eq('id', userId)
      .single();

    if (error || !data?.telegram_chat_id) {
      return null;
    }

    return data.telegram_chat_id;
  }

  async notifyTrade(userId, tradeData) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const emoji = tradeData.action === 'BUY' ? '🟢' : '🔴';
    const message = `
${emoji} <b>Trade Executed</b>

📊 <b>${tradeData.symbol}</b>
💰 Price: ₹${tradeData.price}
📦 Qty: ${tradeData.quantity}
🎯 Target: ₹${tradeData.target}
🛑 SL: ₹${tradeData.stopLoss}

⏰ ${new Date().toLocaleTimeString('en-IN')}
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async notifyStopLoss(userId, positionData) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const message = `
🛑 <b>STOP LOSS HIT</b>

📊 ${positionData.symbol}
💔 Loss: ₹${Math.abs(positionData.pnl).toFixed(2)}
📍 Exit: ₹${positionData.exitPrice}

⚠️ ${positionData.slCount}/4 SL today
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async notifyTarget(userId, positionData) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const message = `
🎯 <b>TARGET HIT!</b>

📊 ${positionData.symbol}
💰 Profit: ₹${positionData.pnl.toFixed(2)}
📍 Exit: ₹${positionData.exitPrice}

🎉 Great trade!
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async notifyAlert(userId, alertData) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const message = `
🔔 <b>ALERT TRIGGERED</b>

📊 ${alertData.symbol}
📈 ${alertData.condition} ${alertData.targetValue}
📍 Current: ${alertData.currentValue}

${alertData.message || ''}
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async notifyDisciplineWarning(userId, lossCount) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const message = `
⚠️ <b>DISCIPLINE WARNING</b>

You've hit ${lossCount} stop losses today.
One more and trading will be locked.

🧘 Take a break, review your trades.
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async notifyTradingBlocked(userId) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const message = `
🚫 <b>TRADING LOCKED</b>

4 stop losses hit today.
Trading is locked until tomorrow.

This protection is for your capital safety.
See you tomorrow! 🌅
    `.trim();

    return this.sendMessage(chatId, message);
  }

  async sendDailySummary(userId, summaryData) {
    const chatId = await this.getUserChatId(userId);
    if (!chatId) return;

    const pnlEmoji = summaryData.totalPnL >= 0 ? '🟢' : '🔴';
    const message = `
📊 <b>DAILY SUMMARY</b>

${pnlEmoji} P&L: ₹${summaryData.totalPnL.toFixed(2)}
📈 Trades: ${summaryData.totalTrades}
🎯 Targets: ${summaryData.targetHits}
🛑 SL: ${summaryData.stopLosses}
📊 Win Rate: ${summaryData.winRate}%

See you tomorrow! 🌙
    `.trim();

    return this.sendMessage(chatId, message);
  }

  generateConnectLink(userId) {
    const token = Buffer.from(`${userId}:${Date.now()}`).toString('base64');
    return `https://t.me/TradeShieldBot?start=${token}`;
  }
}

export const telegramBot = new TelegramBotService();
export default telegramBot;
