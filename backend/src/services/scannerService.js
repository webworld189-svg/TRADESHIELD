import { config } from '../config/index.js';
import { supabaseAdmin, isMockMode } from '../config/supabase.js';
import { angelOneService } from './angelOneService.js';
import { calculateRSI, calculateVWAP, detectORBBreakout, calculateVolumeProfile } from '../utils/indicators.js';
import { logger } from '../utils/logger.js';

class ScannerService {
  constructor() {
    this.fnoStocks = [];
    this.scanResults = new Map();
    this.scanInterval = null;
  }

  async initialize() {
    this.fnoStocks = await this.loadFNOStocks();
    logger.info(`Scanner initialized with ${this.fnoStocks.length} F&O stocks`);
  }

  async loadFNOStocks() {
    return [
      { symbol: 'RELIANCE', token: '2885', lotSize: 250 },
      { symbol: 'TCS', token: '11536', lotSize: 150 },
      { symbol: 'HDFCBANK', token: '1333', lotSize: 550 },
      { symbol: 'INFY', token: '1594', lotSize: 300 },
      { symbol: 'ICICIBANK', token: '4963', lotSize: 700 },
      { symbol: 'SBIN', token: '3045', lotSize: 750 },
      { symbol: 'BHARTIARTL', token: '10604', lotSize: 475 },
      { symbol: 'ITC', token: '1660', lotSize: 1600 },
      { symbol: 'KOTAKBANK', token: '1922', lotSize: 400 },
      { symbol: 'LT', token: '11483', lotSize: 150 },
      { symbol: 'AXISBANK', token: '5900', lotSize: 600 },
      { symbol: 'ASIANPAINT', token: '236', lotSize: 200 },
      { symbol: 'MARUTI', token: '10999', lotSize: 50 },
      { symbol: 'SUNPHARMA', token: '3351', lotSize: 350 },
      { symbol: 'TITAN', token: '3506', lotSize: 175 },
      { symbol: 'BAJFINANCE', token: '317', lotSize: 125 },
      { symbol: 'WIPRO', token: '3787', lotSize: 1500 },
      { symbol: 'HCLTECH', token: '7229', lotSize: 350 },
      { symbol: 'NTPC', token: '11630', lotSize: 2850 },
      { symbol: 'POWERGRID', token: '14977', lotSize: 2880 },
      { symbol: 'TATAMOTORS', token: '3456', lotSize: 575 },
      { symbol: 'TATASTEEL', token: '3499', lotSize: 425 },
      { symbol: 'ONGC', token: '2475', lotSize: 2875 },
      { symbol: 'COALINDIA', token: '20374', lotSize: 1500 },
      { symbol: 'JSWSTEEL', token: '11723', lotSize: 225 },
      { symbol: 'ADANIENT', token: '25', lotSize: 250 },
      { symbol: 'ADANIPORTS', token: '15083', lotSize: 625 },
      { symbol: 'BAJAJFINSV', token: '16675', lotSize: 125 },
      { symbol: 'TECHM', token: '13538', lotSize: 600 },
      { symbol: 'ULTRACEMCO', token: '11532', lotSize: 100 },
    ];
  }

  async scanVolumeShockers(userId) {
    const signals = [];
    
    for (const stock of this.fnoStocks) {
      try {
        const candles = await this.getHistoricalCandles(userId, stock, 'FIVE_MINUTE', 30);
        if (!candles || candles.length < 21) continue;

        const volumeProfile = calculateVolumeProfile(candles);
        
        if (volumeProfile && volumeProfile.isVolumeShocker) {
          const currentCandle = candles[candles.length - 1];
          const priceChange = ((currentCandle.close - currentCandle.open) / currentCandle.open) * 100;
          
          signals.push({
            symbol: stock.symbol,
            token: stock.token,
            lotSize: stock.lotSize,
            strategy: 'VOLUME_SHOCKER',
            volumeRatio: volumeProfile.volumeRatio.toFixed(2),
            currentVolume: volumeProfile.currentVolume,
            avgVolume: volumeProfile.avgVolume,
            ltp: currentCandle.close,
            priceChange: priceChange.toFixed(2),
            direction: priceChange > 0 ? 'BULLISH' : 'BEARISH',
            confidence: Math.min(70 + (volumeProfile.volumeRatio * 5), 95),
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        logger.debug(`Volume scan error for ${stock.symbol}:`, error.message);
      }
    }

    return signals.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  async scanVWAPCross(userId) {
    const signals = [];

    for (const stock of this.fnoStocks) {
      try {
        const candles = await this.getHistoricalCandles(userId, stock, 'FIVE_MINUTE', 50);
        if (!candles || candles.length < 10) continue;

        const vwap = calculateVWAP(candles);
        const currentPrice = candles[candles.length - 1].close;
        const prevPrice = candles[candles.length - 2].close;

        const crossedAbove = prevPrice < vwap && currentPrice > vwap;
        const crossedBelow = prevPrice > vwap && currentPrice < vwap;

        if (crossedAbove || crossedBelow) {
          const distanceFromVWAP = ((currentPrice - vwap) / vwap) * 100;
          
          signals.push({
            symbol: stock.symbol,
            token: stock.token,
            lotSize: stock.lotSize,
            strategy: 'VWAP_CROSS',
            vwap: vwap.toFixed(2),
            ltp: currentPrice,
            crossType: crossedAbove ? 'ABOVE' : 'BELOW',
            direction: crossedAbove ? 'BULLISH' : 'BEARISH',
            distanceFromVWAP: distanceFromVWAP.toFixed(2),
            confidence: Math.min(75 + Math.abs(distanceFromVWAP) * 2, 90),
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        logger.debug(`VWAP scan error for ${stock.symbol}:`, error.message);
      }
    }

    return signals.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  async scanORBBreakout(userId) {
    const signals = [];
    const marketOpenTime = new Date();
    marketOpenTime.setHours(9, 15, 0, 0);

    for (const stock of this.fnoStocks) {
      try {
        const candles = await this.getHistoricalCandles(userId, stock, 'FIFTEEN_MINUTE', 10);
        if (!candles || candles.length < 2) continue;

        const orb = detectORBBreakout(candles, 1);
        
        if (orb && (orb.breakoutUp || orb.breakoutDown)) {
          const breakoutStrength = ((orb.currentPrice - (orb.breakoutUp ? orb.orbHigh : orb.orbLow)) / orb.orbRange) * 100;
          
          signals.push({
            symbol: stock.symbol,
            token: stock.token,
            lotSize: stock.lotSize,
            strategy: 'ORB_BREAKOUT',
            orbHigh: orb.orbHigh.toFixed(2),
            orbLow: orb.orbLow.toFixed(2),
            orbRange: orb.orbRange.toFixed(2),
            ltp: orb.currentPrice,
            breakoutType: orb.breakoutUp ? 'UPPER' : 'LOWER',
            direction: orb.breakoutUp ? 'BULLISH' : 'BEARISH',
            breakoutStrength: breakoutStrength.toFixed(2),
            confidence: Math.min(72 + Math.abs(breakoutStrength), 92),
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        logger.debug(`ORB scan error for ${stock.symbol}:`, error.message);
      }
    }

    return signals.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  async scanMeanReversion(userId) {
    const signals = [];

    for (const stock of this.fnoStocks) {
      try {
        const candles = await this.getHistoricalCandles(userId, stock, 'FIVE_MINUTE', 30);
        if (!candles || candles.length < 20) continue;

        const prices = candles.map(c => c.close);
        const rsi = calculateRSI(prices);
        
        if (rsi !== null && (rsi < 30 || rsi > 70)) {
          const currentPrice = prices[prices.length - 1];
          const isOversold = rsi < 30;
          const isOverbought = rsi > 70;
          
          signals.push({
            symbol: stock.symbol,
            token: stock.token,
            lotSize: stock.lotSize,
            strategy: 'MEAN_REVERSION',
            rsi: rsi.toFixed(2),
            ltp: currentPrice,
            condition: isOversold ? 'OVERSOLD' : 'OVERBOUGHT',
            direction: isOversold ? 'BULLISH' : 'BEARISH',
            extremity: isOversold ? (30 - rsi) : (rsi - 70),
            confidence: Math.min(70 + (isOversold ? (30 - rsi) : (rsi - 70)), 88),
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        logger.debug(`RSI scan error for ${stock.symbol}:`, error.message);
      }
    }

    return signals.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  async getHistoricalCandles(userId, stock, interval, count) {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 5);

    const result = await angelOneService.getHistoricalData(userId, {
      exchange: 'NSE',
      symbolToken: stock.token,
      interval: interval,
      fromDate: fromDate.toISOString().replace('T', ' ').split('.')[0],
      toDate: toDate.toISOString().replace('T', ' ').split('.')[0],
    });

    if (!result.success || !result.data) return null;

    return result.data.slice(-count).map(candle => ({
      timestamp: candle[0],
      open: parseFloat(candle[1]),
      high: parseFloat(candle[2]),
      low: parseFloat(candle[3]),
      close: parseFloat(candle[4]),
      volume: parseInt(candle[5]),
    }));
  }

  async runAllScanners(userId) {
    logger.info('Running all scanners...');

    const [volumeShockers, vwapCross, orbBreakout, meanReversion] = await Promise.all([
      this.scanVolumeShockers(userId),
      this.scanVWAPCross(userId),
      this.scanORBBreakout(userId),
      this.scanMeanReversion(userId),
    ]);

    const results = {
      volumeShockers,
      vwapCross,
      orbBreakout,
      meanReversion,
      summary: {
        totalSignals: volumeShockers.length + vwapCross.length + orbBreakout.length + meanReversion.length,
        bullishSignals: [...volumeShockers, ...vwapCross, ...orbBreakout, ...meanReversion]
          .filter(s => s.direction === 'BULLISH').length,
        bearishSignals: [...volumeShockers, ...vwapCross, ...orbBreakout, ...meanReversion]
          .filter(s => s.direction === 'BEARISH').length,
        lastScan: new Date().toISOString(),
      },
    };

    this.scanResults.set(userId, results);
    return results;
  }

  async startAutoScanning(userId, io) {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
    }

    this.scanInterval = setInterval(async () => {
      const results = await this.runAllScanners(userId);
      io.to(userId).emit('scannerUpdate', results);
    }, config.trading.scannerInterval);

    const initialResults = await this.runAllScanners(userId);
    return initialResults;
  }

  stopAutoScanning() {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }

  async getTopMomentumStocks(userId, count = 5) {
    const allSignals = [];
    const results = this.scanResults.get(userId);
    
    if (results) {
      allSignals.push(...results.volumeShockers);
      allSignals.push(...results.vwapCross);
      allSignals.push(...results.orbBreakout);
      allSignals.push(...results.meanReversion);
    }

    const grouped = {};
    allSignals.forEach(signal => {
      if (!grouped[signal.symbol]) {
        grouped[signal.symbol] = {
          symbol: signal.symbol,
          token: signal.token,
          lotSize: signal.lotSize,
          ltp: signal.ltp,
          signals: [],
          avgConfidence: 0,
          direction: signal.direction,
        };
      }
      grouped[signal.symbol].signals.push(signal.strategy);
      grouped[signal.symbol].avgConfidence = 
        (grouped[signal.symbol].avgConfidence + signal.confidence) / 2;
    });

    return Object.values(grouped)
      .sort((a, b) => b.signals.length - a.signals.length || b.avgConfidence - a.avgConfidence)
      .slice(0, count);
  }
}

export const scannerService = new ScannerService();
export default scannerService;
