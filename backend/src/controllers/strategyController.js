import { strategyBuilder } from '../services/strategyBuilder.js';
import { optionChainService } from '../services/optionChainService.js';
import { marginCalculator } from '../services/marginCalculator.js';
import { logger } from '../utils/logger.js';

export const getStrategies = async (req, res) => {
  try {
    const strategies = strategyBuilder.getAvailableStrategies();
    res.json({ success: true, data: strategies });
  } catch (error) {
    logger.error('Get strategies error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const buildStrategy = async (req, res) => {
  try {
    const { strategyId, symbol, lots } = req.body;

    if (!strategyId || !symbol) {
      return res.status(400).json({
        success: false,
        error: 'Strategy ID and symbol are required',
      });
    }

    const chainResult = await optionChainService.getOptionChain(req.userId, symbol);
    if (!chainResult.success) {
      return res.status(400).json({ success: false, error: chainResult.error });
    }

    const result = strategyBuilder.buildStrategy(
      strategyId,
      chainResult.data,
      chainResult.data.spotPrice,
      lots || 1
    );

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    const marginResult = marginCalculator.calculateStrategyMargin(
      result.data.legs.map(l => ({
        strike: l.strike,
        type: l.type,
        action: l.action,
        premium: l.ltp,
        quantity: l.quantity / chainResult.data.lotSize,
      })),
      chainResult.data.spotPrice,
      chainResult.data.lotSize,
      symbol
    );

    res.json({
      success: true,
      data: {
        ...result.data,
        margin: marginResult,
        analysis: strategyBuilder.analyzeStrategy(result.data),
      },
    });
  } catch (error) {
    logger.error('Build strategy error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getPayoffChart = async (req, res) => {
  try {
    const { strategyId, symbol, lots } = req.query;

    const chainResult = await optionChainService.getOptionChain(req.userId, symbol);
    if (!chainResult.success) {
      return res.status(400).json({ success: false, error: chainResult.error });
    }

    const result = strategyBuilder.buildStrategy(
      strategyId,
      chainResult.data,
      chainResult.data.spotPrice,
      parseInt(lots) || 1
    );

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({
      success: true,
      data: {
        payoff: result.data.payoff,
        spotPrice: chainResult.data.spotPrice,
        breakevens: result.data.summary.breakevens,
        maxProfit: result.data.summary.maxProfit,
        maxLoss: result.data.summary.maxLoss,
      },
    });
  } catch (error) {
    logger.error('Get payoff chart error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export default { getStrategies, buildStrategy, getPayoffChart };
