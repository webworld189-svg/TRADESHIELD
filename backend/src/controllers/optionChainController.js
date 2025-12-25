import { optionChainService } from '../services/optionChainService.js';
import { websocketService } from '../services/websocketService.js';
import { logger } from '../utils/logger.js';

export const getOptionChain = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        error: 'Symbol is required',
      });
    }

    const result = await optionChainService.getOptionChain(req.userId, symbol.toUpperCase());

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
    logger.error('Get option chain error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getExpiryList = async (req, res) => {
  try {
    const { symbol } = req.params;
    const expiries = await optionChainService.getExpiryList(symbol.toUpperCase());

    res.json({
      success: true,
      data: expiries,
    });
  } catch (error) {
    logger.error('Get expiry list error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getMaxPain = async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await optionChainService.getMaxPainData(req.userId, symbol.toUpperCase());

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
    logger.error('Get max pain error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getPCR = async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await optionChainService.getPCRData(req.userId, symbol.toUpperCase());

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
    logger.error('Get PCR error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const subscribeToChain = async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await optionChainService.getOptionChain(req.userId, symbol.toUpperCase());

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error,
      });
    }

    const tokens = [];
    result.data.chain.forEach(row => {
      tokens.push(row.call.token);
      tokens.push(row.put.token);
    });

    const subscribeResult = websocketService.subscribeToTokens(req.userId, tokens);

    res.json({
      success: true,
      data: {
        subscribedTokens: tokens.length,
        message: subscribeResult.message || 'Subscribed to option chain updates',
      },
    });
  } catch (error) {
    logger.error('Subscribe to chain error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getSpotPrice = async (req, res) => {
  try {
    const { symbol } = req.params;
    const spotPrice = optionChainService.getSpotPrice(symbol.toUpperCase());

    res.json({
      success: true,
      data: {
        symbol: symbol.toUpperCase(),
        spotPrice,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Get spot price error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  getOptionChain,
  getExpiryList,
  getMaxPain,
  getPCR,
  subscribeToChain,
  getSpotPrice,
};
