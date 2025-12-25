import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Download,
  Calendar,
} from 'lucide-react';

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(30);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/analytics/portfolio?days=${days}`);
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    try {
      const response = await api.get(`/analytics/export?startDate=${startDate}&endDate=${endDate}&format=csv`);
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trades_${startDate}_${endDate}.csv`;
      a.click();
    } catch (error) {
      console.error('Export failed');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-primary-500" />
          <div>
            <h1 className="text-2xl font-bold text-white">Risk Analytics</h1>
            <p className="text-dark-400">Performance metrics & risk analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="input w-32"
          >
            <option value={7}>7 Days</option>
            <option value={30}>30 Days</option>
            <option value={90}>90 Days</option>
            <option value={365}>1 Year</option>
          </select>

          <button onClick={handleExport} className="btn btn-outline">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Risk Rating */}
      {analytics?.riskRating && (
        <div className={`card border-${analytics.riskRating.color}-500/30 bg-${analytics.riskRating.color}-500/10`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Risk Rating</p>
              <p className="text-2xl font-bold text-white mt-1">{analytics.riskRating.rating}</p>
            </div>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-${analytics.riskRating.color}-500/20`}>
              <span className="text-2xl font-bold">{analytics.riskRating.score}</span>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-dark-400 text-sm">Total Trades</p>
          <p className="text-2xl font-bold text-white mt-1">{analytics?.summary?.totalTrades || 0}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Win Rate</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">{analytics?.summary?.winRate || 0}%</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Total P&L</p>
          <p className={`text-2xl font-bold mt-1 ${(analytics?.summary?.totalPnL || 0) >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
            {formatCurrency(analytics?.summary?.totalPnL || 0)}
          </p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Profit Factor</p>
          <p className="text-2xl font-bold text-white mt-1">{analytics?.summary?.profitFactor || 0}</p>
        </div>
      </div>

      {/* Risk Metrics */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Risk Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-dark-700 rounded-lg">
            <p className="text-dark-400 text-sm">Sharpe Ratio</p>
            <p className={`text-xl font-bold mt-1 ${(analytics?.riskMetrics?.sharpeRatio || 0) > 1 ? 'text-success-400' : 'text-warning-400'}`}>
              {analytics?.riskMetrics?.sharpeRatio || 0}
            </p>
            <p className="text-dark-500 text-xs mt-1">Risk-adjusted return</p>
          </div>
          <div className="p-4 bg-dark-700 rounded-lg">
            <p className="text-dark-400 text-sm">Sortino Ratio</p>
            <p className="text-xl font-bold text-white mt-1">{analytics?.riskMetrics?.sortinoRatio || 0}</p>
            <p className="text-dark-500 text-xs mt-1">Downside risk</p>
          </div>
          <div className="p-4 bg-dark-700 rounded-lg">
            <p className="text-dark-400 text-sm">Max Drawdown</p>
            <p className="text-xl font-bold text-danger-400 mt-1">{analytics?.riskMetrics?.maxDrawdownPercent || 0}%</p>
            <p className="text-dark-500 text-xs mt-1">{formatCurrency(analytics?.riskMetrics?.maxDrawdown || 0)}</p>
          </div>
          <div className="p-4 bg-dark-700 rounded-lg">
            <p className="text-dark-400 text-sm">VaR (95%)</p>
            <p className="text-xl font-bold text-warning-400 mt-1">{formatCurrency(analytics?.riskMetrics?.valueAtRisk95 || 0)}</p>
            <p className="text-dark-500 text-xs mt-1">Daily loss limit</p>
          </div>
        </div>
      </div>

      {/* Win/Loss Stats */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Win/Loss Analysis</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Winning Trades</span>
              <span className="text-success-400 font-bold">{analytics?.summary?.winningTrades || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Losing Trades</span>
              <span className="text-danger-400 font-bold">{analytics?.summary?.losingTrades || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Avg Win</span>
              <span className="text-success-400 font-bold">{formatCurrency(analytics?.summary?.avgWin || 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Avg Loss</span>
              <span className="text-danger-400 font-bold">{formatCurrency(analytics?.summary?.avgLoss || 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Expectancy</span>
              <span className={`font-bold ${(analytics?.summary?.expectancy || 0) >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                {formatCurrency(analytics?.summary?.expectancy || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Streaks</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Current Streak</span>
              <span className={`font-bold ${(analytics?.streaks?.current || 0) >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                {analytics?.streaks?.current || 0} {(analytics?.streaks?.current || 0) >= 0 ? 'Wins' : 'Losses'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Max Win Streak</span>
              <span className="text-success-400 font-bold">{analytics?.streaks?.maxWin || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dark-400">Max Loss Streak</span>
              <span className="text-danger-400 font-bold">{analytics?.streaks?.maxLoss || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Symbol Performance */}
      {analytics?.symbolStats?.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Performance by Symbol</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-right">Trades</th>
                  <th className="table-header text-right">Win Rate</th>
                  <th className="table-header text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                {analytics.symbolStats.map((stat, index) => (
                  <tr key={index} className="border-b border-dark-700">
                    <td className="table-cell font-medium text-white">{stat.symbol}</td>
                    <td className="table-cell text-right">{stat.count}</td>
                    <td className="table-cell text-right">{stat.winRate}%</td>
                    <td className="table-cell text-right">
                      <span className={stat.pnl >= 0 ? 'text-success-400' : 'text-danger-400'}>
                        {formatCurrency(stat.pnl)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daily P&L */}
      {analytics?.dailyPnL?.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Daily P&L</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {analytics.dailyPnL.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <div className="flex items-center gap-3">
                  {day.pnl >= 0 ? (
                    <TrendingUp className="w-5 h-5 text-success-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-danger-400" />
                  )}
                  <span className="text-white">{day.date}</span>
                </div>
                <div className="text-right">
                  <span className={`font-mono font-medium ${day.pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                    {formatCurrency(day.pnl)}
                  </span>
                  <span className="text-dark-500 text-sm ml-2">({day.trades} trades)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
