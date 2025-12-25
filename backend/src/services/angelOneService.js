import axios from 'axios';
import { authenticator } from 'otplib';
import { config } from '../config/index.js';
import { encrypt, decrypt } from '../utils/encryption.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class AngelOneService {
  constructor() {
    this.baseUrl = config.angelOne.baseUrl;
    this.apiKey = config.angelOne.apiKey;
  }

  async generateSession(clientId, password, totpSecret) {
    try {
      const totp = authenticator.generate(totpSecret);
      
      const response = await axios.post(
        `${this.baseUrl}/rest/auth/angelbroking/user/v1/loginByPassword`,
        {
          clientcode: clientId,
          password: password,
          totp: totp,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-ClientLocalIP': '127.0.0.1',
            'X-ClientPublicIP': '127.0.0.1',
            'X-MACAddress': '00:00:00:00:00:00',
            'X-PrivateKey': this.apiKey,
          },
        }
      );

      if (response.data.status && response.data.data) {
        return {
          success: true,
          data: {
            jwtToken: response.data.data.jwtToken,
            refreshToken: response.data.data.refreshToken,
            feedToken: response.data.data.feedToken,
          },
        };
      }

      return {
        success: false,
        error: response.data.message || 'Login failed',
      };
    } catch (error) {
      logger.error('Angel One login error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Connection failed',
      };
    }
  }

  async refreshToken(refreshToken) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/auth/angelbroking/jwt/v1/generateTokens`,
        { refreshToken },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-ClientLocalIP': '127.0.0.1',
            'X-ClientPublicIP': '127.0.0.1',
            'X-MACAddress': '00:00:00:00:00:00',
            'X-PrivateKey': this.apiKey,
          },
        }
      );

      if (response.data.status && response.data.data) {
        return {
          success: true,
          data: response.data.data,
        };
      }

      return { success: false, error: 'Token refresh failed' };
    } catch (error) {
      logger.error('Token refresh error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async saveBrokerCredentials(userId, credentials) {
    const encryptedData = {
      api_key: encrypt(credentials.apiKey),
      client_id: encrypt(credentials.clientId),
      totp_secret: encrypt(credentials.totpSecret),
      jwt_token: encrypt(credentials.jwtToken),
      refresh_token: encrypt(credentials.refreshToken),
      feed_token: encrypt(credentials.feedToken),
      broker_connected: true,
      broker_connected_at: new Date().toISOString(),
    };

    const { error } = await supabaseAdmin
      .from('profiles')
      .update(encryptedData)
      .eq('id', userId);

    if (error) {
      logger.error('Save broker credentials error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  }

  async getDecryptedCredentials(userId) {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('api_key, client_id, totp_secret, jwt_token, refresh_token, feed_token')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      apiKey: decrypt(data.api_key),
      clientId: decrypt(data.client_id),
      totpSecret: decrypt(data.totp_secret),
      jwtToken: decrypt(data.jwt_token),
      refreshToken: decrypt(data.refresh_token),
      feedToken: decrypt(data.feed_token),
    };
  }

  async placeOrder(userId, orderParams) {
    const credentials = await this.getDecryptedCredentials(userId);
    if (!credentials || !credentials.jwtToken) {
      return { success: false, error: 'Broker not connected' };
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/secure/angelbroking/order/v1/placeOrder`,
        {
          variety: orderParams.variety || 'NORMAL',
          tradingsymbol: orderParams.tradingSymbol,
          symboltoken: orderParams.symbolToken,
          transactiontype: orderParams.transactionType,
          exchange: orderParams.exchange || 'NFO',
          ordertype: orderParams.orderType || 'MARKET',
          producttype: orderParams.productType || 'INTRADAY',
          duration: orderParams.duration || 'DAY',
          price: orderParams.price || '0',
          squareoff: '0',
          stoploss: '0',
          quantity: orderParams.quantity.toString(),
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-ClientLocalIP': '127.0.0.1',
            'X-ClientPublicIP': '127.0.0.1',
            'X-MACAddress': '00:00:00:00:00:00',
            'X-PrivateKey': this.apiKey,
            'Authorization': `Bearer ${credentials.jwtToken}`,
          },
        }
      );

      if (response.data.status) {
        return {
          success: true,
          data: {
            orderId: response.data.data.orderid,
            uniqueOrderId: response.data.data.uniqueorderid,
          },
        };
      }

      return { success: false, error: response.data.message };
    } catch (error) {
      logger.error('Place order error:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        const refreshResult = await this.autoRefreshToken(userId, credentials);
        if (refreshResult.success) {
          return this.placeOrder(userId, orderParams);
        }
      }
      
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }

  async autoRefreshToken(userId, credentials) {
    const result = await this.refreshToken(credentials.refreshToken);
    if (result.success) {
      await this.saveBrokerCredentials(userId, {
        ...credentials,
        jwtToken: result.data.jwtToken,
        refreshToken: result.data.refreshToken,
        feedToken: result.data.feedToken,
      });
      return { success: true };
    }
    return { success: false };
  }

  async getPositions(userId) {
    const credentials = await this.getDecryptedCredentials(userId);
    if (!credentials) return { success: false, error: 'Broker not connected' };

    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/secure/angelbroking/order/v1/getPosition`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-PrivateKey': this.apiKey,
            'Authorization': `Bearer ${credentials.jwtToken}`,
          },
        }
      );

      return { success: true, data: response.data.data };
    } catch (error) {
      logger.error('Get positions error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async getLTP(userId, exchange, tradingSymbol, symbolToken) {
    const credentials = await this.getDecryptedCredentials(userId);
    if (!credentials) return { success: false, error: 'Broker not connected' };

    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/secure/angelbroking/market/v1/quote`,
        {
          mode: 'LTP',
          exchangeTokens: {
            [exchange]: [symbolToken],
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-PrivateKey': this.apiKey,
            'Authorization': `Bearer ${credentials.jwtToken}`,
          },
        }
      );

      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getOptionChain(userId, symbol) {
    const credentials = await this.getDecryptedCredentials(userId);
    if (!credentials) return { success: false, error: 'Broker not connected' };

    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/secure/angelbroking/marketData/v1/optionGreek`,
        {
          name: symbol,
          expirydate: this.getNearestExpiry(),
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-PrivateKey': this.apiKey,
            'Authorization': `Bearer ${credentials.jwtToken}`,
          },
        }
      );

      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getNearestExpiry() {
    const now = new Date();
    const day = now.getDay();
    const daysUntilThursday = (4 - day + 7) % 7 || 7;
    const thursday = new Date(now);
    thursday.setDate(now.getDate() + daysUntilThursday);
    
    return thursday.toISOString().split('T')[0].replace(/-/g, '');
  }

  async getHistoricalData(userId, params) {
    const credentials = await this.getDecryptedCredentials(userId);
    if (!credentials) return { success: false, error: 'Broker not connected' };

    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/secure/angelbroking/historical/v1/getCandleData`,
        {
          exchange: params.exchange,
          symboltoken: params.symbolToken,
          interval: params.interval,
          fromdate: params.fromDate,
          todate: params.toDate,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-UserType': 'USER',
            'X-SourceID': 'WEB',
            'X-PrivateKey': this.apiKey,
            'Authorization': `Bearer ${credentials.jwtToken}`,
          },
        }
      );

      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export const angelOneService = new AngelOneService();
export default angelOneService;
