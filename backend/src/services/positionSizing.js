import { logger } from '../utils/logger.js';

class PositionSizingService {
  calculatePositionSize(params) {
    const {
      accountBalance,
      riskPercentage,
      entryPrice,
      stopLossPrice,
      lotSize = 1,
    } = params;

    const riskAmount = accountBalance * (riskPercentage / 100);
    const riskPerUnit = Math.abs(entryPrice - stopLossPrice);
    
    if (riskPerUnit === 0) {
      return { success: false, error: 'Stop loss cannot be same as entry' };
    }

    const rawQuantity = riskAmount / riskPerUnit;
    const lots = Math.floor(rawQuantity / lotSize);
    const quantity = lots * lotSize;
    const actualRisk = riskPerUnit * quantity;
    const actualRiskPercent = (actualRisk / accountBalance) * 100;

    return {
      success: true,
      data: {
        recommendedLots: lots,
        recommendedQuantity: quantity,
        riskPerUnit: parseFloat(riskPerUnit.toFixed(2)),
        maxRiskAmount: parseFloat(riskAmount.toFixed(2)),
        actualRiskAmount: parseFloat(actualRisk.toFixed(2)),
        actualRiskPercent: parseFloat(actualRiskPercent.toFixed(2)),
        reward1R: parseFloat((entryPrice + riskPerUnit).toFixed(2)),
        reward2R: parseFloat((entryPrice + riskPerUnit * 2).toFixed(2)),
        reward3R: parseFloat((entryPrice + riskPerUnit * 3).toFixed(2)),
      },
    };
  }

  calculateKellyCriterion(winRate, avgWin, avgLoss) {
    const winProb = winRate / 100;
    const lossProb = 1 - winProb;
    const winLossRatio = avgWin / avgLoss;

    const kelly = winProb - (lossProb / winLossRatio);
    const halfKelly = kelly / 2;
    const quarterKelly = kelly / 4;

    return {
      fullKelly: parseFloat((kelly * 100).toFixed(2)),
      halfKelly: parseFloat((halfKelly * 100).toFixed(2)),
      quarterKelly: parseFloat((quarterKelly * 100).toFixed(2)),
      recommendation: kelly > 0.25 ? 'Use Half Kelly' : kelly > 0 ? 'Use Quarter Kelly' : 'Do not trade',
    };
  }

  calculateRiskReward(entryPrice, stopLoss, target, quantity) {
    const risk = Math.abs(entryPrice - stopLoss) * quantity;
    const reward = Math.abs(target - entryPrice) * quantity;
    const ratio = reward / risk;

    return {
      risk: parseFloat(risk.toFixed(2)),
      reward: parseFloat(reward.toFixed(2)),
      ratio: parseFloat(ratio.toFixed(2)),
      isAcceptable: ratio >= 2,
      recommendation: ratio >= 3 ? 'Excellent' : ratio >= 2 ? 'Good' : ratio >= 1 ? 'Fair' : 'Poor',
    };
  }

  calculateCompounding(startingBalance, monthlyReturn, months) {
    const results = [];
    let balance = startingBalance;

    for (let i = 1; i <= months; i++) {
      balance = balance * (1 + monthlyReturn / 100);
      results.push({
        month: i,
        balance: parseFloat(balance.toFixed(2)),
        gain: parseFloat((balance - startingBalance).toFixed(2)),
        gainPercent: parseFloat(((balance - startingBalance) / startingBalance * 100).toFixed(2)),
      });
    }

    return {
      projections: results,
      finalBalance: parseFloat(balance.toFixed(2)),
      totalGain: parseFloat((balance - startingBalance).toFixed(2)),
      totalGainPercent: parseFloat(((balance - startingBalance) / startingBalance * 100).toFixed(2)),
    };
  }

  getOptimalRiskSettings(accountBalance, riskTolerance = 'moderate') {
    const settings = {
      conservative: { riskPerTrade: 0.5, maxDailyRisk: 2, maxOpenPositions: 2 },
      moderate: { riskPerTrade: 1, maxDailyRisk: 3, maxOpenPositions: 3 },
      aggressive: { riskPerTrade: 2, maxDailyRisk: 5, maxOpenPositions: 5 },
    };

    const selected = settings[riskTolerance] || settings.moderate;

    return {
      ...selected,
      maxRiskPerTrade: parseFloat((accountBalance * selected.riskPerTrade / 100).toFixed(2)),
      maxDailyLoss: parseFloat((accountBalance * selected.maxDailyRisk / 100).toFixed(2)),
      suggestedSL: '1%',
      suggestedTarget: '3%',
    };
  }
}

export const positionSizing = new PositionSizingService();
export default positionSizing;
