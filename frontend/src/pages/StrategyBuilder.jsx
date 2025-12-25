import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Layers,
  TrendingUp,
  TrendingDown,
  Calculator,
  Info,
  ChevronDown,
  Play,
} from 'lucide-react';

const strategies = [
  { id: 'LONG_STRADDLE', name: 'Long Straddle', risk: 'Limited', reward: 'Unlimited' },
  { id: 'SHORT_STRADDLE', name: 'Short Straddle', risk: 'Unlimited', reward: 'Limited' },
  { id: 'LONG_STRANGLE', name: 'Long Strangle', risk: 'Limited', reward: 'Unlimited' },
  { id: 'SHORT_STRANGLE', name: 'Short Strangle', risk: 'Unlimited', reward: 'Limited' },
  { id: 'IRON_CONDOR', name: 'Iron Condor', risk: 'Limited', reward: 'Limited' },
  { id: 'BULL_CALL_SPREAD', name: 'Bull Call Spread', risk: 'Limited', reward: 'Limited' },
  { id: 'BEAR_PUT_SPREAD', name: 'Bear Put Spread', risk: 'Limited', reward: 'Limited' },
  { id: 'IRON_BUTTERFLY', name: 'Iron Butterfly', risk: 'Limited', reward: 'Limited' },
];

export default function StrategyBuilder() {
  const { symbol = 'NIFTY' } = useParams();
  const [selectedStrategy, setSelectedStrategy] = useState('');
  const [lots, setLots] = useState(1);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleBuild = async () => {
    if (!selectedStrategy) {
      toast.error('Please select a strategy');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/strategy/build', {
        strategyId: selectedStrategy,
        symbol: symbol.toUpperCase(),
        lots,
      });
      setResult(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to build strategy');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Layers className="w-8 h-8 text-primary-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Strategy Builder</h1>
          <p className="text-dark-400">Build multi-leg option strategies</p>
        </div>
      </div>

      {/* Strategy Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Select Strategy</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {strategies.map((strategy) => (
            <button
              key={strategy.id}
              onClick={() => setSelectedStrategy(strategy.id)}
              className={`p-4 rounded-lg border text-left transition-all ${
                selectedStrategy === strategy.id
                  ? 'border-primary-500 bg-primary-500/10'
                  : 'border-dark-600 hover:border-dark-500'
              }`}
            >
              <p className="font-medium text-white">{strategy.name}</p>
              <div className="flex gap-2 mt-2">
                <span className={`text-xs ${strategy.risk === 'Limited' ? 'text-success-400' : 'text-danger-400'}`}>
                  Risk: {strategy.risk}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div>
            <label className="label">Symbol</label>
            <select className="input w-40">
              <option value="NIFTY">NIFTY</option>
              <option value="BANKNIFTY">BANKNIFTY</option>
              <option value="FINNIFTY">FINNIFTY</option>
            </select>
          </div>
          
          <div>
            <label className="label">Lots</label>
            <input
              type="number"
              value={lots}
              onChange={(e) => setLots(Math.max(1, parseInt(e.target.value) || 1))}
              className="input w-24"
              min="1"
            />
          </div>

          <div className="pt-6">
            <button
              onClick={handleBuild}
              disabled={isLoading || !selectedStrategy}
              className="btn btn-primary"
            >
              <Play className="w-4 h-4" />
              {isLoading ? 'Building...' : 'Build Strategy'}
            </button>
          </div>
        </div>
      </div>

      {/* Strategy Result */}
      {result && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <p className="text-dark-400 text-sm">Max Profit</p>
              <p className="text-2xl font-bold text-success-400 mt-1">
                {result.summary.maxProfit === Infinity ? 'Unlimited' : formatCurrency(result.summary.maxProfit)}
              </p>
            </div>
            <div className="card text-center">
              <p className="text-dark-400 text-sm">Max Loss</p>
              <p className="text-2xl font-bold text-danger-400 mt-1">
                {result.summary.maxLoss === -Infinity ? 'Unlimited' : formatCurrency(Math.abs(result.summary.maxLoss))}
              </p>
            </div>
            <div className="card text-center">
              <p className="text-dark-400 text-sm">Net Premium</p>
              <p className={`text-2xl font-bold mt-1 ${result.summary.netCredit ? 'text-success-400' : 'text-danger-400'}`}>
                {result.summary.netCredit ? '+' : ''}{formatCurrency(result.summary.totalPremium)}
              </p>
            </div>
            <div className="card text-center">
              <p className="text-dark-400 text-sm">Margin Required</p>
              <p className="text-2xl font-bold text-white mt-1">
                {formatCurrency(result.margin?.totalMargin || 0)}
              </p>
            </div>
          </div>

          {/* Greeks */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Position Greeks</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 bg-dark-700 rounded-lg text-center">
                <p className="text-dark-400 text-sm">Delta</p>
                <p className={`text-xl font-bold mt-1 ${result.greeks.delta > 0 ? 'text-success-400' : result.greeks.delta < 0 ? 'text-danger-400' : 'text-white'}`}>
                  {result.greeks.delta}
                </p>
              </div>
              <div className="p-4 bg-dark-700 rounded-lg text-center">
                <p className="text-dark-400 text-sm">Theta</p>
                <p className={`text-xl font-bold mt-1 ${result.greeks.theta > 0 ? 'text-success-400' : 'text-danger-400'}`}>
                  {result.greeks.theta}
                </p>
              </div>
              <div className="p-4 bg-dark-700 rounded-lg text-center">
                <p className="text-dark-400 text-sm">Gamma</p>
                <p className="text-xl font-bold text-white mt-1">{result.greeks.gamma}</p>
              </div>
              <div className="p-4 bg-dark-700 rounded-lg text-center">
                <p className="text-dark-400 text-sm">Vega</p>
                <p className="text-xl font-bold text-white mt-1">{result.greeks.vega}</p>
              </div>
            </div>
          </div>

          {/* Legs Table */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Strategy Legs</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-dark-700">
                  <tr>
                    <th className="table-header text-left">Leg</th>
                    <th className="table-header text-left">Action</th>
                    <th className="table-header text-center">Strike</th>
                    <th className="table-header text-center">Type</th>
                    <th className="table-header text-right">LTP</th>
                    <th className="table-header text-right">Qty</th>
                    <th className="table-header text-right">Premium</th>
                    <th className="table-header text-right">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {result.legs.map((leg) => (
                    <tr key={leg.legNumber} className="border-b border-dark-700">
                      <td className="table-cell font-medium">#{leg.legNumber}</td>
                      <td className="table-cell">
                        <span className={`badge ${leg.action === 'BUY' ? 'badge-success' : 'badge-danger'}`}>
                          {leg.action}
                        </span>
                      </td>
                      <td className="table-cell text-center font-mono">{leg.strike}</td>
                      <td className="table-cell text-center">
                        <span className={`badge ${leg.type === 'CE' ? 'badge-primary' : 'badge-warning'}`}>
                          {leg.type}
                        </span>
                      </td>
                      <td className="table-cell text-right font-mono">₹{leg.ltp}</td>
                      <td className="table-cell text-right">{leg.quantity}</td>
                      <td className="table-cell text-right font-mono">
                        <span className={leg.netPremium > 0 ? 'text-success-400' : 'text-danger-400'}>
                          {formatCurrency(Math.abs(leg.netPremium))}
                        </span>
                      </td>
                      <td className="table-cell text-right font-mono">{leg.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analysis */}
          {result.analysis && (
            <div className="card bg-primary-500/10 border-primary-500/30">
              <h3 className="text-lg font-semibold text-white mb-3">
                <Info className="w-5 h-5 inline mr-2 text-primary-400" />
                Strategy Analysis
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-dark-400 text-sm">Market Outlook</p>
                  <p className="text-white font-medium">{result.analysis.outlook}</p>
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Volatility View</p>
                  <p className="text-white font-medium">{result.analysis.volatilityView}</p>
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Time Decay</p>
                  <p className="text-white font-medium">{result.analysis.timeDecay}</p>
                </div>
              </div>
              {result.analysis.recommendation?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-primary-500/20">
                  <p className="text-dark-400 text-sm mb-2">Recommendations:</p>
                  <ul className="space-y-1">
                    {result.analysis.recommendation.map((rec, i) => (
                      <li key={i} className="text-warning-400 text-sm">• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Breakevens */}
          {result.summary.breakevens?.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-3">Breakeven Points</h3>
              <div className="flex gap-4">
                {result.summary.breakevens.map((be, i) => (
                  <div key={i} className="p-4 bg-dark-700 rounded-lg">
                    <p className="text-dark-400 text-sm">Breakeven {i + 1}</p>
                    <p className="text-xl font-bold text-white mt-1">{be}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
