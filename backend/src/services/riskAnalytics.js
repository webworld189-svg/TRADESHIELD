import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class RiskAnalyticsService {
  async getPortfolioAnalytics(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: trades, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'CLOSED')
      .gte('closed_at', startDate.toISOString())
      .order('closed_at', { ascending: true });

    if (error) {
      logger.error('Get trades error:', error);
      return { success: false, error: error.message };
    }

    if (!trades || trades.length === 0) {
      return {
        success: true,
        data: this.getEmptyAnalytics(),
      };
    }

    const analytics = this.calculateAnalytics(trades);
    return { success: true, data: analytics };
  }

  calculateAnalytics(trades) {
    const pnls = trades.map(t => t.pnl || 0);
    const returns = this.calculateReturns(trades);
    
    const totalPnL = pnls.reduce((sum, pnl) => sum + pnl, 0);
    const avgPnL = totalPnL / trades.length;
    
    const winningTrades = trades.filter(t => t.pnl > 0);
    const losingTrades = trades.filter(t => t.pnl < 0);
    
    const winRate = (winningTrades.length / trades.length) * 100;
    const avgWin = winningTrades.length > 0
      ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length
      : 0;
    const avgLoss = losingTrades.length > 0
      ? Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length)
      : 0;

    const profitFactor = avgLoss > 0 ? (avgWin * winningTrades.length) / (avgLoss * losingTrades.length) : 0;
    const expectancy = (winRate / 100 * avgWin) - ((100 - winRate) / 100 * avgLoss);

    const maxDrawdown = this.calculateMaxDrawdown(pnls);
    const sharpeRatio = this.calculateSharpeRatio(returns);
    const sortinoRatio = this.calculateSortinoRatio(returns);
    const calmarRatio = maxDrawdown.maxDrawdownPercent > 0
      ? (totalPnL / Math.abs(maxDrawdown.maxDrawdown)) : 0;

    const streaks = this.calculateStreaks(trades);
    const dailyPnL = this.groupByDay(trades);
    const symbolStats = this.getSymbolStats(trades);

    return {
      summary: {
        totalTrades: trades.length,
        winningTrades: winningTrades.length,
        losingTrades: losingTrades.length,
        winRate: parseFloat(winRate.toFixed(2)),
        totalPnL: parseFloat(totalPnL.toFixed(2)),
        avgPnL: parseFloat(avgPnL.toFixed(2)),
        avgWin: parseFloat(avgWin.toFixed(2)),
        avgLoss: parseFloat(avgLoss.toFixed(2)),
        profitFactor: parseFloat(profitFactor.toFixed(2)),
        expectancy: parseFloat(expectancy.toFixed(2)),
      },
      riskMetrics: {
        maxDrawdown: parseFloat(maxDrawdown.maxDrawdown.toFixed(2)),
        maxDrawdownPercent: parseFloat(maxDrawdown.maxDrawdownPercent.toFixed(2)),
        sharpeRatio: parseFloat(sharpeRatio.toFixed(2)),
        sortinoRatio: parseFloat(sortinoRatio.toFixed(2)),
        calmarRatio: parseFloat(calmarRatio.toFixed(2)),
        valueAtRisk95: this.calculateVaR(pnls, 0.95),
        valueAtRisk99: this.calculateVaR(pnls, 0.99),
      },
      streaks: {
        currentStreak: streaks.current,
        maxWinStreak: streaks.maxWin,
        maxLossStreak: streaks.maxLoss,
      },
      dailyPnL,
      symbolStats,
      riskRating: this.getRiskRating(sharpeRatio, maxDrawdown.maxDrawdownPercent, winRate),
    };
  }

  calculateReturns(trades) {
    return trades.map(t => {
      const investment = t.entry_price * t.quantity;
      return investment > 0 ? (t.pnl / investment) * 100 : 0;
    });
  }

  calculateMaxDrawdown(pnls) {
    let peak = 0;
    let maxDrawdown = 0;
    let runningTotal = 0;

    pnls.forEach(pnl => {
      runningTotal += pnl;
      if (runningTotal > peak) {
        peak = runningTotal;
      }
      const drawdown = peak - runningTotal;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    });

    const maxDrawdownPercent = peak > 0 ? (maxDrawdown / peak) * 100 : 0;

    return { maxDrawdown, maxDrawdownPercent };
  }

  calculateSharpeRatio(returns, riskFreeRate = 6.5) {
    if (returns.length < 2) return 0;

    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const excessReturn = avgReturn - (riskFreeRate / 252);
    
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);

    return stdDev > 0 ? (excessReturn / stdDev) * Math.sqrt(252) : 0;
  }

  calculateSortinoRatio(returns, riskFreeRate = 6.5) {
    if (returns.length < 2) return 0;

    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const excessReturn = avgReturn - (riskFreeRate / 252);
    
    const negativeReturns = returns.filter(r => r < 0);
    if (negativeReturns.length === 0) return avgReturn > 0 ? 999 : 0;

    const downVariance = negativeReturns.reduce((sum, r) => sum + Math.pow(r, 2), 0) / negativeReturns.length;
    const downDev = Math.sqrt(downVariance);

    return downDev > 0 ? (excessReturn / downDev) * Math.sqrt(252) : 0;
  }

  calculateVaR(pnls, confidence) {
    const sorted = [...pnls].sort((a, b) => a - b);
    const index = Math.floor((1 - confidence) * sorted.length);
    return parseFloat((sorted[index] || 0).toFixed(2));
  }

  calculateStreaks(trades) {
    let current = 0;
    let maxWin = 0;
    let maxLoss = 0;
    let currentWin = 0;
    let currentLoss = 0;

    trades.forEach(trade => {
      if (trade.pnl > 0) {
        currentWin++;
        currentLoss = 0;
        maxWin = Math.max(maxWin, currentWin);
      } else if (trade.pnl < 0) {
        currentLoss++;
        currentWin = 0;
        maxLoss = Math.max(maxLoss, currentLoss);
      }
    });

    const lastTrade = trades[trades.length - 1];
    if (lastTrade?.pnl > 0) {
      current = currentWin;
    } else if (lastTrade?.pnl < 0) {
      current = -currentLoss;
    }

    return { current, maxWin, maxLoss };
  }

  groupByDay(trades) {
    const byDay = {};
    
    trades.forEach(trade => {
      const date = trade.closed_at.split('T')[0];
      if (!byDay[date]) {
        byDay[date] = { date, pnl: 0, trades: 0 };
      }
      byDay[date].pnl += trade.pnl || 0;
      byDay[date].trades++;
    });

    return Object.values(byDay).map(day => ({
      ...day,
      pnl: parseFloat(day.pnl.toFixed(2)),
    }));
  }

  getSymbolStats(trades) {
    const bySymbol = {};

    trades.forEach(trade => {
      const symbol = trade.symbol.replace(/\d+[A-Z]+\d+[CP]E?/, '');
      if (!bySymbol[symbol]) {
        bySymbol[symbol] = { symbol, trades: 0, pnl: 0, wins: 0 };
      }
      bySymbol[symbol].trades++;
      bySymbol[symbol].pnl += trade.pnl || 0;
      if (trade.pnl > 0) bySymbol[symbol].wins++;
    });

    return Object.values(bySymbol)
      .map(s => ({
        ...s,
        pnl: parseFloat(s.pnl.toFixed(2)),
        winRate: parseFloat(((s.wins / s.trades) * 100).toFixed(2)),
      }))
      .sort((a, b) => b.pnl - a.pnl);
  }

  getRiskRating(sharpe, drawdown, winRate) {
    let score = 0;
    
    if (sharpe > 2) score += 3;
    else if (sharpe > 1) score += 2;
    else if (sharpe > 0.5) score += 1;
    else if (sharpe < 0) score -= 2;

    if (drawdown < 10) score += 2;
    else if (drawdown < 20) score += 1;
    else if (drawdown > 40) score -= 2;
    else if (drawdown > 30) score -= 1;

    if (winRate > 60) score += 2;
    else if (winRate > 50) score += 1;
    else if (winRate < 40) score -= 1;

    if (score >= 5) return { rating: 'EXCELLENT', score, color: 'green' };
    if (score >= 3) return { rating: 'GOOD', score, color: 'blue' };
    if (score >= 1) return { rating: 'AVERAGE', score, color: 'yellow' };
    if (score >= -1) return { rating: 'BELOW_AVERAGE', score, color: 'orange' };
    return { rating: 'POOR', score, color: 'red' };
  }

  getEmptyAnalytics() {
    return {
      summary: {
        totalTrades: 0, winningTrades: 0, losingTrades: 0,
        winRate: 0, totalPnL: 0, avgPnL: 0, avgWin: 0, avgLoss: 0,
        profitFactor: 0, expectancy: 0,
      },
      riskMetrics: {
        maxDrawdown: 0, maxDrawdownPercent: 0,
        sharpeRatio: 0, sortinoRatio: 0, calmarRatio: 0,
        valueAtRisk95: 0, valueAtRisk99: 0,
      },
      streaks: { current: 0, maxWin: 0, maxLoss: 0 },
      dailyPnL: [],
      symbolStats: [],
      riskRating: { rating: 'NO_DATA', score: 0, color: 'gray' },
    };
  }
}

export const riskAnalytics = new RiskAnalyticsService();
export default riskAnalytics;
