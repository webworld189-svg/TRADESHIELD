import { positionSizing } from '../services/positionSizing.js';
import { brokerageCalculator } from '../services/brokerageCalculator.js';
import { ivAnalysis } from '../services/ivAnalysis.js';
import { optionChainService } from '../services/optionChainService.js';
import { logger } from '../utils/logger.js';

export const calculatePositionSize = async (req, res) => {
  try {
    const result = positionSizing.calculatePositionSize(req.body);
    res.json(result);
  } catch (error) {
    logger.error('Position size calc error:', error);
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const calculateKelly = async (req, res) => {
  try {
    const { winRate, avgWin, avgLoss } = req.body;
    const result = positionSizing.calculateKellyCriterion(winRate, avgWin, avgLoss);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const calculateRiskReward = async (req, res) => {
  try {
    const { entryPrice, stopLoss, target, quantity } = req.body;
    const result = positionSizing.calculateRiskReward(entryPrice, stopLoss, target, quantity);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const calculateBrokerage = async (req, res) => {
  try {
    const result = brokerageCalculator.calculateCharges(req.body);
    res.json(result);
  } catch (error) {
    logger.error('Brokerage calc error:', error);
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const calculateOptionsBrokerage = async (req, res) => {
  try {
    const result = brokerageCalculator.calculateOptionsCharges(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const compareBrokers = async (req, res) => {
  try {
    const result = brokerageCalculator.comparebrokers(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Comparison failed' });
  }
};

export const getIVAnalysis = async (req, res) => {
  try {
    const { symbol } = req.params;
    const chainResult = await optionChainService.getOptionChain(req.userId, symbol);
    
    if (!chainResult.success) {
      return res.status(400).json({ success: false, error: chainResult.error });
    }

    const atmIV = chainResult.data.chain.find(r => r.isATM)?.call.iv || 15;
    const historicalIVs = ivAnalysis.generateMockHistoricalIV(parseFloat(atmIV));
    
    const skewAnalysis = ivAnalysis.analyzeIVSkew(chainResult.data);
    const ivZones = ivAnalysis.getIVZones(parseFloat(atmIV), historicalIVs);

    res.json({
      success: true,
      data: {
        currentIV: parseFloat(atmIV),
        ...ivZones,
        skew: skewAnalysis,
      },
    });
  } catch (error) {
    logger.error('IV analysis error:', error);
    res.status(500).json({ success: false, error: 'Analysis failed' });
  }
};

export const calculateIVCrush = async (req, res) => {
  try {
    const { currentIV, expectedIV, optionPrice, daysToExpiry } = req.body;
    const result = ivAnalysis.analyzeIVCrush(currentIV, expectedIV, optionPrice, daysToExpiry);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const getOptimalRisk = async (req, res) => {
  try {
    const { accountBalance, riskTolerance } = req.body;
    const result = positionSizing.getOptimalRiskSettings(accountBalance, riskTolerance);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export const calculateCompounding = async (req, res) => {
  try {
    const { startingBalance, monthlyReturn, months } = req.body;
    const result = positionSizing.calculateCompounding(startingBalance, monthlyReturn, months);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Calculation failed' });
  }
};

export default {
  calculatePositionSize,
  calculateKelly,
  calculateRiskReward,
  calculateBrokerage,
  calculateOptionsBrokerage,
  compareBrokers,
  getIVAnalysis,
  calculateIVCrush,
  getOptimalRisk,
  calculateCompounding,
};
