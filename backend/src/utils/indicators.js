export const calculateSMA = (data, period) => {
  if (data.length < period) return null;
  const sum = data.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
};

export const calculateEMA = (data, period) => {
  if (data.length < period) return null;
  const multiplier = 2 / (period + 1);
  let ema = calculateSMA(data.slice(0, period), period);
  
  for (let i = period; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
  }
  return ema;
};

export const calculateRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return null;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }
  
  let avgGain = gains / period;
  let avgLoss = losses / period;
  
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - change) / period;
    }
  }
  
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

export const calculateVWAP = (candles) => {
  if (!candles || candles.length === 0) return null;
  
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;
  
  candles.forEach(candle => {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3;
    cumulativeTPV += typicalPrice * candle.volume;
    cumulativeVolume += candle.volume;
  });
  
  return cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : null;
};

export const calculateATR = (candles, period = 14) => {
  if (candles.length < period + 1) return null;
  
  const trueRanges = [];
  
  for (let i = 1; i < candles.length; i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i - 1].close;
    
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }
  
  return calculateSMA(trueRanges.slice(-period), period);
};

export const calculateBollingerBands = (prices, period = 20, stdDev = 2) => {
  if (prices.length < period) return null;
  
  const sma = calculateSMA(prices.slice(-period), period);
  const squaredDiffs = prices.slice(-period).map(p => Math.pow(p - sma, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
  const standardDeviation = Math.sqrt(variance);
  
  return {
    upper: sma + (stdDev * standardDeviation),
    middle: sma,
    lower: sma - (stdDev * standardDeviation),
  };
};

export const calculateMACD = (prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) => {
  if (prices.length < slowPeriod + signalPeriod) return null;
  
  const fastEMA = calculateEMA(prices, fastPeriod);
  const slowEMA = calculateEMA(prices, slowPeriod);
  const macdLine = fastEMA - slowEMA;
  
  const macdHistory = [];
  for (let i = slowPeriod; i <= prices.length; i++) {
    const fast = calculateEMA(prices.slice(0, i), fastPeriod);
    const slow = calculateEMA(prices.slice(0, i), slowPeriod);
    macdHistory.push(fast - slow);
  }
  
  const signalLine = calculateEMA(macdHistory, signalPeriod);
  const histogram = macdLine - signalLine;
  
  return { macdLine, signalLine, histogram };
};

export const detectORBBreakout = (candles, orbPeriod = 15) => {
  if (!candles || candles.length < orbPeriod) return null;
  
  const orbCandles = candles.slice(0, orbPeriod);
  const orbHigh = Math.max(...orbCandles.map(c => c.high));
  const orbLow = Math.min(...orbCandles.map(c => c.low));
  const currentPrice = candles[candles.length - 1].close;
  
  return {
    orbHigh,
    orbLow,
    orbRange: orbHigh - orbLow,
    currentPrice,
    breakoutUp: currentPrice > orbHigh,
    breakoutDown: currentPrice < orbLow,
  };
};

export const calculateVolumeProfile = (candles, avgPeriod = 20) => {
  if (!candles || candles.length < avgPeriod) return null;
  
  const avgVolume = candles.slice(-avgPeriod).reduce((sum, c) => sum + c.volume, 0) / avgPeriod;
  const currentVolume = candles[candles.length - 1].volume;
  const volumeRatio = currentVolume / avgVolume;
  
  return {
    avgVolume,
    currentVolume,
    volumeRatio,
    isVolumeShocker: volumeRatio >= 3,
  };
};

export default {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateVWAP,
  calculateATR,
  calculateBollingerBands,
  calculateMACD,
  detectORBBreakout,
  calculateVolumeProfile,
};
