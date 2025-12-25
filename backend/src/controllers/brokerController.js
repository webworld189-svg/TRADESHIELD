import { angelOneService } from '../services/angelOneService.js';
import { websocketService } from '../services/websocketService.js';
import { decrypt } from '../utils/encryption.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

export const connectBroker = async (req, res) => {
  try {
    const { clientId, password, totpSecret, apiKey } = req.body;

    if (!clientId || !password || !totpSecret) {
      return res.status(400).json({
        success: false,
        error: 'Client ID, password, and TOTP secret are required',
      });
    }

    const sessionResult = await angelOneService.generateSession(
      clientId,
      password,
      totpSecret
    );

    if (!sessionResult.success) {
      return res.status(400).json({
        success: false,
        error: sessionResult.error || 'Failed to connect broker',
      });
    }

    const saveResult = await angelOneService.saveBrokerCredentials(req.userId, {
      apiKey: apiKey || process.env.ANGEL_API_KEY,
      clientId,
      totpSecret,
      jwtToken: sessionResult.data.jwtToken,
      refreshToken: sessionResult.data.refreshToken,
      feedToken: sessionResult.data.feedToken,
    });

    if (!saveResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save broker credentials',
      });
    }

    await websocketService.connectToAngelOne(req.userId);

    res.json({
      success: true,
      data: {
        connected: true,
        clientId,
        connectedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Connect broker error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const disconnectBroker = async (req, res) => {
  try {
    await supabaseAdmin
      .from('profiles')
      .update({
        api_key: null,
        client_id: null,
        totp_secret: null,
        jwt_token: null,
        refresh_token: null,
        feed_token: null,
        broker_connected: false,
        broker_connected_at: null,
      })
      .eq('id', req.userId);

    websocketService.disconnect(req.userId);

    res.json({
      success: true,
      message: 'Broker disconnected successfully',
    });
  } catch (error) {
    logger.error('Disconnect broker error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getBrokerStatus = async (req, res) => {
  try {
    const { data: user } = await supabaseAdmin
      .from('profiles')
      .select('broker_connected, broker_connected_at, client_id')
      .eq('id', req.userId)
      .single();

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const wsStatus = websocketService.getConnectionStatus(req.userId);

    res.json({
      success: true,
      data: {
        connected: user.broker_connected,
        clientId: user.client_id ? decrypt(user.client_id) : null,
        connectedAt: user.broker_connected_at,
        websocketConnected: wsStatus.connected,
        subscribedTokens: wsStatus.subscribedTokens.length,
      },
    });
  } catch (error) {
    logger.error('Get broker status error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const refreshBrokerSession = async (req, res) => {
  try {
    const credentials = await angelOneService.getDecryptedCredentials(req.userId);
    
    if (!credentials || !credentials.refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'No broker session to refresh',
      });
    }

    const result = await angelOneService.refreshToken(credentials.refreshToken);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: 'Failed to refresh session. Please reconnect broker.',
      });
    }

    await angelOneService.saveBrokerCredentials(req.userId, {
      ...credentials,
      jwtToken: result.data.jwtToken,
      refreshToken: result.data.refreshToken,
      feedToken: result.data.feedToken,
    });

    res.json({
      success: true,
      message: 'Session refreshed successfully',
    });
  } catch (error) {
    logger.error('Refresh broker session error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getPositions = async (req, res) => {
  try {
    const result = await angelOneService.getPositions(req.userId);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error('Get positions error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  connectBroker,
  disconnectBroker,
  getBrokerStatus,
  refreshBrokerSession,
  getPositions,
};
