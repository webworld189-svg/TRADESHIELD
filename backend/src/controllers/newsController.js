import { newsService } from '../services/newsService.js';
import { logger } from '../utils/logger.js';

export const getMarketNews = async (req, res) => {
  try {
    const result = await newsService.fetchMarketNews();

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
    logger.error('Get market news error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getTopGainersLosers = async (req, res) => {
  try {
    const data = await newsService.getTopGainersLosers();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    logger.error('Get gainers losers error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getMarketPredictions = async (req, res) => {
  try {
    const predictions = await newsService.getMarketPredictions();

    res.json({
      success: true,
      data: predictions,
    });
  } catch (error) {
    logger.error('Get predictions error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getMarketSentiment = async (req, res) => {
  try {
    const sentiment = await newsService.getMarketSentiment();

    res.json({
      success: true,
      data: sentiment,
    });
  } catch (error) {
    logger.error('Get sentiment error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  getMarketNews,
  getTopGainersLosers,
  getMarketPredictions,
  getMarketSentiment,
};
