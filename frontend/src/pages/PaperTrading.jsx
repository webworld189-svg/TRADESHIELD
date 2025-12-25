import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTradingStore } from '../store/tradingStore';
import api from '../services/api';
import FnoSearch from '../components/FnoSearch';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  TestTube2,
  ArrowRight,
  BarChart3,
  Target,
  AlertTriangle,
  Search,
} from 'lucide-react';

export default function PaperTrading() {
  const { user } = useAuthStore();
  const { paperPositions, fetchPositions, fetchTradeHistory, tradeHistory } = useTradingStore();
  const [paperStats, setPaperStats] = useState(null);

  useEffect(() => {
    fetchPositions(true);
    fetchTradeHistory(true);
    
    const fetchStats = async () => {
      try {
        const response = await api.get('/discipline/weekly?isPaper=true');
        setPaperStats(response.data.data);
      } catch (error) {
        console.error('Failed to fetch paper stats');
      }
    };
    fetchStats();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const totalPnL = tradeHistory
    .filter((t) => t.isPaperTrade)
    .reduce((sum, t) => sum + (t.pnl || 0), 0);

  const winRate = paperStats?.summary?.winRate?.toFixed(1) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TestTube2 className="w-6 h-6 text-warning-400" />
            <h1 className="text-2xl font-bold text-white">Paper Trading</h1>
          </div>
          <p className="text-dark-400 mt-1">Practice with virtual money, real market data</p>
        </div>

        <Link to="/option-chain/NIFTY" className="btn btn-warning">
          Start Paper Trade
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Info Banner */}
      <div className="card bg-warning-500/10 border-warning-500/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning-400 mt-0.5" />
          <div>
            <p className="text-warning-400 font-medium">Paper Trading Mode</p>
            <p className="text-dark-300 text-sm mt-1">
              All trades here use virtual money. Same 1% SL and 3% Target rules apply. 
              Perfect for testing strategies without risking real capital.
            </p>
          </div>
        </div>
      </div>

      {/* F&O Stock Search */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-warning-400" />
            Search F&O Stocks
          </h3>
          <span className="text-xs bg-warning-500/20 text-warning-400 px-2 py-1 rounded-full font-medium">
            VIRTUAL MONEY
          </span>
        </div>
        <div className="mb-4">
          <FnoSearch mode="paper" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <Link
            to="/option-chain/NIFTY"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center"
          >
            <p className="text-white font-medium">NIFTY</p>
            <p className="text-dark-500 text-xs">Index</p>
          </Link>
          <Link
            to="/option-chain/BANKNIFTY"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center"
          >
            <p className="text-white font-medium">BANKNIFTY</p>
            <p className="text-dark-500 text-xs">Index</p>
          </Link>
          <Link
            to="/option-chain/RELIANCE"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center"
          >
            <p className="text-white font-medium">RELIANCE</p>
            <p className="text-dark-500 text-xs">Stock</p>
          </Link>
          <Link
            to="/option-chain/HDFCBANK"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center"
          >
            <p className="text-white font-medium">HDFCBANK</p>
            <p className="text-dark-500 text-xs">Stock</p>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Virtual Balance</p>
              <p className="text-2xl font-bold text-white mt-1">
                {formatCurrency(user?.virtualBalance || 1000000)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-warning-500/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-warning-400" />
            </div>
          </div>
          <p className="text-dark-500 text-sm mt-2">Started with ₹10,00,000</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Total P&L</p>
              <p className={`text-2xl font-bold mt-1 ${
                totalPnL >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}>
                {formatCurrency(totalPnL)}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              totalPnL >= 0 ? 'bg-success-500/20' : 'bg-danger-500/20'
            }`}>
              {totalPnL >= 0 ? (
                <TrendingUp className="w-6 h-6 text-success-400" />
              ) : (
                <TrendingDown className="w-6 h-6 text-danger-400" />
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Win Rate</p>
              <p className="text-2xl font-bold text-white mt-1">{winRate}%</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <Target className="w-6 h-6 text-primary-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Total Trades</p>
              <p className="text-2xl font-bold text-white mt-1">
                {paperStats?.summary?.totalTrades || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Active Paper Positions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">
          Active Paper Positions ({paperPositions.length})
        </h3>

        {paperPositions.length === 0 ? (
          <div className="text-center py-8">
            <TestTube2 className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No active paper positions</p>
            <Link to="/option-chain/NIFTY" className="text-primary-400 hover:text-primary-300 text-sm mt-2 inline-block">
              Start your first paper trade →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-right">Entry</th>
                  <th className="table-header text-right">Qty</th>
                  <th className="table-header text-right">SL</th>
                  <th className="table-header text-right">Target</th>
                  <th className="table-header text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                {paperPositions.map((position) => (
                  <tr key={position.id} className="border-b border-dark-700">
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
                    <td className="table-cell text-right">{position.quantity}</td>
                    <td className="table-cell text-right text-danger-400 font-mono">
                      ₹{position.stopLoss?.toFixed(2)}
                    </td>
                    <td className="table-cell text-right text-success-400 font-mono">
                      ₹{position.target?.toFixed(2)}
                    </td>
                    <td className="table-cell text-right">
                      <span className={`font-mono ${
                        (position.pnl || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
                      }`}>
                        {formatCurrency(position.pnl || 0)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Paper Trades */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Paper Trades</h3>

        {tradeHistory.filter((t) => t.isPaperTrade).length === 0 ? (
          <p className="text-dark-400 text-center py-8">No paper trade history yet</p>
        ) : (
          <div className="space-y-2">
            {tradeHistory
              .filter((t) => t.isPaperTrade)
              .slice(0, 10)
              .map((trade) => (
                <div
                  key={trade.id}
                  className="flex items-center justify-between p-3 bg-dark-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {trade.pnl >= 0 ? (
                      <div className="w-8 h-8 rounded-full bg-success-500/20 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-success-400" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-danger-500/20 flex items-center justify-center">
                        <TrendingDown className="w-4 h-4 text-danger-400" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-white">{trade.symbol}</p>
                      <p className="text-dark-500 text-sm">
                        {new Date(trade.closedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono font-medium ${
                      trade.pnl >= 0 ? 'text-success-400' : 'text-danger-400'
                    }`}>
                      {formatCurrency(trade.pnl)}
                    </p>
                    <span className={`badge text-xs ${
                      trade.exitReason === 'TARGET' ? 'badge-success' : 'badge-danger'
                    }`}>
                      {trade.exitReason}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
