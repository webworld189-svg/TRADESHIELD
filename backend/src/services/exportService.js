import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class ExportService {
  async generateTradeReport(userId, startDate, endDate, format = 'json') {
    const { data: trades, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'CLOSED')
      .gte('closed_at', startDate)
      .lte('closed_at', endDate)
      .order('closed_at', { ascending: true });

    if (error) {
      return { success: false, error: error.message };
    }

    const report = this.formatTradeReport(trades, startDate, endDate);

    if (format === 'csv') {
      return { success: true, data: this.toCSV(report.trades), format: 'csv' };
    }

    return { success: true, data: report, format: 'json' };
  }

  formatTradeReport(trades, startDate, endDate) {
    const totalPnL = trades.reduce((sum, t) => sum + (t.pnl || 0), 0);
    const winningTrades = trades.filter(t => t.pnl > 0);
    const losingTrades = trades.filter(t => t.pnl < 0);

    const taxableGains = {
      shortTermGains: totalPnL,
      applicableTax: totalPnL > 0 ? totalPnL * 0.15 : 0,
      stt: trades.reduce((sum, t) => sum + (t.entry_price * t.quantity * 0.0005), 0),
      exchangeCharges: trades.reduce((sum, t) => sum + (t.entry_price * t.quantity * 0.0003), 0),
      gst: trades.reduce((sum, t) => sum + (t.entry_price * t.quantity * 0.0003 * 0.18), 0),
    };

    const formattedTrades = trades.map(t => ({
      tradeId: t.id,
      symbol: t.symbol,
      exchange: t.exchange,
      type: t.transaction_type,
      entryDate: t.created_at,
      exitDate: t.closed_at,
      entryPrice: t.entry_price,
      exitPrice: t.exit_price,
      quantity: t.quantity,
      pnl: t.pnl,
      exitReason: t.exit_reason,
      holdingPeriod: this.calculateHoldingPeriod(t.created_at, t.closed_at),
    }));

    return {
      reportPeriod: { startDate, endDate },
      generatedAt: new Date().toISOString(),
      summary: {
        totalTrades: trades.length,
        winningTrades: winningTrades.length,
        losingTrades: losingTrades.length,
        winRate: trades.length > 0 ? ((winningTrades.length / trades.length) * 100).toFixed(2) : 0,
        grossPnL: totalPnL,
        netPnL: totalPnL - taxableGains.stt - taxableGains.exchangeCharges - taxableGains.gst,
      },
      taxSummary: taxableGains,
      trades: formattedTrades,
    };
  }

  calculateHoldingPeriod(entry, exit) {
    const entryDate = new Date(entry);
    const exitDate = new Date(exit);
    const diffMs = exitDate - entryDate;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) return `${diffMins} mins`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hrs`;
    return `${Math.floor(diffMins / 1440)} days`;
  }

  toCSV(trades) {
    if (!trades || trades.length === 0) return '';

    const headers = [
      'Trade ID', 'Symbol', 'Exchange', 'Type', 'Entry Date', 'Exit Date',
      'Entry Price', 'Exit Price', 'Quantity', 'P&L', 'Exit Reason', 'Holding Period'
    ];

    const rows = trades.map(t => [
      t.tradeId,
      t.symbol,
      t.exchange,
      t.type,
      t.entryDate,
      t.exitDate,
      t.entryPrice,
      t.exitPrice,
      t.quantity,
      t.pnl,
      t.exitReason,
      t.holdingPeriod,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  async generateTaxReport(userId, financialYear) {
    const startDate = `${financialYear}-04-01`;
    const endDate = `${parseInt(financialYear) + 1}-03-31`;

    const report = await this.generateTradeReport(userId, startDate, endDate);
    if (!report.success) return report;

    const taxReport = {
      financialYear: `${financialYear}-${parseInt(financialYear) + 1}`,
      ...report.data,
      itrSection: 'Income from Business/Profession (Speculative)',
      notes: [
        'F&O trading is treated as speculative business income',
        'Short-term capital gains tax @ 15% applicable',
        'Losses can be carried forward for 8 years',
        'Consult a CA for accurate tax filing',
      ],
    };

    return { success: true, data: taxReport };
  }

  async generateMonthlyStatement(userId, year, month) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    return this.generateTradeReport(userId, startDate, endDate);
  }

  async generatePerformanceReport(userId, days = 30) {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const { data: trades, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'CLOSED')
      .gte('closed_at', startDate)
      .order('closed_at', { ascending: true });

    if (error) {
      return { success: false, error: error.message };
    }

    const dailyPnL = this.groupTradesByDay(trades);
    const weeklyPnL = this.groupTradesByWeek(trades);
    const byStrategy = this.groupByExitReason(trades);
    const bySymbol = this.groupBySymbol(trades);

    return {
      success: true,
      data: {
        period: { startDate, endDate, days },
        dailyPnL,
        weeklyPnL,
        byStrategy,
        bySymbol,
        equityCurve: this.calculateEquityCurve(trades),
      },
    };
  }

  groupTradesByDay(trades) {
    const byDay = {};
    trades.forEach(t => {
      const date = t.closed_at.split('T')[0];
      if (!byDay[date]) byDay[date] = { date, pnl: 0, trades: 0 };
      byDay[date].pnl += t.pnl || 0;
      byDay[date].trades++;
    });
    return Object.values(byDay);
  }

  groupTradesByWeek(trades) {
    const byWeek = {};
    trades.forEach(t => {
      const date = new Date(t.closed_at);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!byWeek[weekKey]) byWeek[weekKey] = { weekStart: weekKey, pnl: 0, trades: 0 };
      byWeek[weekKey].pnl += t.pnl || 0;
      byWeek[weekKey].trades++;
    });
    return Object.values(byWeek);
  }

  groupByExitReason(trades) {
    const byReason = {};
    trades.forEach(t => {
      const reason = t.exit_reason || 'UNKNOWN';
      if (!byReason[reason]) byReason[reason] = { reason, count: 0, pnl: 0 };
      byReason[reason].count++;
      byReason[reason].pnl += t.pnl || 0;
    });
    return Object.values(byReason);
  }

  groupBySymbol(trades) {
    const bySymbol = {};
    trades.forEach(t => {
      const symbol = t.symbol.replace(/\d+[A-Z]+\d+[CP]E?/, '');
      if (!bySymbol[symbol]) bySymbol[symbol] = { symbol, count: 0, pnl: 0 };
      bySymbol[symbol].count++;
      bySymbol[symbol].pnl += t.pnl || 0;
    });
    return Object.values(bySymbol).sort((a, b) => b.pnl - a.pnl);
  }

  calculateEquityCurve(trades) {
    let cumulative = 0;
    return trades.map(t => {
      cumulative += t.pnl || 0;
      return {
        date: t.closed_at,
        pnl: t.pnl,
        cumulative,
      };
    });
  }
}

export const exportService = new ExportService();
export default exportService;
