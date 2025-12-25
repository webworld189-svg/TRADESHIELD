import { calculateImpliedVolatility } from '../utils/blackScholes.js';
import { logger } from '../utils/logger.js';

class IVAnalysisService {
  constructor() {
    this.ivHistory = new Map();
    this.ivPercentileWindow = 252;
  }

  calculateIVPercentile(currentIV, historicalIVs) {
    if (!historicalIVs || historicalIVs.length === 0) {
      return { percentile: 50, rank: 50 };
    }

    const sorted = [...historicalIVs].sort((a, b) => a - b);
    const belowCount = sorted.filter(iv => iv < currentIV).length;
    const percentile = (belowCount / sorted.length) * 100;

    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const rank = max !== min ? ((currentIV - min) / (max - min)) * 100 : 50;

    return {
      percentile: parseFloat(percentile.toFixed(2)),
      rank: parseFloat(rank.toFixed(2)),
      min: parseFloat(min.toFixed(2)),
      max: parseFloat(max.toFixed(2)),
      mean: parseFloat((sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(2)),
      current: parseFloat(currentIV.toFixed(2)),
    };
  }

  analyzeIVSkew(optionChain) {
    const chain = optionChain.chain;
    const spotPrice = optionChain.spotPrice;
    const atmStrike = optionChain.atmStrike;

    const callIVs = chain.map(row => ({
      strike: row.strike,
      iv: parseFloat(row.call.iv),
      moneyness: (row.strike - spotPrice) / spotPrice * 100,
    }));

    const putIVs = chain.map(row => ({
      strike: row.strike,
      iv: parseFloat(row.put.iv),
      moneyness: (spotPrice - row.strike) / spotPrice * 100,
    }));

    const atmCallIV = chain.find(r => r.strike === atmStrike)?.call.iv || 15;
    const atmPutIV = chain.find(r => r.strike === atmStrike)?.put.iv || 15;

    const otmPutIV = chain.filter(r => r.strike < atmStrike).slice(-3)
      .reduce((sum, r) => sum + parseFloat(r.put.iv), 0) / 3;
    const otmCallIV = chain.filter(r => r.strike > atmStrike).slice(0, 3)
      .reduce((sum, r) => sum + parseFloat(r.call.iv), 0) / 3;

    const skew = otmPutIV - otmCallIV;
    const smirk = otmPutIV - parseFloat(atmPutIV);

    return {
      atmIV: {
        call: parseFloat(atmCallIV),
        put: parseFloat(atmPutIV),
        average: parseFloat(((parseFloat(atmCallIV) + parseFloat(atmPutIV)) / 2).toFixed(2)),
      },
      skew: {
        value: parseFloat(skew.toFixed(2)),
        interpretation: skew > 3 ? 'Bearish Skew (Put Premium)' : 
                        skew < -3 ? 'Bullish Skew (Call Premium)' : 'Neutral',
      },
      smirk: {
        value: parseFloat(smirk.toFixed(2)),
        interpretation: smirk > 2 ? 'Fear in market (OTM Puts expensive)' : 'Normal',
      },
      ivCurve: {
        calls: callIVs,
        puts: putIVs,
      },
      recommendation: this.getIVRecommendation(skew, parseFloat(atmCallIV)),
    };
  }

  getIVRecommendation(skew, atmIV) {
    const recommendations = [];

    if (atmIV > 20) {
      recommendations.push('High IV - Consider selling options');
    } else if (atmIV < 12) {
      recommendations.push('Low IV - Consider buying options');
    }

    if (skew > 5) {
      recommendations.push('Strong put skew - Market fearful, consider put credit spreads');
    } else if (skew < -5) {
      recommendations.push('Strong call skew - Market greedy, consider call credit spreads');
    }

    return recommendations;
  }

  analyzeIVCrush(currentIV, expectedIV, optionPrice, daysToExpiry) {
    const ivDrop = currentIV - expectedIV;
    const vegaImpact = optionPrice * 0.01 * ivDrop;
    const priceAfterCrush = Math.max(0, optionPrice - vegaImpact);
    const crushPercent = (vegaImpact / optionPrice) * 100;

    return {
      currentIV,
      expectedIV,
      ivDrop: parseFloat(ivDrop.toFixed(2)),
      estimatedLoss: parseFloat(vegaImpact.toFixed(2)),
      priceAfterCrush: parseFloat(priceAfterCrush.toFixed(2)),
      crushPercent: parseFloat(crushPercent.toFixed(2)),
      warning: crushPercent > 20 ? 'High IV Crush Risk!' : null,
    };
  }

  getIVZones(currentIV, historicalIVs) {
    const stats = this.calculateIVPercentile(currentIV, historicalIVs);
    
    let zone, action;
    if (stats.percentile >= 80) {
      zone = 'VERY_HIGH';
      action = 'Strong Sell (Short Straddle/Strangle)';
    } else if (stats.percentile >= 60) {
      zone = 'HIGH';
      action = 'Sell Premium (Credit Spreads)';
    } else if (stats.percentile >= 40) {
      zone = 'NEUTRAL';
      action = 'Directional Trades';
    } else if (stats.percentile >= 20) {
      zone = 'LOW';
      action = 'Buy Premium (Debit Spreads)';
    } else {
      zone = 'VERY_LOW';
      action = 'Strong Buy (Long Straddle/Strangle)';
    }

    return {
      ...stats,
      zone,
      action,
      color: zone === 'VERY_HIGH' ? 'red' : 
             zone === 'HIGH' ? 'orange' : 
             zone === 'NEUTRAL' ? 'yellow' : 
             zone === 'LOW' ? 'lightgreen' : 'green',
    };
  }

  generateMockHistoricalIV(currentIV, days = 252) {
    const history = [];
    const baseIV = currentIV * 0.8;
    const range = currentIV * 0.5;

    for (let i = 0; i < days; i++) {
      const randomFactor = Math.sin(i / 30) * 0.3 + (Math.random() - 0.5) * 0.4;
      history.push(baseIV + range * (0.5 + randomFactor));
    }

    return history;
  }
}

export const ivAnalysis = new IVAnalysisService();
export default ivAnalysis;
