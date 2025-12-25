import { config } from '../config/index.js';
import { angelOneService } from './angelOneService.js';
import { calculateGreeks } from '../utils/blackScholes.js';
import { logger } from '../utils/logger.js';

class OptionChainService {
  constructor() {
    this.optionChainCache = new Map();
    this.spotPrices = new Map();
    this.indexSymbols = {
      NIFTY: { token: '99926000', lotSize: 25, stepSize: 50 },
      BANKNIFTY: { token: '99926009', lotSize: 15, stepSize: 100 },
      FINNIFTY: { token: '99926037', lotSize: 25, stepSize: 50 },
    };
  }

  async getOptionChain(userId, symbol) {
    const symbolConfig = this.indexSymbols[symbol.toUpperCase()];
    if (!symbolConfig) {
      return { success: false, error: 'Invalid symbol. Use NIFTY, BANKNIFTY, or FINNIFTY' };
    }

    try {
      const spotResult = await angelOneService.getLTP(
        userId,
        'NSE',
        symbol,
        symbolConfig.token
      );

      let spotPrice = 21850;
      if (spotResult.success && spotResult.data) {
        const fetchedData = spotResult.data.fetched?.[0];
        if (fetchedData) {
          spotPrice = parseFloat(Object.values(fetchedData)[0]?.ltp || spotPrice);
        }
      }

      this.spotPrices.set(symbol, spotPrice);

      const atmStrike = Math.round(spotPrice / symbolConfig.stepSize) * symbolConfig.stepSize;
      const strikes = this.generateStrikes(atmStrike, symbolConfig.stepSize, 20);
      const expiry = this.getNearestExpiry();
      const daysToExpiry = this.getDaysToExpiry(expiry);

      const chain = await this.buildOptionChain(
        userId,
        symbol,
        strikes,
        expiry,
        spotPrice,
        daysToExpiry,
        symbolConfig.lotSize
      );

      return {
        success: true,
        data: {
          symbol,
          spotPrice,
          atmStrike,
          expiry: this.formatExpiry(expiry),
          lotSize: symbolConfig.lotSize,
          chain,
          lastUpdated: new Date().toISOString(),
        },
      };
    } catch (error) {
      logger.error('Option chain error:', error);
      return { success: false, error: error.message };
    }
  }

  generateStrikes(atmStrike, stepSize, count) {
    const strikes = [];
    const halfCount = Math.floor(count / 2);

    for (let i = -halfCount; i <= halfCount; i++) {
      strikes.push(atmStrike + i * stepSize);
    }

    return strikes;
  }

  async buildOptionChain(userId, symbol, strikes, expiry, spotPrice, daysToExpiry, lotSize) {
    const chain = [];
    const riskFreeRate = 0.065;
    const impliedVolatility = 0.15;

    for (const strike of strikes) {
      const callSymbol = `${symbol}${expiry}${strike}CE`;
      const putSymbol = `${symbol}${expiry}${strike}PE`;

      const callGreeks = calculateGreeks(
        spotPrice,
        strike,
        daysToExpiry,
        impliedVolatility,
        riskFreeRate,
        'CE'
      );

      const putGreeks = calculateGreeks(
        spotPrice,
        strike,
        daysToExpiry,
        impliedVolatility,
        riskFreeRate,
        'PE'
      );

      const callPrice = this.estimateOptionPrice(spotPrice, strike, 'CE', daysToExpiry);
      const putPrice = this.estimateOptionPrice(spotPrice, strike, 'PE', daysToExpiry);

      chain.push({
        strike,
        isATM: strike === Math.round(spotPrice / 50) * 50,
        isITM: {
          call: spotPrice > strike,
          put: spotPrice < strike,
        },
        call: {
          symbol: callSymbol,
          token: this.generateMockToken(callSymbol),
          ltp: callPrice,
          change: (Math.random() - 0.5) * 20,
          changePercent: (Math.random() - 0.5) * 10,
          oi: Math.floor(Math.random() * 500000) + 100000,
          oiChange: Math.floor((Math.random() - 0.5) * 50000),
          volume: Math.floor(Math.random() * 100000) + 10000,
          iv: (impliedVolatility * 100 + (Math.random() - 0.5) * 5).toFixed(2),
          delta: callGreeks.delta,
          theta: callGreeks.theta,
          gamma: callGreeks.gamma,
          vega: callGreeks.vega,
          bidPrice: (callPrice * 0.99).toFixed(2),
          askPrice: (callPrice * 1.01).toFixed(2),
          bidQty: Math.floor(Math.random() * 1000) * lotSize,
          askQty: Math.floor(Math.random() * 1000) * lotSize,
        },
        put: {
          symbol: putSymbol,
          token: this.generateMockToken(putSymbol),
          ltp: putPrice,
          change: (Math.random() - 0.5) * 20,
          changePercent: (Math.random() - 0.5) * 10,
          oi: Math.floor(Math.random() * 500000) + 100000,
          oiChange: Math.floor((Math.random() - 0.5) * 50000),
          volume: Math.floor(Math.random() * 100000) + 10000,
          iv: (impliedVolatility * 100 + (Math.random() - 0.5) * 5).toFixed(2),
          delta: putGreeks.delta,
          theta: putGreeks.theta,
          gamma: putGreeks.gamma,
          vega: putGreeks.vega,
          bidPrice: (putPrice * 0.99).toFixed(2),
          askPrice: (putPrice * 1.01).toFixed(2),
          bidQty: Math.floor(Math.random() * 1000) * lotSize,
          askQty: Math.floor(Math.random() * 1000) * lotSize,
        },
      });
    }

    return chain;
  }

  estimateOptionPrice(spotPrice, strike, optionType, daysToExpiry) {
    const intrinsic = optionType === 'CE' 
      ? Math.max(0, spotPrice - strike)
      : Math.max(0, strike - spotPrice);
    
    const timeValue = Math.sqrt(daysToExpiry / 365) * spotPrice * 0.15 * 0.4;
    const distance = Math.abs(spotPrice - strike) / spotPrice;
    const distanceDecay = Math.exp(-distance * 10);
    
    return parseFloat((intrinsic + timeValue * distanceDecay).toFixed(2));
  }

  getNearestExpiry() {
    const now = new Date();
    const day = now.getDay();
    const daysUntilThursday = (4 - day + 7) % 7 || 7;
    const thursday = new Date(now);
    thursday.setDate(now.getDate() + daysUntilThursday);
    
    const year = thursday.getFullYear().toString().slice(-2);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[thursday.getMonth()];
    const date = thursday.getDate().toString().padStart(2, '0');
    
    return `${date}${month}${year}`;
  }

  formatExpiry(expiry) {
    return expiry;
  }

  getDaysToExpiry(expiry) {
    const now = new Date();
    const day = now.getDay();
    const daysUntilThursday = (4 - day + 7) % 7 || 7;
    return daysUntilThursday;
  }

  generateMockToken(symbol) {
    let hash = 0;
    for (let i = 0; i < symbol.length; i++) {
      hash = ((hash << 5) - hash) + symbol.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash).toString();
  }

  getSpotPrice(symbol) {
    return this.spotPrices.get(symbol.toUpperCase()) || null;
  }

  async getExpiryList(symbol) {
    const expiries = [];
    const now = new Date();
    
    for (let i = 0; i < 8; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + (i * 7));
      
      while (date.getDay() !== 4) {
        date.setDate(date.getDate() + 1);
      }
      
      const year = date.getFullYear().toString().slice(-2);
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const month = months[date.getMonth()];
      const day = date.getDate().toString().padStart(2, '0');
      
      expiries.push({
        label: `${day} ${month} ${date.getFullYear()}`,
        value: `${day}${month}${year}`,
        isWeekly: true,
      });
    }

    return expiries;
  }

  async getMaxPainData(userId, symbol) {
    const chainResult = await this.getOptionChain(userId, symbol);
    if (!chainResult.success) return chainResult;

    const chain = chainResult.data.chain;
    const strikes = chain.map(row => row.strike);
    
    let minPain = Infinity;
    let maxPainStrike = strikes[0];

    for (const testStrike of strikes) {
      let totalPain = 0;
      
      for (const row of chain) {
        const callPain = row.call.oi * Math.max(0, testStrike - row.strike);
        const putPain = row.put.oi * Math.max(0, row.strike - testStrike);
        totalPain += callPain + putPain;
      }
      
      if (totalPain < minPain) {
        minPain = totalPain;
        maxPainStrike = testStrike;
      }
    }

    return {
      success: true,
      data: {
        maxPainStrike,
        spotPrice: chainResult.data.spotPrice,
        distanceFromSpot: ((maxPainStrike - chainResult.data.spotPrice) / chainResult.data.spotPrice * 100).toFixed(2),
      },
    };
  }

  async getPCRData(userId, symbol) {
    const chainResult = await this.getOptionChain(userId, symbol);
    if (!chainResult.success) return chainResult;

    const chain = chainResult.data.chain;
    
    let totalCallOI = 0;
    let totalPutOI = 0;
    let totalCallVolume = 0;
    let totalPutVolume = 0;

    chain.forEach(row => {
      totalCallOI += row.call.oi;
      totalPutOI += row.put.oi;
      totalCallVolume += row.call.volume;
      totalPutVolume += row.put.volume;
    });

    const pcrOI = totalPutOI / totalCallOI;
    const pcrVolume = totalPutVolume / totalCallVolume;

    return {
      success: true,
      data: {
        pcrOI: pcrOI.toFixed(2),
        pcrVolume: pcrVolume.toFixed(2),
        totalCallOI,
        totalPutOI,
        totalCallVolume,
        totalPutVolume,
        sentiment: pcrOI > 1.2 ? 'BULLISH' : pcrOI < 0.8 ? 'BEARISH' : 'NEUTRAL',
      },
    };
  }
}

export const optionChainService = new OptionChainService();
export default optionChainService;
