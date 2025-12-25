import { useState } from 'react';
import api from '../services/api';
import {
  Calculator as CalcIcon,
  Target,
  Percent,
  TrendingUp,
  DollarSign,
  BarChart2,
} from 'lucide-react';

const tabs = [
  { id: 'position', name: 'Position Size', icon: Target },
  { id: 'brokerage', name: 'Brokerage', icon: DollarSign },
  { id: 'riskReward', name: 'Risk/Reward', icon: TrendingUp },
  { id: 'compounding', name: 'Compounding', icon: BarChart2 },
];

export default function Calculator() {
  const [activeTab, setActiveTab] = useState('position');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [positionForm, setPositionForm] = useState({
    accountBalance: 100000,
    riskPercentage: 1,
    entryPrice: 100,
    stopLossPrice: 99,
    lotSize: 25,
  });

  const [brokerageForm, setBrokerageForm] = useState({
    buyPrice: 100,
    sellPrice: 103,
    quantity: 25,
    segment: 'fno',
  });

  const [rrForm, setRRForm] = useState({
    entryPrice: 100,
    stopLoss: 99,
    target: 103,
    quantity: 25,
  });

  const [compoundForm, setCompoundForm] = useState({
    startingBalance: 100000,
    monthlyReturn: 5,
    months: 12,
  });

  const calculatePosition = async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/calculator/position-size', positionForm);
      setResult({ type: 'position', data: response.data.data });
    } catch (error) {
      console.error('Calculation failed');
    }
    setIsLoading(false);
  };

  const calculateBrokerage = async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/calculator/brokerage', brokerageForm);
      setResult({ type: 'brokerage', data: response.data.data });
    } catch (error) {
      console.error('Calculation failed');
    }
    setIsLoading(false);
  };

  const calculateRR = async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/calculator/risk-reward', rrForm);
      setResult({ type: 'riskReward', data: response.data.data });
    } catch (error) {
      console.error('Calculation failed');
    }
    setIsLoading(false);
  };

  const calculateCompound = async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/calculator/compounding', compoundForm);
      setResult({ type: 'compounding', data: response.data.data });
    } catch (error) {
      console.error('Calculation failed');
    }
    setIsLoading(false);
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
        <CalcIcon className="w-8 h-8 text-primary-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Trading Calculators</h1>
          <p className="text-dark-400">Position sizing, brokerage & risk tools</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setResult(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-primary-600 text-white'
                : 'bg-dark-700 text-dark-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="card">
          {activeTab === 'position' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Position Size Calculator</h3>
              <p className="text-dark-400 text-sm">Calculate optimal position size based on risk</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Account Balance</label>
                  <input
                    type="number"
                    value={positionForm.accountBalance}
                    onChange={(e) => setPositionForm({ ...positionForm, accountBalance: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Risk %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={positionForm.riskPercentage}
                    onChange={(e) => setPositionForm({ ...positionForm, riskPercentage: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Entry Price</label>
                  <input
                    type="number"
                    value={positionForm.entryPrice}
                    onChange={(e) => setPositionForm({ ...positionForm, entryPrice: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Stop Loss Price</label>
                  <input
                    type="number"
                    value={positionForm.stopLossPrice}
                    onChange={(e) => setPositionForm({ ...positionForm, stopLossPrice: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Lot Size</label>
                  <input
                    type="number"
                    value={positionForm.lotSize}
                    onChange={(e) => setPositionForm({ ...positionForm, lotSize: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
              </div>
              
              <button onClick={calculatePosition} disabled={isLoading} className="btn btn-primary w-full">
                Calculate Position Size
              </button>
            </div>
          )}

          {activeTab === 'brokerage' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Brokerage Calculator</h3>
              <p className="text-dark-400 text-sm">Calculate trading costs and breakeven</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Buy Price</label>
                  <input
                    type="number"
                    value={brokerageForm.buyPrice}
                    onChange={(e) => setBrokerageForm({ ...brokerageForm, buyPrice: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Sell Price</label>
                  <input
                    type="number"
                    value={brokerageForm.sellPrice}
                    onChange={(e) => setBrokerageForm({ ...brokerageForm, sellPrice: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Quantity</label>
                  <input
                    type="number"
                    value={brokerageForm.quantity}
                    onChange={(e) => setBrokerageForm({ ...brokerageForm, quantity: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Segment</label>
                  <select
                    value={brokerageForm.segment}
                    onChange={(e) => setBrokerageForm({ ...brokerageForm, segment: e.target.value })}
                    className="input"
                  >
                    <option value="fno">F&O</option>
                    <option value="equity">Equity</option>
                  </select>
                </div>
              </div>
              
              <button onClick={calculateBrokerage} disabled={isLoading} className="btn btn-primary w-full">
                Calculate Brokerage
              </button>
            </div>
          )}

          {activeTab === 'riskReward' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Risk/Reward Calculator</h3>
              <p className="text-dark-400 text-sm">Evaluate trade quality</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Entry Price</label>
                  <input
                    type="number"
                    value={rrForm.entryPrice}
                    onChange={(e) => setRRForm({ ...rrForm, entryPrice: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Stop Loss</label>
                  <input
                    type="number"
                    value={rrForm.stopLoss}
                    onChange={(e) => setRRForm({ ...rrForm, stopLoss: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Target</label>
                  <input
                    type="number"
                    value={rrForm.target}
                    onChange={(e) => setRRForm({ ...rrForm, target: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Quantity</label>
                  <input
                    type="number"
                    value={rrForm.quantity}
                    onChange={(e) => setRRForm({ ...rrForm, quantity: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
              </div>
              
              <button onClick={calculateRR} disabled={isLoading} className="btn btn-primary w-full">
                Calculate R:R
              </button>
            </div>
          )}

          {activeTab === 'compounding' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Compounding Calculator</h3>
              <p className="text-dark-400 text-sm">Project future growth</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Starting Balance</label>
                  <input
                    type="number"
                    value={compoundForm.startingBalance}
                    onChange={(e) => setCompoundForm({ ...compoundForm, startingBalance: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Monthly Return %</label>
                  <input
                    type="number"
                    step="0.5"
                    value={compoundForm.monthlyReturn}
                    onChange={(e) => setCompoundForm({ ...compoundForm, monthlyReturn: parseFloat(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Months</label>
                  <input
                    type="number"
                    value={compoundForm.months}
                    onChange={(e) => setCompoundForm({ ...compoundForm, months: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
              </div>
              
              <button onClick={calculateCompound} disabled={isLoading} className="btn btn-primary w-full">
                Calculate Growth
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
          
          {!result && (
            <div className="text-center py-12 text-dark-500">
              Enter values and calculate to see results
            </div>
          )}

          {result?.type === 'position' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-primary-500/20 rounded-lg text-center">
                  <p className="text-dark-400 text-sm">Recommended Lots</p>
                  <p className="text-3xl font-bold text-primary-400">{result.data.recommendedLots}</p>
                </div>
                <div className="p-4 bg-dark-700 rounded-lg text-center">
                  <p className="text-dark-400 text-sm">Quantity</p>
                  <p className="text-3xl font-bold text-white">{result.data.recommendedQuantity}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">Risk per Unit</span>
                  <span className="text-white">₹{result.data.riskPerUnit}</span>
                </div>
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">Max Risk Amount</span>
                  <span className="text-danger-400">{formatCurrency(result.data.maxRiskAmount)}</span>
                </div>
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">Actual Risk</span>
                  <span className="text-white">{formatCurrency(result.data.actualRiskAmount)} ({result.data.actualRiskPercent}%)</span>
                </div>
                <div className="flex justify-between p-2 bg-success-500/20 rounded">
                  <span className="text-dark-400">Target 1R</span>
                  <span className="text-success-400">₹{result.data.reward1R}</span>
                </div>
                <div className="flex justify-between p-2 bg-success-500/20 rounded">
                  <span className="text-dark-400">Target 2R</span>
                  <span className="text-success-400">₹{result.data.reward2R}</span>
                </div>
              </div>
            </div>
          )}

          {result?.type === 'brokerage' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-danger-500/20 rounded-lg text-center">
                  <p className="text-dark-400 text-sm">Total Charges</p>
                  <p className="text-2xl font-bold text-danger-400">{formatCurrency(result.data.totalCharges)}</p>
                </div>
                <div className={`p-4 rounded-lg text-center ${result.data.netPnL >= 0 ? 'bg-success-500/20' : 'bg-danger-500/20'}`}>
                  <p className="text-dark-400 text-sm">Net P&L</p>
                  <p className={`text-2xl font-bold ${result.data.netPnL >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                    {formatCurrency(result.data.netPnL)}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">Brokerage</span>
                  <span className="text-white">₹{result.data.breakdown.brokerage}</span>
                </div>
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">STT</span>
                  <span className="text-white">₹{result.data.breakdown.stt}</span>
                </div>
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">Exchange Charges</span>
                  <span className="text-white">₹{result.data.breakdown.transactionCharges}</span>
                </div>
                <div className="flex justify-between p-2 bg-dark-700 rounded">
                  <span className="text-dark-400">GST</span>
                  <span className="text-white">₹{result.data.breakdown.gst}</span>
                </div>
                <div className="flex justify-between p-2 bg-primary-500/20 rounded">
                  <span className="text-dark-400">Breakeven</span>
                  <span className="text-primary-400">₹{result.data.breakeven}</span>
                </div>
              </div>
            </div>
          )}

          {result?.type === 'riskReward' && (
            <div className="space-y-4">
              <div className={`p-6 rounded-lg text-center ${
                result.data.isAcceptable ? 'bg-success-500/20' : 'bg-danger-500/20'
              }`}>
                <p className="text-dark-400 text-sm">Risk:Reward Ratio</p>
                <p className={`text-4xl font-bold ${result.data.isAcceptable ? 'text-success-400' : 'text-danger-400'}`}>
                  1:{result.data.ratio}
                </p>
                <p className={`text-sm mt-2 ${result.data.isAcceptable ? 'text-success-400' : 'text-danger-400'}`}>
                  {result.data.recommendation}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-danger-500/20 rounded-lg text-center">
                  <p className="text-dark-400 text-sm">Risk</p>
                  <p className="text-xl font-bold text-danger-400">{formatCurrency(result.data.risk)}</p>
                </div>
                <div className="p-4 bg-success-500/20 rounded-lg text-center">
                  <p className="text-dark-400 text-sm">Reward</p>
                  <p className="text-xl font-bold text-success-400">{formatCurrency(result.data.reward)}</p>
                </div>
              </div>
            </div>
          )}

          {result?.type === 'compounding' && (
            <div className="space-y-4">
              <div className="p-6 bg-success-500/20 rounded-lg text-center">
                <p className="text-dark-400 text-sm">Final Balance</p>
                <p className="text-3xl font-bold text-success-400">{formatCurrency(result.data.finalBalance)}</p>
                <p className="text-success-400 text-sm mt-1">+{result.data.totalGainPercent}%</p>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {result.data.projections.map((p) => (
                  <div key={p.month} className="flex justify-between p-2 bg-dark-700 rounded text-sm">
                    <span className="text-dark-400">Month {p.month}</span>
                    <span className="text-success-400">{formatCurrency(p.balance)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
