import WebSocket from 'ws';
import { config } from '../config/index.js';
import { angelOneService } from './angelOneService.js';
import { logger } from '../utils/logger.js';

class WebSocketService {
  constructor() {
    this.connections = new Map();
    this.subscriptions = new Map();
  }

  async connectToAngelOne(userId) {
    const credentials = await angelOneService.getDecryptedCredentials(userId);
    if (!credentials || !credentials.feedToken) {
      return { success: false, error: 'Feed token not available' };
    }

    if (this.connections.has(userId)) {
      return { success: true, message: 'Already connected' };
    }

    try {
      const ws = new WebSocket(config.angelOne.wsUrl);

      ws.on('open', () => {
        const authRequest = {
          correlationID: userId,
          action: 1,
          params: {
            mode: 3,
            tokenList: [],
          },
        };

        ws.send(JSON.stringify({
          task: 'cn',
          channel: '',
          token: credentials.feedToken,
          user: credentials.clientId,
          acctid: credentials.clientId,
        }));

        this.connections.set(userId, ws);
        logger.info(`WebSocket connected for user ${userId}`);
      });

      ws.on('message', (data) => {
        try {
          const parsed = this.parseWebSocketMessage(data);
          if (parsed) {
            this.handleMarketData(userId, parsed);
          }
        } catch (error) {
          logger.debug('WebSocket message parse error:', error.message);
        }
      });

      ws.on('error', (error) => {
        logger.error(`WebSocket error for user ${userId}:`, error.message);
      });

      ws.on('close', () => {
        this.connections.delete(userId);
        this.subscriptions.delete(userId);
        logger.info(`WebSocket disconnected for user ${userId}`);
        
        setTimeout(() => {
          this.connectToAngelOne(userId);
        }, 5000);
      });

      return { success: true };
    } catch (error) {
      logger.error('WebSocket connection error:', error);
      return { success: false, error: error.message };
    }
  }

  parseWebSocketMessage(data) {
    if (Buffer.isBuffer(data)) {
      const buffer = Buffer.from(data);
      if (buffer.length < 8) return null;

      return {
        subscriptionMode: buffer.readInt8(0),
        exchangeType: buffer.readInt8(1),
        token: buffer.readInt32LE(2).toString(),
        sequenceNumber: buffer.readBigInt64LE(6),
        exchangeTimestamp: buffer.readBigInt64LE(14),
        ltp: buffer.readInt32LE(22) / 100,
        lastTradedQuantity: buffer.readInt32LE(26),
        avgTradedPrice: buffer.readInt32LE(30) / 100,
        volumeTraded: buffer.readInt32LE(34),
        totalBuyQuantity: buffer.readInt32LE(38),
        totalSellQuantity: buffer.readInt32LE(42),
        openPrice: buffer.readInt32LE(46) / 100,
        highPrice: buffer.readInt32LE(50) / 100,
        lowPrice: buffer.readInt32LE(54) / 100,
        closePrice: buffer.readInt32LE(58) / 100,
      };
    }
    return null;
  }

  handleMarketData(userId, data) {
    const io = global.io;
    if (io) {
      io.to(userId).emit('marketTick', {
        token: data.token,
        ltp: data.ltp,
        open: data.openPrice,
        high: data.highPrice,
        low: data.lowPrice,
        close: data.closePrice,
        volume: data.volumeTraded,
        change: ((data.ltp - data.closePrice) / data.closePrice) * 100,
        timestamp: Date.now(),
      });
    }
  }

  subscribeToTokens(userId, tokens) {
    const ws = this.connections.get(userId);
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      return { success: false, error: 'WebSocket not connected' };
    }

    const currentSubs = this.subscriptions.get(userId) || new Set();
    const newTokens = tokens.filter(t => !currentSubs.has(t));

    if (newTokens.length === 0) {
      return { success: true, message: 'Already subscribed' };
    }

    const subscribeRequest = {
      correlationID: `${userId}_${Date.now()}`,
      action: 1,
      params: {
        mode: 3,
        tokenList: [
          {
            exchangeType: 2,
            tokens: newTokens,
          },
        ],
      },
    };

    ws.send(JSON.stringify(subscribeRequest));
    
    newTokens.forEach(t => currentSubs.add(t));
    this.subscriptions.set(userId, currentSubs);

    logger.info(`Subscribed to ${newTokens.length} tokens for user ${userId}`);
    return { success: true, subscribedCount: newTokens.length };
  }

  unsubscribeFromTokens(userId, tokens) {
    const ws = this.connections.get(userId);
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      return { success: false, error: 'WebSocket not connected' };
    }

    const unsubscribeRequest = {
      correlationID: `${userId}_${Date.now()}`,
      action: 0,
      params: {
        mode: 3,
        tokenList: [
          {
            exchangeType: 2,
            tokens: tokens,
          },
        ],
      },
    };

    ws.send(JSON.stringify(unsubscribeRequest));

    const currentSubs = this.subscriptions.get(userId);
    if (currentSubs) {
      tokens.forEach(t => currentSubs.delete(t));
    }

    return { success: true };
  }

  disconnect(userId) {
    const ws = this.connections.get(userId);
    if (ws) {
      ws.close();
      this.connections.delete(userId);
      this.subscriptions.delete(userId);
    }
  }

  disconnectAll() {
    for (const [userId, ws] of this.connections) {
      ws.close();
    }
    this.connections.clear();
    this.subscriptions.clear();
  }

  getConnectionStatus(userId) {
    const ws = this.connections.get(userId);
    return {
      connected: ws && ws.readyState === WebSocket.OPEN,
      subscribedTokens: Array.from(this.subscriptions.get(userId) || []),
    };
  }
}

export const websocketService = new WebSocketService();
export default websocketService;
