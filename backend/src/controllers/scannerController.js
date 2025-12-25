import { scannerService } from '../services/scannerService.js';
import { logger } from '../utils/logger.js';

export const runAllScanners = async (req, res) => {
  try {
    const results = await scannerService.runAllScanners(req.userId);

    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    logger.error('Run scanners error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getVolumeShockers = async (req, res) => {
  try {
    const signals = await scannerService.scanVolumeShockers(req.userId);

    res.json({
      success: true,
      data: {
        strategy: 'VOLUME_SHOCKER',
        description: 'Stocks with volume > 3x average',
        signals,
        count: signals.length,
      },
    });
  } catch (error) {
    logger.error('Volume shockers error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getVWAPCross = async (req, res) => {
  try {
    const signals = await scannerService.scanVWAPCross(req.userId);

    res.json({
      success: true,
      data: {
        strategy: 'VWAP_CROSS',
        description: 'Stocks crossing VWAP on 5min chart',
        signals,
        count: signals.length,
      },
    });
  } catch (error) {
    logger.error('VWAP cross error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getORBBreakout = async (req, res) => {
  try {
    const signals = await scannerService.scanORBBreakout(req.userId);

    res.json({
      success: true,
      data: {
        strategy: 'ORB_BREAKOUT',
        description: '15-min opening range breakout',
        signals,
        count: signals.length,
      },
    });
  } catch (error) {
    logger.error('ORB breakout error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getMeanReversion = async (req, res) => {
  try {
    const signals = await scannerService.scanMeanReversion(req.userId);

    res.json({
      success: true,
      data: {
        strategy: 'MEAN_REVERSION',
        description: 'RSI divergence signals (<30 or >70)',
        signals,
        count: signals.length,
      },
    });
  } catch (error) {
    logger.error('Mean reversion error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getTopMomentum = async (req, res) => {
  try {
    const { count = 5 } = req.query;
    const stocks = await scannerService.getTopMomentumStocks(req.userId, parseInt(count));

    res.json({
      success: true,
      data: {
        title: 'Top Momentum Stocks',
        description: 'Stocks with multiple scanner signals',
        stocks,
      },
    });
  } catch (error) {
    logger.error('Top momentum error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const startAutoScanning = async (req, res) => {
  try {
    const io = global.io;
    const results = await scannerService.startAutoScanning(req.userId, io);

    res.json({
      success: true,
      data: {
        message: 'Auto scanning started (every 2 minutes)',
        initialResults: results,
      },
    });
  } catch (error) {
    logger.error('Start auto scanning error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const stopAutoScanning = async (req, res) => {
  try {
    scannerService.stopAutoScanning();

    res.json({
      success: true,
      message: 'Auto scanning stopped',
    });
  } catch (error) {
    logger.error('Stop auto scanning error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  runAllScanners,
  getVolumeShockers,
  getVWAPCross,
  getORBBreakout,
  getMeanReversion,
  getTopMomentum,
  startAutoScanning,
  stopAutoScanning,
};
