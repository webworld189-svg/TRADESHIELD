import { calculateGreeks, calculateOptionPrice } from '../utils/blackScholes.js';
import { logger } from '../utils/logger.js';

class StrategyBuilder {
  constructor() {
    this.strategies = {
      LONG_STRADDLE: {
        name: 'Long Straddle',
        legs: [
          { type: 'CE', action: 'BUY', strikeOffset: 0 },
          { type: 'PE', action: 'BUY', strikeOffset: 0 },
        ],
        description: 'Buy ATM Call + ATM Put. Profit from big move in either direction.',
        maxLoss: 'Premium Paid',
        maxProfit: 'Unlimited',
        breakeven: 'Strike ± Total Premium',
      },
      SHORT_STRADDLE: {
        name: 'Short Straddle',
        legs: [
          { type: 'CE', action: 'SELL', strikeOffset: 0 },
          { type: 'PE', action: 'SELL', strikeOffset: 0 },
        ],
        description: 'Sell ATM Call + ATM Put. Profit from low volatility.',
        maxLoss: 'Unlimited',
        maxProfit: 'Premium Received',
        breakeven: 'Strike ± Total Premium',
      },
      LONG_STRANGLE: {
        name: 'Long Strangle',
        legs: [
          { type: 'CE', action: 'BUY', strikeOffset: 1 },
          { type: 'PE', action: 'BUY', strikeOffset: -1 },
        ],
        description: 'Buy OTM Call + OTM Put. Cheaper than straddle.',
        maxLoss: 'Premium Paid',
        maxProfit: 'Unlimited',
        breakeven: 'Call Strike + Premium / Put Strike - Premium',
      },
      SHORT_STRANGLE: {
        name: 'Short Strangle',
        legs: [
          { type: 'CE', action: 'SELL', strikeOffset: 1 },
          { type: 'PE', action: 'SELL', strikeOffset: -1 },
        ],
        description: 'Sell OTM Call + OTM Put. Wider profit zone than straddle.',
        maxLoss: 'Unlimited',
        maxProfit: 'Premium Received',
        breakeven: 'Call Strike + Premium / Put Strike - Premium',
      },
      IRON_CONDOR: {
        name: 'Iron Condor',
        legs: [
          { type: 'PE', action: 'BUY', strikeOffset: -2 },
          { type: 'PE', action: 'SELL', strikeOffset: -1 },
          { type: 'CE', action: 'SELL', strikeOffset: 1 },
          { type: 'CE', action: 'BUY', strikeOffset: 2 },
        ],
        description: 'Sell OTM strangle + Buy further OTM options for protection.',
        maxLoss: 'Width of Spread - Premium',
        maxProfit: 'Net Premium Received',
        breakeven: 'Inner Strikes ± Net Premium',
      },
      BULL_CALL_SPREAD: {
        name: 'Bull Call Spread',
        legs: [
          { type: 'CE', action: 'BUY', strikeOffset: 0 },
          { type: 'CE', action: 'SELL', strikeOffset: 1 },
        ],
        description: 'Buy lower strike Call, Sell higher strike Call.',
        maxLoss: 'Net Premium Paid',
        maxProfit: 'Strike Difference - Net Premium',
        breakeven: 'Lower Strike + Net Premium',
      },
      BEAR_PUT_SPREAD: {
        name: 'Bear Put Spread',
        legs: [
          { type: 'PE', action: 'BUY', strikeOffset: 0 },
          { type: 'PE', action: 'SELL', strikeOffset: -1 },
        ],
        description: 'Buy higher strike Put, Sell lower strike Put.',
        maxLoss: 'Net Premium Paid',
        maxProfit: 'Strike Difference - Net Premium',
        breakeven: 'Higher Strike - Net Premium',
      },
      IRON_BUTTERFLY: {
        name: 'Iron Butterfly',
        legs: [
          { type: 'PE', action: 'BUY', strikeOffset: -1 },
          { type: 'PE', action: 'SELL', strikeOffset: 0 },
          { type: 'CE', action: 'SELL', strikeOffset: 0 },
          { type: 'CE', action: 'BUY', strikeOffset: 1 },
        ],
        description: 'Short Straddle + Long Strangle for protection.',
        maxLoss: 'Width of Wing - Net Premium',
        maxProfit: 'Net Premium Received',
        breakeven: 'ATM Strike ± Net Premium',
      },
    };
  }

  getAvailableStrategies() {
    return Object.entries(this.strategies).map(([key, value]) => ({
      id: key,
      name: value.name,
      description: value.description,
      legCount: value.legs.length,
      maxLoss: value.maxLoss,
      maxProfit: value.maxProfit,
    }));
  }

  buildStrategy(strategyId, optionChain, spotPrice, lots = 1) {
    const strategy = this.strategies[strategyId];
    if (!strategy) {
      return { success: false, error: 'Invalid strategy' };
    }

    const atmStrike = this.findATMStrike(optionChain, spotPrice);
    const stepSize = this.getStepSize(optionChain);
    const lotSize = optionChain.lotSize || 25;

    const legs = strategy.legs.map((leg, index) => {
      const strike = atmStrike + (leg.strikeOffset * stepSize);
      const option = this.findOption(optionChain, strike, leg.type);
      
      if (!option) {
        return null;
      }

      const premium = option.ltp * lotSize * lots;
      const netPremium = leg.action === 'BUY' ? -premium : premium;

      return {
        legNumber: index + 1,
        strike,
        type: leg.type,
        action: leg.action,
        symbol: option.symbol,
        token: option.token,
        ltp: option.ltp,
        delta: option.delta,
        theta: option.theta,
        gamma: option.gamma,
        vega: option.vega,
        iv: option.iv,
        quantity: lotSize * lots,
        premium: Math.abs(premium),
        netPremium,
      };
    });

    if (legs.includes(null)) {
      return { success: false, error: 'Could not find all required strikes' };
    }

    const totalPremium = legs.reduce((sum, leg) => sum + leg.netPremium, 0);
    const totalDelta = legs.reduce((sum, leg) => {
      const multiplier = leg.action === 'BUY' ? 1 : -1;
      return sum + (leg.delta * multiplier * leg.quantity);
    }, 0);
    const totalTheta = legs.reduce((sum, leg) => {
      const multiplier = leg.action === 'BUY' ? 1 : -1;
      return sum + (leg.theta * multiplier * leg.quantity);
    }, 0);
    const totalGamma = legs.reduce((sum, leg) => {
      const multiplier = leg.action === 'BUY' ? 1 : -1;
      return sum + (leg.gamma * multiplier * leg.quantity);
    }, 0);
    const totalVega = legs.reduce((sum, leg) => {
      const multiplier = leg.action === 'BUY' ? 1 : -1;
      return sum + (leg.vega * multiplier * leg.quantity);
    }, 0);

    const payoff = this.calculatePayoff(legs, spotPrice, stepSize);
    const breakevens = this.calculateBreakevens(payoff, stepPrice);

    return {
      success: true,
      data: {
        strategyId,
        strategyName: strategy.name,
        description: strategy.description,
        spotPrice,
        atmStrike,
        lots,
        lotSize,
        legs,
        summary: {
          totalPremium,
          netCredit: totalPremium > 0,
          maxProfit: this.calculateMaxProfit(payoff),
          maxLoss: this.calculateMaxLoss(payoff),
          breakevens,
          riskRewardRatio: Math.abs(this.calculateMaxProfit(payoff) / this.calculateMaxLoss(payoff)).toFixed(2),
        },
        greeks: {
          delta: parseFloat(totalDelta.toFixed(2)),
          theta: parseFloat(totalTheta.toFixed(2)),
          gamma: parseFloat(totalGamma.toFixed(4)),
          vega: parseFloat(totalVega.toFixed(2)),
        },
        payoff,
      },
    };
  }

  findATMStrike(optionChain, spotPrice) {
    const strikes = optionChain.chain.map(row => row.strike);
    return strikes.reduce((prev, curr) => 
      Math.abs(curr - spotPrice) < Math.abs(prev - spotPrice) ? curr : prev
    );
  }

  getStepSize(optionChain) {
    const strikes = optionChain.chain.map(row => row.strike).sort((a, b) => a - b);
    return strikes[1] - strikes[0];
  }

  findOption(optionChain, strike, type) {
    const row = optionChain.chain.find(r => r.strike === strike);
    if (!row) return null;
    return type === 'CE' ? row.call : row.put;
  }

  calculatePayoff(legs, spotPrice, stepSize) {
    const payoff = [];
    const minStrike = Math.min(...legs.map(l => l.strike)) - (stepSize * 5);
    const maxStrike = Math.max(...legs.map(l => l.strike)) + (stepSize * 5);

    for (let price = minStrike; price <= maxStrike; price += stepSize / 2) {
      let totalPL = 0;

      legs.forEach(leg => {
        let intrinsic = 0;
        if (leg.type === 'CE') {
          intrinsic = Math.max(0, price - leg.strike);
        } else {
          intrinsic = Math.max(0, leg.strike - price);
        }

        const legPL = leg.action === 'BUY'
          ? (intrinsic - leg.ltp) * leg.quantity
          : (leg.ltp - intrinsic) * leg.quantity;

        totalPL += legPL;
      });

      payoff.push({
        price: parseFloat(price.toFixed(2)),
        pnl: parseFloat(totalPL.toFixed(2)),
      });
    }

    return payoff;
  }

  calculateBreakevens(payoff) {
    const breakevens = [];
    for (let i = 1; i < payoff.length; i++) {
      if ((payoff[i - 1].pnl < 0 && payoff[i].pnl >= 0) ||
          (payoff[i - 1].pnl >= 0 && payoff[i].pnl < 0)) {
        const price = (payoff[i - 1].price + payoff[i].price) / 2;
        breakevens.push(parseFloat(price.toFixed(2)));
      }
    }
    return breakevens;
  }

  calculateMaxProfit(payoff) {
    return Math.max(...payoff.map(p => p.pnl));
  }

  calculateMaxLoss(payoff) {
    return Math.min(...payoff.map(p => p.pnl));
  }

  analyzeStrategy(strategyData) {
    const { legs, summary, greeks } = strategyData;
    
    const analysis = {
      outlook: this.determineOutlook(greeks.delta),
      volatilityView: this.determineVolView(greeks.vega),
      timeDecay: greeks.theta > 0 ? 'Favorable (Earning Theta)' : 'Unfavorable (Paying Theta)',
      riskLevel: this.determineRiskLevel(summary.maxLoss, summary.maxProfit),
      recommendation: [],
    };

    if (Math.abs(greeks.delta) > 50) {
      analysis.recommendation.push('High directional exposure - consider hedging');
    }
    if (greeks.theta < -100) {
      analysis.recommendation.push('High theta decay - time is against you');
    }
    if (Math.abs(summary.maxLoss) > Math.abs(summary.maxProfit) * 3) {
      analysis.recommendation.push('Risk-reward unfavorable - consider adjustments');
    }

    return analysis;
  }

  determineOutlook(delta) {
    if (delta > 20) return 'Bullish';
    if (delta < -20) return 'Bearish';
    return 'Neutral';
  }

  determineVolView(vega) {
    if (vega > 50) return 'Long Volatility (Expecting IV increase)';
    if (vega < -50) return 'Short Volatility (Expecting IV decrease)';
    return 'Neutral on Volatility';
  }

  determineRiskLevel(maxLoss, maxProfit) {
    const ratio = Math.abs(maxLoss / maxProfit);
    if (ratio > 3) return 'High Risk';
    if (ratio > 1.5) return 'Medium Risk';
    return 'Low Risk';
  }
}

export const strategyBuilder = new StrategyBuilder();
export default strategyBuilder;
