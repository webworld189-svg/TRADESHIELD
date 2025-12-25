import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTradingStore } from '../store/tradingStore';
import api from '../services/api';
import {
  Shield,
  Target,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Settings,
  Activity,
  BarChart3,
  ArrowRight,
  CheckCircle,
  Percent,
  DollarSign,
} from 'lucide-react';

export default function RiskManagement() {
  const { positions, fetchPositions } = useTradingStore();
  const [riskStats, setRiskStats] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);

  useEffect(() => {
    fetchPositions(false);
    fetchRiskData();
  }, []);

  const fetchRiskData = async () => {
    try {
      const [dailyRes, weeklyRes] = await Promise.all([
        api.get('/discipline/daily'),
        api.get('/discipline/weekly'),
      ]);
      setRiskStats(dailyRes.data.data);
      setWeeklyData(weeklyRes.data.data);
    } catch (error) {
      console.error('Failed to fetch risk data');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const riskSettings = {
    stopLoss: 1,
    target: 3,
    trailingSteps: [
      { trigger: '+1%', moveTo: 'Entry (0%)' },
      { trigger: '+2%', moveTo: '+1%' },
    ],
    maxDailyLosses: 4,
  };

  const avgRiskReward = weeklyData?.summary?.winRate 
    ? (3 * (weeklyData.summary.winRate / 100)) / (1 * (1 - weeklyData.summary.winRate / 100))
    : 3;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Risk Management</h1>
            <p className="text-dark-400">Automatic 1% SL & 3% Target with intelligent trailing</p>
          </div>
        </div>
        <Link to="/positions" className="btn btn-primary">
          View Positions
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Risk Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-danger-500/20 to-danger-600/10 border-danger-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-danger-300 text-sm">Stop Loss</p>
              <p className="text-3xl font-bold text-white mt-1">1%</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-danger-500/20 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-danger-400" />
            </div>
          </div>
          <p className="text-dark-400 text-sm mt-2">Auto-applied on every trade</p>
        </div>

        <div className="card bg-gradient-to-br from-success-500/20 to-success-600/10 border-success-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-success-300 text-sm">Target</p>
              <p className="text-3xl font-bold text-white mt-1">3%</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-success-500/20 flex items-center justify-center">
              <Target className="w-6 h-6 text-success-400" />
            </div>
          </div>
          <p className="text-dark-400 text-sm mt-2">Automatic profit booking</p>
        </div>

        <div className="card bg-gradient-to-br from-primary-500/20 to-primary-600/10 border-primary-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-300 text-sm">Risk:Reward</p>
              <p className="text-3xl font-bold text-white mt-1">1:3</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-400" />
            </div>
          </div>
          <p className="text-dark-400 text-sm mt-2">Optimal risk management</p>
        </div>

        <div className="card bg-gradient-to-br from-warning-500/20 to-warning-600/10 border-warning-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-warning-300 text-sm">Win Rate Needed</p>
              <p className="text-3xl font-bold text-white mt-1">25%</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-warning-500/20 flex items-center justify-center">
              <Percent className="w-6 h-6 text-warning-400" />
            </div>
          </div>
          <p className="text-dark-400 text-sm mt-2">To be profitable</p>
        </div>
      </div>

      {/* Trailing Stop Loss System */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary-400" />
          Intelligent Trailing Stop Loss
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-dark-700 rounded-xl border border-dark-600">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-dark-600 flex items-center justify-center">
                <span className="text-primary-400 font-bold">1</span>
              </div>
              <div>
                <p className="text-white font-medium">Entry</p>
                <p className="text-dark-400 text-sm">SL at -1%</p>
              </div>
            </div>
            <div className="h-2 bg-dark-600 rounded-full">
              <div className="h-full w-1/3 bg-danger-500 rounded-full"></div>
            </div>
          </div>

          <div className="p-4 bg-dark-700 rounded-xl border border-dark-600">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-success-500/20 flex items-center justify-center">
                <span className="text-success-400 font-bold">2</span>
              </div>
              <div>
                <p className="text-white font-medium">At +1% Profit</p>
                <p className="text-dark-400 text-sm">SL moves to Entry</p>
              </div>
            </div>
            <div className="h-2 bg-dark-600 rounded-full">
              <div className="h-full w-2/3 bg-success-500 rounded-full"></div>
            </div>
          </div>

          <div className="p-4 bg-dark-700 rounded-xl border border-dark-600">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-success-500/30 flex items-center justify-center">
                <span className="text-success-400 font-bold">3</span>
              </div>
              <div>
                <p className="text-white font-medium">At +2% Profit</p>
                <p className="text-dark-400 text-sm">SL moves to +1%</p>
              </div>
            </div>
            <div className="h-2 bg-dark-600 rounded-full">
              <div className="h-full w-full bg-success-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-primary-500/10 rounded-lg border border-primary-500/30">
          <p className="text-primary-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            This system locks in profits while giving trades room to run
          </p>
        </div>
      </div>

      {/* Active Positions Risk Analysis */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-warning-400" />
          Active Positions Risk ({positions.length})
        </h3>

        {positions.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No active positions</p>
            <Link to="/option-chain/NIFTY" className="text-primary-400 hover:text-primary-300 text-sm mt-2 inline-block">
              Start trading with auto risk management →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-right">Entry</th>
                  <th className="table-header text-right">Current</th>
                  <th className="table-header text-right">Stop Loss</th>
                  <th className="table-header text-right">Target</th>
                  <th className="table-header text-center">Risk Status</th>
                  <th className="table-header text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position) => {
                  const pnlPercent = ((position.currentPrice - position.entryPrice) / position.entryPrice) * 100;
                  const riskStatus = pnlPercent >= 2 ? 'locked' : pnlPercent >= 1 ? 'trailing' : 'initial';
                  
                  return (
                    <tr key={position.id} className="border-b border-dark-700 hover:bg-dark-750">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          {position.transactionType === 'BUY' ? (
                            <TrendingUp className="w-4 h-4 text-success-400" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-danger-400" />
                          )}
                          <span className="font-medium text-white">{position.symbol}</span>
                        </div>
                      </td>
                      <td className="table-cell text-right font-mono">₹{position.entryPrice?.toFixed(2)}</td>
                      <td className="table-cell text-right font-mono">₹{position.currentPrice?.toFixed(2)}</td>
                      <td className="table-cell text-right font-mono text-danger-400">
                        ₹{position.stopLoss?.toFixed(2)}
                      </td>
                      <td className="table-cell text-right font-mono text-success-400">
                        ₹{position.target?.toFixed(2)}
                      </td>
                      <td className="table-cell text-center">
                        <span className={`badge ${
                          riskStatus === 'locked' ? 'badge-success' :
                          riskStatus === 'trailing' ? 'badge-warning' : 'badge-primary'
                        }`}>
                          {riskStatus === 'locked' ? 'Profit Locked' :
                           riskStatus === 'trailing' ? 'Trailing' : 'Initial SL'}
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        <span className={`font-mono font-medium ${
                          (position.pnl || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
                        }`}>
                          {formatCurrency(position.pnl || 0)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Weekly Risk Performance */}
      {weeklyData && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-400" />
            Weekly Risk Performance
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="p-4 bg-dark-700 rounded-xl text-center">
              <p className="text-dark-400 text-sm">Total Trades</p>
              <p className="text-2xl font-bold text-white mt-1">
                {weeklyData.summary?.totalTrades || 0}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-xl text-center">
              <p className="text-dark-400 text-sm">Targets Hit</p>
              <p className="text-2xl font-bold text-success-400 mt-1">
                {weeklyData.summary?.totalTargets || 0}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-xl text-center">
              <p className="text-dark-400 text-sm">Stop Losses</p>
              <p className="text-2xl font-bold text-danger-400 mt-1">
                {weeklyData.summary?.totalSL || 0}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-xl text-center">
              <p className="text-dark-400 text-sm">Win Rate</p>
              <p className="text-2xl font-bold text-primary-400 mt-1">
                {weeklyData.summary?.winRate?.toFixed(1) || 0}%
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-xl text-center">
              <p className="text-dark-400 text-sm">Net P&L</p>
              <p className={`text-2xl font-bold mt-1 ${
                (weeklyData.summary?.totalPnL || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}>
                {formatCurrency(weeklyData.summary?.totalPnL || 0)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Risk Rules Summary */}
      <div className="card bg-gradient-to-br from-primary-500/10 to-primary-600/5 border-primary-500/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary-400" />
          How Auto Risk Management Works
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-danger-500/20 flex items-center justify-center flex-shrink-0">
                <TrendingDown className="w-4 h-4 text-danger-400" />
              </div>
              <div>
                <p className="text-white font-medium">1% Stop Loss</p>
                <p className="text-dark-400 text-sm mt-1">
                  Every trade automatically gets a 1% stop loss from entry price. No manual intervention needed.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-success-500/20 flex items-center justify-center flex-shrink-0">
                <Target className="w-4 h-4 text-success-400" />
              </div>
              <div>
                <p className="text-white font-medium">3% Target</p>
                <p className="text-dark-400 text-sm mt-1">
                  Profits are automatically booked when price reaches 3% above entry.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                <Activity className="w-4 h-4 text-primary-400" />
              </div>
              <div>
                <p className="text-white font-medium">Smart Trailing</p>
                <p className="text-dark-400 text-sm mt-1">
                  SL moves to entry at +1%, then to +1% at +2% profit. Locks in gains automatically.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-warning-500/20 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-4 h-4 text-warning-400" />
              </div>
              <div>
                <p className="text-white font-medium">500ms Monitoring</p>
                <p className="text-dark-400 text-sm mt-1">
                  Positions are checked every 500ms for instant SL/Target execution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
