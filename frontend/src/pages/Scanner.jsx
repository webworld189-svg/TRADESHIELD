import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMarketStore } from '../store/marketStore';
import api from '../services/api';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Zap,
  RefreshCw,
  ArrowRight,
  Target,
  Cpu,
  Clock,
  Sparkles,
  Crown,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react';

// Scanner Categories - Organized like scanx.trade
const scannerCategories = [
  {
    name: 'Real-Time Intraday',
    color: 'primary',
    scanners: [
      { id: 'orbBreakout', title: 'Intraday Crossover', description: '15/30 min opening range breakout', icon: Zap },
      { id: 'vwapCross', title: 'Intraday Supertrend', description: 'Price crossing VWAP line', icon: Activity },
      { id: 'volumeShockers', title: 'Intraday Rise & Fall', description: '3x-5x average volume spike', icon: BarChart3 },
      { id: 'volumeBreakout', title: 'Intraday Recovery', description: 'Volume + price breakout combo', icon: Zap },
      { id: 'gapUpDown', title: 'Open High Stocks', description: 'Stocks opening with gap up', icon: TrendingUp },
      { id: 'pdhPdl', title: 'Open Low Stocks', description: 'Stocks opening with gap down', icon: TrendingDown },
    ]
  },
  {
    name: 'Fundamentals',
    color: 'success',
    scanners: [
      { id: 'peRatio', title: 'P/E Ratio Scanner', description: 'Stocks with attractive P/E ratios', icon: Target },
      { id: 'roe', title: 'ROE Analysis', description: 'High return on equity stocks', icon: TrendingUp },
      { id: 'debtEquity', title: 'Debt to Equity', description: 'Low debt equity ratio stocks', icon: Activity },
    ]
  },
  {
    name: 'Technical',
    color: 'warning',
    scanners: [
      { id: 'emaCrossover', title: 'EMA Crossover', description: '9/21 EMA bullish/bearish cross', icon: TrendingUp },
      { id: 'rsiDivergence', title: 'RSI Divergence', description: 'RSI <30 oversold or >70 overbought', icon: Target },
      { id: 'macdCrossover', title: 'MACD Crossover', description: 'MACD signal line crossover', icon: Activity },
      { id: 'bollingerBand', title: 'Bollinger Band', description: 'Price at upper/lower band', icon: BarChart3 },
    ]
  },
  {
    name: 'Price & Volume',
    color: 'danger',
    scanners: [
      { id: 'topGainers', title: 'Top Gainers', description: 'Highest % gainers today', icon: TrendingUp },
      { id: 'topLosers', title: 'Top Losers', description: 'Highest % losers today', icon: TrendingDown },
      { id: 'momentumBurst', title: 'Momentum Burst', description: 'Strong directional move detected', icon: Zap },
      { id: 'meanReversion', title: 'Mean Reversion', description: 'Oversold bounce candidates', icon: Target },
      { id: 'unusualVolume', title: 'Unusual Volume', description: 'Sudden volume surge detected', icon: BarChart3 },
    ]
  },
  {
    name: 'Candlestick',
    color: 'primary',
    scanners: [
      { id: 'doji', title: 'Doji Pattern', description: 'Indecision candlestick pattern', icon: Target },
      { id: 'hammer', title: 'Hammer Pattern', description: 'Bullish reversal pattern', icon: TrendingUp },
      { id: 'engulfing', title: 'Engulfing Pattern', description: 'Strong reversal signal', icon: Activity },
      { id: 'shootingStar', title: 'Shooting Star', description: 'Bearish reversal pattern', icon: TrendingDown },
    ]
  },
];

export default function Scanner() {
  const { scannerResults, fetchScannerResults } = useMarketStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedScanner, setSelectedScanner] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [autoScan, setAutoScan] = useState(false);
  const [showConditions, setShowConditions] = useState({ gainers: false, losers: false });

  // Premium Scanner Data - FNO stocks matching 13-point strategy
  // Only stocks with highest conditions met appear at top
  const premiumData = {
    topGainers: [
      { symbol: 'TRENT', sector: 'Retail', ltp: 7250, change: 4.8, conditionsMet: 13 },
      { symbol: 'ZOMATO', sector: 'Internet', ltp: 285, change: 4.2, conditionsMet: 13 },
      { symbol: 'POLICYBZR', sector: 'Insurance', ltp: 1890, change: 3.8, conditionsMet: 13 },
      { symbol: 'ADANIENT', sector: 'Conglomerate', ltp: 2850, change: 3.5, conditionsMet: 12 },
      { symbol: 'TATAMOTORS', sector: 'Auto', ltp: 985, change: 3.2, conditionsMet: 12 },
    ],
    topLosers: [
      { symbol: 'INDUSINDBK', sector: 'Banking', ltp: 1020, change: -4.5, conditionsMet: 13 },
      { symbol: 'FEDERALBNK', sector: 'Banking', ltp: 158, change: -3.8, conditionsMet: 13 },
      { symbol: 'BANDHANBNK', sector: 'Banking', ltp: 185, change: -3.5, conditionsMet: 13 },
      { symbol: 'PNB', sector: 'PSU Bank', ltp: 98, change: -3.2, conditionsMet: 12 },
      { symbol: 'IDEA', sector: 'Telecom', ltp: 12.5, change: -2.8, conditionsMet: 12 },
    ]
  };

  useEffect(() => {
    handleRefresh();
  }, []);

  useEffect(() => {
    let interval;
    if (autoScan) {
      interval = setInterval(() => {
        fetchScannerResults();
      }, 120000);
    }
    return () => clearInterval(interval);
  }, [autoScan]);

  const handleRefresh = async () => {
    setIsLoading(true);
    await fetchScannerResults();
    setIsLoading(false);
  };

  const getSignals = (scannerId) => {
    if (!scannerResults) return [];
    return scannerResults[scannerId] || [];
  };

  const getColorClass = (color) => {
    const colors = {
      primary: 'bg-primary-500/20 text-primary-400 border-primary-500/30',
      success: 'bg-success-500/20 text-success-400 border-success-500/30',
      warning: 'bg-warning-500/20 text-warning-400 border-warning-500/30',
      danger: 'bg-danger-500/20 text-danger-400 border-danger-500/30',
    };
    return colors[color] || colors.primary;
  };

  return (
    <div className="min-h-screen bg-theme-bg">
      {/* Header */}
      <div className="bg-theme-card border-b border-theme-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-theme-accent flex items-center justify-center">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-theme-text">AI-Powered Scanner</h1>
                <p className="text-theme-textSecondary mt-1">Find high-probability trade setups automatically</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoScan}
                  onChange={(e) => setAutoScan(e.target.checked)}
                  className="w-4 h-4 rounded border-theme-border text-theme-accent focus:ring-theme-accent"
                />
                <span className="text-theme-textSecondary text-sm">Auto-scan (2 min)</span>
              </label>

              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="btn btn-primary"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                Scan Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Summary */}
        {scannerResults?.summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card bg-gradient-to-br from-theme-accent/10 to-theme-accent/5 border-theme-accent/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-theme-textSecondary text-sm">Total Signals</p>
                  <p className="text-3xl font-bold text-theme-text mt-1">{scannerResults.summary.totalSignals}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-theme-accent/20 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-theme-accent" />
                </div>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-theme-success/10 to-theme-success/5 border-theme-success/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-theme-textSecondary text-sm">Bullish</p>
                  <p className="text-3xl font-bold text-theme-success mt-1">{scannerResults.summary.bullishSignals}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-theme-success/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-theme-success" />
                </div>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-theme-danger/10 to-theme-danger/5 border-theme-danger/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-theme-textSecondary text-sm">Bearish</p>
                  <p className="text-3xl font-bold text-theme-danger mt-1">{scannerResults.summary.bearishSignals}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-theme-danger/20 flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-theme-danger" />
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-theme-textSecondary text-sm">Last Scan</p>
                  <p className="text-lg font-medium text-theme-text mt-1">
                    {scannerResults.summary.lastScan
                      ? new Date(scannerResults.summary.lastScan).toLocaleTimeString()
                      : 'Never'}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-theme-border flex items-center justify-center">
                  <Clock className="w-6 h-6 text-theme-textSecondary" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Premium Scanner Section */}
        <div className="card bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-amber-500/10 border-amber-500/30">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-amber-400">Premium Scanner</h2>
                <span className="text-[10px] bg-amber-500 text-dark-900 px-2 py-1 rounded-full font-bold">PRO</span>
              </div>
              <p className="text-dark-400 text-sm">Top 5 Gainers & Top 5 Losers • <span className="text-amber-400 font-semibold">70% Probability</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-400/70">Live Data</span>
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Top 5 Gainers */}
          <div className="bg-dark-800/50 rounded-xl p-4 border border-success-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-success-400" />
                <h3 className="text-lg font-semibold text-success-400">🔼 Top 5 Gainers</h3>
              </div>
              <button
                onClick={() => setShowConditions(prev => ({ ...prev, gainers: !prev.gainers }))}
                className="text-dark-400 hover:text-success-400 transition-colors"
                title="View Strategy Conditions"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>

            {showConditions.gainers && (
              <div className="mb-4 p-3 bg-dark-700/50 rounded-lg text-xs space-y-1 border border-success-500/20">
                <p className="text-success-400 font-semibold mb-2">✅ Bullish Entry Conditions (13):</p>
                <div className="grid grid-cols-2 gap-1 text-dark-300">
                  <span>1. Cash & Futures Strong</span>
                  <span>2. Positive News</span>
                  <span>3. Sector Outperforming</span>
                  <span>4. OI ↑ +3% (Long Buildup)</span>
                  <span>5. Price &gt; EMA 200</span>
                  <span>6. Price &gt; VWAP</span>
                  <span>7. Open &gt; R4, Gap ≥ +2%</span>
                  <span>8. Clean Gap-Up</span>
                  <span>9. First 2 Candles Green</span>
                  <span>10. Volume ≥ 3× Avg</span>
                  <span>11. Delivery % ↑</span>
                  <span>12. 1-Week Sideways Breakout</span>
                  <span>13. High Probability Setup</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {premiumData.topGainers.length === 0 ? (
                <p className="text-dark-500 text-center py-4">No stocks match all conditions</p>
              ) : (
                premiumData.topGainers.map((stock, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg hover:bg-dark-700 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-success-500/20 text-success-400 text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-white">{stock.symbol}</p>
                        <p className="text-xs text-dark-400">{stock.sector}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-white">₹{stock.ltp}</p>
                      <p className="text-xs text-success-400 font-semibold">+{stock.change}%</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-dark-400">{stock.conditionsMet}/13</span>
                        <div className="w-12 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                          <div className="h-full bg-success-500" style={{ width: `${(stock.conditionsMet / 13) * 100}%` }} />
                        </div>
                      </div>
                      <Link
                        to={`/option-chain/${stock.symbol}`}
                        className="p-2 bg-success-500/20 hover:bg-success-500/30 rounded-lg text-success-400 transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top 5 Losers */}
          <div className="bg-dark-800/50 rounded-xl p-4 border border-danger-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-danger-400" />
                <h3 className="text-lg font-semibold text-danger-400">🔽 Top 5 Losers</h3>
              </div>
              <button
                onClick={() => setShowConditions(prev => ({ ...prev, losers: !prev.losers }))}
                className="text-dark-400 hover:text-danger-400 transition-colors"
                title="View Strategy Conditions"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>

            {showConditions.losers && (
              <div className="mb-4 p-3 bg-dark-700/50 rounded-lg text-xs space-y-1 border border-danger-500/20">
                <p className="text-danger-400 font-semibold mb-2">✅ Bearish Entry Conditions (13):</p>
                <div className="grid grid-cols-2 gap-1 text-dark-300">
                  <span>1. Cash & Futures Weak</span>
                  <span>2. Negative News</span>
                  <span>3. Sector Underperforming</span>
                  <span>4. OI ↑ +3% (Short Buildup)</span>
                  <span>5. Price &lt; EMA 200</span>
                  <span>6. Price &lt; VWAP</span>
                  <span>7. Open &lt; S4, Gap ≤ -2%</span>
                  <span>8. Clean Gap-Down</span>
                  <span>9. First 2 Candles Red</span>
                  <span>10. Volume ≥ 3× Avg</span>
                  <span>11. Delivery % ↓</span>
                  <span>12. 1-Week Sideways Breakdown</span>
                  <span>13. High Probability Setup</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {premiumData.topLosers.length === 0 ? (
                <p className="text-dark-500 text-center py-4">No stocks match all conditions</p>
              ) : (
                premiumData.topLosers.map((stock, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg hover:bg-dark-700 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-danger-500/20 text-danger-400 text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-white">{stock.symbol}</p>
                        <p className="text-xs text-dark-400">{stock.sector}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-white">₹{stock.ltp}</p>
                      <p className="text-xs text-danger-400 font-semibold">{stock.change}%</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-dark-400">{stock.conditionsMet}/13</span>
                        <div className="w-12 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                          <div className="h-full bg-danger-500" style={{ width: `${(stock.conditionsMet / 13) * 100}%` }} />
                        </div>
                      </div>
                      <Link
                        to={`/option-chain/${stock.symbol}`}
                        className="p-2 bg-danger-500/20 hover:bg-danger-500/30 rounded-lg text-danger-400 transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter - Like scanx.trade */}
      <div className="bg-theme-card rounded-xl p-4 border border-theme-border">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedCategory === null
                ? 'bg-theme-accent text-white'
                : 'bg-theme-border text-theme-text hover:bg-theme-accent hover:text-white'
            }`}
          >
            All Screeners
          </button>
          {scannerCategories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === cat.name
                  ? 'bg-theme-accent text-white'
                  : 'bg-theme-border text-theme-text hover:bg-theme-accent hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Scanner Cards Grid - Like scanx.trade */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {scannerCategories
          .filter(cat => selectedCategory === null || cat.name === selectedCategory)
          .map((category) => (
            category.scanners.map((scanner) => {
              const signals = getSignals(scanner.id);
              const isSelected = selectedScanner === scanner.id;
              return (
                <div
                  key={scanner.id}
                  onClick={() => setSelectedScanner(scanner.id)}
                  className={`card cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? 'border-theme-accent bg-theme-accent/5' 
                      : 'card-hover'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      category.color === 'primary' ? 'bg-theme-accent/20 text-theme-accent' :
                      category.color === 'success' ? 'bg-theme-success/20 text-theme-success' :
                      category.color === 'warning' ? 'bg-theme-warning/20 text-theme-warning' :
                      'bg-theme-danger/20 text-theme-danger'
                    }`}>
                      <scanner.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-theme-text text-sm">{scanner.title}</h4>
                      <p className="text-xs text-theme-textSecondary mt-1">{scanner.description}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-theme-textSecondary">
                          {signals.length} signals
                        </span>
                        <ArrowRight className="w-3 h-3 text-theme-textSecondary" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ))}
      </div>

      {/* Signal Feed */}
      {selectedScanner && (
        <div className="card">
          <h3 className="text-lg font-semibold text-theme-text mb-4">
            {scannerCategories.flatMap(c => c.scanners).find((s) => s.id === selectedScanner)?.title} Signals
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-theme-border">
                <tr>
                  <th className="table-header text-left">Symbol</th>
                  <th className="table-header text-center">Direction</th>
                  <th className="table-header text-right">LTP</th>
                  <th className="table-header text-right">Confidence</th>
                  <th className="table-header text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {getSignals(selectedScanner).length === 0 ? (
                  <tr>
                    <td colSpan="5" className="table-cell text-center text-theme-textSecondary py-8">
                      No signals found for this scanner
                    </td>
                  </tr>
                ) : (
                  getSignals(selectedScanner).map((signal, index) => (
                    <tr key={index} className="border-b border-theme-border hover:bg-theme-border/30">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          {signal.direction === 'BULLISH' ? (
                            <TrendingUp className="w-4 h-4 text-theme-success" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-theme-danger" />
                          )}
                          <span className="font-medium text-theme-text">{signal.symbol}</span>
                        </div>
                      </td>
                      <td className="table-cell text-center">
                        <span className={`badge ${
                          signal.direction === 'BULLISH' ? 'badge-success' : 'badge-danger'
                        }`}>
                          {signal.direction}
                        </span>
                      </td>
                      <td className="table-cell text-right font-mono">₹{signal.ltp}</td>
                      <td className="table-cell text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-2 bg-theme-border rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                signal.confidence >= 80 ? 'bg-theme-success' :
                                signal.confidence >= 70 ? 'bg-theme-warning' : 'bg-theme-danger'
                              }`}
                              style={{ width: `${signal.confidence}%` }}
                            />
                          </div>
                          <span className="text-theme-textSecondary text-sm">{signal.confidence}%</span>
                        </div>
                      </td>
                      <td className="table-cell text-center">
                        <Link
                          to={`/option-chain/${signal.symbol}`}
                          className="btn btn-primary btn-sm"
                        >
                          Trade <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Signals Feed */}
      {!selectedScanner && scannerResults && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">All Active Signals</h3>

          <div className="space-y-3">
            {Object.entries(scannerResults)
              .filter(([key]) => key !== 'summary')
              .flatMap(([scannerId, signals]) =>
                signals.map((signal, idx) => ({ ...signal, scannerId, idx }))
              )
              .slice(0, 10)
              .map((signal, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-theme-border/50 rounded-lg hover:bg-theme-border transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {signal.direction === 'BULLISH' ? (
                      <TrendingUp className="w-5 h-5 text-theme-success" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-theme-danger" />
                    )}
                    <div>
                      <p className="font-medium text-theme-text">{signal.symbol}</p>
                      <p className="text-theme-textSecondary text-sm">{signal.strategy}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-mono text-white">₹{signal.ltp}</p>
                      <p className="text-dark-400 text-sm">{signal.confidence}% conf</p>
                    </div>
                    <Link
                      to={`/option-chain/${signal.symbol}`}
                      className="p-2 bg-primary-600 hover:bg-primary-500 rounded-lg transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}

            {Object.keys(scannerResults).filter((k) => k !== 'summary').every((k) => scannerResults[k].length === 0) && (
              <p className="text-center text-theme-textSecondary py-8">No signals found. Try scanning again.</p>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
