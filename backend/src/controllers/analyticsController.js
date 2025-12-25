import { riskAnalytics } from '../services/riskAnalytics.js';
import { oiAnalysis } from '../services/oiAnalysis.js';
import { exportService } from '../services/exportService.js';
import { optionChainService } from '../services/optionChainService.js';
import { marginCalculator } from '../services/marginCalculator.js';
import { logger } from '../utils/logger.js';

export const getPortfolioAnalytics = async (req, res) => {
  try {
    const { days } = req.query;
    const result = await riskAnalytics.getPortfolioAnalytics(req.userId, parseInt(days) || 30);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Get analytics error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getOIAnalysis = async (req, res) => {
  try {
    const { symbol } = req.params;
    const chainResult = await optionChainService.getOptionChain(req.userId, symbol);
    
    if (!chainResult.success) {
      return res.status(400).json({ success: false, error: chainResult.error });
    }

    const analysis = oiAnalysis.analyzeOIData(chainResult.data);

    res.json({ success: true, data: analysis });
  } catch (error) {
    logger.error('Get OI analysis error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getOIChart = async (req, res) => {
  try {
    const { symbol } = req.params;
    const chainResult = await optionChainService.getOptionChain(req.userId, symbol);
    
    if (!chainResult.success) {
      return res.status(400).json({ success: false, error: chainResult.error });
    }

    const chartData = oiAnalysis.getOIChart(chainResult.data);

    res.json({ success: true, data: chartData });
  } catch (error) {
    logger.error('Get OI chart error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const calculateMargin = async (req, res) => {
  try {
    const { legs, symbol, underlyingPrice, lotSize } = req.body;

    if (!legs || !symbol) {
      return res.status(400).json({
        success: false,
        error: 'Legs and symbol are required',
      });
    }

    const result = marginCalculator.calculateStrategyMargin(
      legs,
      underlyingPrice,
      lotSize || 25,
      symbol
    );

    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Calculate margin error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const exportTrades = async (req, res) => {
  try {
    const { startDate, endDate, format } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'Start date and end date are required',
      });
    }

    const result = await exportService.generateTradeReport(
      req.userId,
      startDate,
      endDate,
      format || 'json'
    );

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    if (result.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=trades_${startDate}_${endDate}.csv`);
      return res.send(result.data);
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Export trades error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getTaxReport = async (req, res) => {
  try {
    const { financialYear } = req.params;
    const result = await exportService.generateTaxReport(req.userId, financialYear);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Get tax report error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getPerformanceReport = async (req, res) => {
  try {
    const { days } = req.query;
    const result = await exportService.generatePerformanceReport(req.userId, parseInt(days) || 30);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Get performance report error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export default {
  getPortfolioAnalytics,
  getOIAnalysis,
  getOIChart,
  calculateMargin,
  exportTrades,
  getTaxReport,
  getPerformanceReport,
};
