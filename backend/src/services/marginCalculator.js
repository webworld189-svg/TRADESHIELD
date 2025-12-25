import { logger } from '../utils/logger.js';

class MarginCalculator {
  constructor() {
    this.spanMarginRates = {
      NIFTY: { initial: 0.12, exposure: 0.035 },
      BANKNIFTY: { initial: 0.14, exposure: 0.04 },
      FINNIFTY: { initial: 0.13, exposure: 0.038 },
      STOCKS: { initial: 0.20, exposure: 0.05 },
    };

    this.lotSizes = {
      NIFTY: 25,
      BANKNIFTY: 15,
      FINNIFTY: 25,
    };
  }

  calculateOptionBuyMargin(optionPrice, quantity, lotSize) {
    const premium = optionPrice * quantity * lotSize;
    return {
      premium,
      totalMargin: premium,
      type: 'PREMIUM',
      breakdown: {
        premium,
        spanMargin: 0,
        exposureMargin: 0,
      },
    };
  }

  calculateOptionSellMargin(underlyingPrice, strikePrice, optionPrice, optionType, quantity, lotSize, symbol) {
    const rates = this.spanMarginRates[symbol] || this.spanMarginRates.STOCKS;
    const contractValue = underlyingPrice * quantity * lotSize;
    
    let otmAmount = 0;
    if (optionType === 'CE') {
      otmAmount = Math.max(0, strikePrice - underlyingPrice);
    } else {
      otmAmount = Math.max(0, underlyingPrice - strikePrice);
    }

    const spanMargin = contractValue * rates.initial;
    const exposureMargin = contractValue * rates.exposure;
    const premiumReceived = optionPrice * quantity * lotSize;
    
    const otmDiscount = Math.min(otmAmount * quantity * lotSize * 0.5, spanMargin * 0.3);
    
    const totalMargin = spanMargin + exposureMargin - premiumReceived - otmDiscount;

    return {
      totalMargin: Math.max(totalMargin, premiumReceived),
      type: 'SPAN',
      breakdown: {
        spanMargin: parseFloat(spanMargin.toFixed(2)),
        exposureMargin: parseFloat(exposureMargin.toFixed(2)),
        premiumReceived: parseFloat(premiumReceived.toFixed(2)),
        otmDiscount: parseFloat(otmDiscount.toFixed(2)),
        netMargin: parseFloat(totalMargin.toFixed(2)),
      },
    };
  }

  calculateSpreadMargin(leg1, leg2, underlyingPrice, lotSize, symbol) {
    if (leg1.action === leg2.action) {
      const margin1 = this.calculateLegMargin(leg1, underlyingPrice, lotSize, symbol);
      const margin2 = this.calculateLegMargin(leg2, underlyingPrice, lotSize, symbol);
      return {
        totalMargin: margin1.totalMargin + margin2.totalMargin,
        type: 'COMBINED',
        breakdown: { leg1: margin1, leg2: margin2 },
      };
    }

    const spreadWidth = Math.abs(leg1.strike - leg2.strike) * leg1.quantity * lotSize;
    const premiumDiff = Math.abs(leg1.premium - leg2.premium) * leg1.quantity * lotSize;
    
    const spreadMargin = Math.max(spreadWidth - premiumDiff, premiumDiff);

    return {
      totalMargin: parseFloat(spreadMargin.toFixed(2)),
      type: 'SPREAD',
      spreadBenefit: true,
      breakdown: {
        spreadWidth,
        premiumDifference: premiumDiff,
        marginRequired: spreadMargin,
      },
    };
  }

  calculateLegMargin(leg, underlyingPrice, lotSize, symbol) {
    if (leg.action === 'BUY') {
      return this.calculateOptionBuyMargin(leg.premium, leg.quantity, lotSize);
    }
    return this.calculateOptionSellMargin(
      underlyingPrice,
      leg.strike,
      leg.premium,
      leg.type,
      leg.quantity,
      lotSize,
      symbol
    );
  }

  calculateStrategyMargin(legs, underlyingPrice, lotSize, symbol) {
    const buyLegs = legs.filter(l => l.action === 'BUY');
    const sellLegs = legs.filter(l => l.action === 'SELL');

    if (sellLegs.length === 0) {
      const totalPremium = buyLegs.reduce((sum, leg) => 
        sum + (leg.premium * leg.quantity * lotSize), 0
      );
      return {
        totalMargin: totalPremium,
        type: 'PREMIUM_ONLY',
        breakdown: { totalPremium },
      };
    }

    let totalMargin = 0;
    const breakdownLegs = [];

    for (const leg of legs) {
      const legMargin = this.calculateLegMargin(leg, underlyingPrice, lotSize, symbol);
      breakdownLegs.push({ ...leg, margin: legMargin });
      
      if (leg.action === 'SELL') {
        totalMargin += legMargin.totalMargin;
      }
    }

    const hasProtection = buyLegs.length > 0 && sellLegs.length > 0;
    if (hasProtection) {
      const maxRisk = this.calculateMaxRisk(legs, lotSize);
      totalMargin = Math.min(totalMargin, maxRisk * 1.5);
    }

    return {
      totalMargin: parseFloat(totalMargin.toFixed(2)),
      type: hasProtection ? 'PROTECTED' : 'NAKED',
      hasSpreadBenefit: hasProtection,
      breakdown: {
        legs: breakdownLegs,
        spreadBenefit: hasProtection ? 'Applied' : 'None',
      },
    };
  }

  calculateMaxRisk(legs, lotSize) {
    const strikes = legs.map(l => l.strike).sort((a, b) => a - b);
    const minStrike = strikes[0];
    const maxStrike = strikes[strikes.length - 1];
    
    let maxLoss = 0;
    
    for (let price = minStrike - 500; price <= maxStrike + 500; price += 10) {
      let pnl = 0;
      
      for (const leg of legs) {
        let intrinsic = 0;
        if (leg.type === 'CE') {
          intrinsic = Math.max(0, price - leg.strike);
        } else {
          intrinsic = Math.max(0, leg.strike - price);
        }
        
        const legPnl = leg.action === 'BUY'
          ? (intrinsic - leg.premium) * leg.quantity * lotSize
          : (leg.premium - intrinsic) * leg.quantity * lotSize;
        
        pnl += legPnl;
      }
      
      maxLoss = Math.min(maxLoss, pnl);
    }
    
    return Math.abs(maxLoss);
  }

  getMarginSummary(marginResult, availableBalance) {
    return {
      ...marginResult,
      availableBalance,
      sufficient: availableBalance >= marginResult.totalMargin,
      utilizationPercent: ((marginResult.totalMargin / availableBalance) * 100).toFixed(2),
      remainingAfterTrade: availableBalance - marginResult.totalMargin,
    };
  }
}

export const marginCalculator = new MarginCalculator();
export default marginCalculator;
