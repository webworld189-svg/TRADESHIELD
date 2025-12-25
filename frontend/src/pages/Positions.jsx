import { useEffect, useState } from 'react';
import { useTradingStore } from '../store/tradingStore';
import { TrendingUp, TrendingDown, X, RefreshCw, History } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Positions() {
  const { positions, paperPositions, tradeHistory, fetchPositions, fetchTradeHistory, exitPosition, isLoading } = useTradingStore();
  const isLiveSession = sessionStorage.getItem('tradingMode') === 'live';
  const [activeTab, setActiveTab] = useState(isLiveSession ? 'live' : 'live');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchPositions(false);
    fetchPositions(true);
    fetchTradeHistory(false);
    fetchTradeHistory(true);
  }, []);

  const handleExit = async (positionId) => {
    if (!confirm('Exit this position at market price?')) return;
    const result = await exitPosition(positionId);
    if (result.success) {
      toast.success(`Position closed. P&L: ₹${result.data.pnl}`);
    } else {
      toast.error(result.error || 'Exit failed');
    }
  };

  const currentPositions = activeTab === 'live' ? positions : paperPositions;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Positions</h1>
          <p className="text-dark-400 mt-1">Manage your active trades</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Show Live/Paper toggle only if NOT in live session */}
          {!isLiveSession ? (
            <div className="flex bg-dark-800 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('live')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'live'
                    ? 'bg-success-600 text-white'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Live ({positions.length})
              </button>
              <button
                onClick={() => setActiveTab('paper')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'paper'
                    ? 'bg-warning-500 text-dark-900'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Paper ({paperPositions.length})
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-4 py-2 rounded-lg text-sm font-bold bg-danger-500/20 text-danger-400 border border-danger-500/50">
                🔴 LIVE POSITIONS ({positions.length})
              </span>
            </div>
          )}

          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`btn ${showHistory ? 'btn-primary' : 'btn-outline'}`}
          >
            <History className="w-4 h-4" />
            History
          </button>

          <button
            onClick={() => {
              fetchPositions(activeTab === 'paper');
            }}
            className="btn btn-outline"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Active Positions */}
      {!showHistory && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-right">Entry</th>
                  <th className="table-header text-right">LTP</th>
                  <th className="table-header text-right">Qty</th>
                  <th className="table-header text-right">SL</th>
                  <th className="table-header text-right">Target</th>
                  <th className="table-header text-right">P&L</th>
                  <th className="table-header text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentPositions.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="table-cell text-center text-dark-400 py-12">
                      No active positions
                    </td>
                  </tr>
                ) : (
                  currentPositions.map((position) => {
                    const pnl = position.pnl || 0;
                    const pnlPercent = position.entryPrice
                      ? ((pnl / (position.entryPrice * position.quantity)) * 100).toFixed(2)
                      : 0;

                    return (
                      <tr key={position.id} className="border-b border-dark-700 hover:bg-dark-750">
                        <td className="table-cell">
                          <div className="flex items-center gap-2">
                            {position.transactionType === 'BUY' ? (
                              <TrendingUp className="w-4 h-4 text-success-400" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-danger-400" />
                            )}
                            <div>
                              <p className="font-medium text-white">{position.symbol}</p>
                              <p className="text-xs text-dark-500">{position.exchange}</p>
                            </div>
                          </div>
                        </td>
                        <td className="table-cell text-right font-mono">
                          ₹{position.entryPrice?.toFixed(2)}
                        </td>
                        <td className="table-cell text-right font-mono text-primary-400">
                          ₹{position.currentPrice || position.entryPrice?.toFixed(2)}
                        </td>
                        <td className="table-cell text-right">{position.quantity}</td>
                        <td className="table-cell text-right">
                          <span className="text-danger-400 font-mono">
                            ₹{position.stopLoss?.toFixed(2)}
                          </span>
                        </td>
                        <td className="table-cell text-right">
                          <span className="text-success-400 font-mono">
                            ₹{position.target?.toFixed(2)}
                          </span>
                        </td>
                        <td className="table-cell text-right">
                          <span className={`font-mono font-medium ${pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                            {formatCurrency(pnl)}
                          </span>
                          <span className={`block text-xs ${pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                            ({pnlPercent}%)
                          </span>
                        </td>
                        <td className="table-cell text-center">
                          <button
                            onClick={() => handleExit(position.id)}
                            className="p-2 bg-danger-600 hover:bg-danger-500 rounded-lg transition-colors"
                            title="Exit Position"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trade History */}
      {showHistory && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-right">Entry</th>
                  <th className="table-header text-right">Exit</th>
                  <th className="table-header text-right">Qty</th>
                  <th className="table-header text-center">Exit Reason</th>
                  <th className="table-header text-right">P&L</th>
                  <th className="table-header text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {tradeHistory.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-cell text-center text-dark-400 py-12">
                      No trade history
                    </td>
                  </tr>
                ) : (
                  tradeHistory.map((trade) => (
                    <tr key={trade.id} className="border-b border-dark-700 hover:bg-dark-750">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          {trade.transactionType === 'BUY' ? (
                            <TrendingUp className="w-4 h-4 text-success-400" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-danger-400" />
                          )}
                          <span className="font-medium text-white">{trade.symbol}</span>
                        </div>
                      </td>
                      <td className="table-cell text-right font-mono">₹{trade.entryPrice?.toFixed(2)}</td>
                      <td className="table-cell text-right font-mono">₹{trade.exitPrice?.toFixed(2)}</td>
                      <td className="table-cell text-right">{trade.quantity}</td>
                      <td className="table-cell text-center">
                        <span className={`badge ${
                          trade.exitReason === 'TARGET' ? 'badge-success' :
                          trade.exitReason === 'STOP_LOSS' ? 'badge-danger' : 'badge-warning'
                        }`}>
                          {trade.exitReason}
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        <span className={`font-mono font-medium ${trade.pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                          {formatCurrency(trade.pnl)}
                        </span>
                      </td>
                      <td className="table-cell text-right text-dark-400 text-sm">
                        {new Date(trade.closedAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
