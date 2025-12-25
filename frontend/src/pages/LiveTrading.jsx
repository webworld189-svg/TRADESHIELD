import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTradingStore } from '../store/tradingStore';
import { useMarketStore } from '../store/marketStore';
import api from '../services/api';
import FnoSearch from '../components/FnoSearch';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
  Zap,
  Wifi,
  WifiOff,
  Lock,
  Crown,
  ArrowRight,
  RefreshCw,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  BarChart3,
  DollarSign,
  Play,
  Square,
  ExternalLink,
  Wallet,
  Clock,
  Newspaper,
  Brain,
} from 'lucide-react';

export default function LiveTrading() {
  const { user } = useAuthStore();
  const { positions, fetchPositions } = useTradingStore();
  const { predictions, sentiment, fetchPredictions, fetchSentiment, news, fetchNews } = useMarketStore();
  const [brokerStatus, setBrokerStatus] = useState({ connected: false, clientId: null });
  const [isConnecting, setIsConnecting] = useState(false);
  const [livePositions, setLivePositions] = useState([]);
  const [engineStatus, setEngineStatus] = useState('STOPPED');
  const [disciplineStatus, setDisciplineStatus] = useState({ slCount: 0, isBlocked: false });
  const [accountBalance, setAccountBalance] = useState({ available: 250000, used: 45000 });
  const [dailyStats, setDailyStats] = useState({
    realizedPnL: 12500,
    unrealizedPnL: 275,
    totalTrades: 5,
    targetsHit: 3,
    slHit: 1,
  });

  useEffect(() => {
    fetchBrokerStatus();
    fetchPredictions();
    fetchSentiment();
    fetchNews();
    fetchDisciplineStatus();
    const interval = setInterval(() => {
      fetchBrokerStatus();
      fetchDisciplineStatus();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDisciplineStatus = async () => {
    try {
      const res = await api.get('/discipline/status');
      setDisciplineStatus(res.data.data);
    } catch (error) {
      console.error('Failed to fetch discipline status');
    }
  };

  const fetchBrokerStatus = async () => {
    try {
      const res = await api.get('/broker/status');
      setBrokerStatus(res.data.data);
    } catch (error) {
      console.error('Failed to fetch broker status');
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // In production, this would redirect to Angel One OAuth
      const res = await api.post('/broker/connect', {
        apiKey: 'demo',
        clientId: 'demo',
      });
      setBrokerStatus({ connected: true, clientId: 'DEMO123' });
    } catch (error) {
      console.error('Connection failed');
    }
    setIsConnecting(false);
  };

  const toggleEngine = () => {
    setEngineStatus(engineStatus === 'RUNNING' ? 'STOPPED' : 'RUNNING');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Mock live positions for demo
  const mockLivePositions = [
    {
      id: 1,
      symbol: 'NIFTY 24300 CE',
      type: 'BUY',
      qty: 50,
      entryPrice: 185,
      ltp: 198,
      pnl: 650,
      sl: 183.15,
      target: 190.55,
      trailingActive: true,
      status: 'PROTECTED',
    },
    {
      id: 2,
      symbol: 'BANKNIFTY 52000 PE',
      type: 'BUY',
      qty: 15,
      entryPrice: 320,
      ltp: 295,
      pnl: -375,
      sl: 316.8,
      target: 329.6,
      trailingActive: false,
      status: 'AT_RISK',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Premium Header */}
      <div className="card bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-amber-500/20 border-amber-500/30">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-dark-900" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                Live Trading Terminal
                <span className="text-xs bg-amber-500 text-dark-900 px-2 py-0.5 rounded-full font-semibold">
                  PREMIUM
                </span>
              </h1>
              <p className="text-amber-200/70 text-sm">
                Professional execution with automated risk management
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={toggleEngine}
              className={`btn ${engineStatus === 'RUNNING' ? 'bg-danger-600 hover:bg-danger-700' : 'bg-success-600 hover:bg-success-700'} text-white`}
            >
              {engineStatus === 'RUNNING' ? (
                <>
                  <Square className="w-4 h-4" />
                  Stop Engine
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Start Engine
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Connection & Engine Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Broker Connection Card */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Wifi className="w-5 h-5" />
              Broker Connection
            </h3>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              brokerStatus.connected 
                ? 'bg-success-500/20 text-success-400' 
                : 'bg-danger-500/20 text-danger-400'
            }`}>
              {brokerStatus.connected ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Connected</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Disconnected</span>
                </>
              )}
            </div>
          </div>

          {brokerStatus.connected ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">Client ID</span>
                <span className="text-white font-mono">{brokerStatus.clientId}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">Broker</span>
                <span className="text-white">Angel One</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">Session</span>
                <span className="text-success-400">Active</span>
              </div>
              <button className="w-full btn btn-outline text-sm">
                <Settings className="w-4 h-4" />
                Manage Connection
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-dark-700 rounded-lg text-center">
                <WifiOff className="w-12 h-12 text-dark-500 mx-auto mb-3" />
                <p className="text-dark-300 mb-1">Connect your broker to start live trading</p>
                <p className="text-dark-500 text-sm">Supports Angel One SmartAPI</p>
              </div>
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full btn btn-primary"
              >
                {isConnecting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    Connect Angel One
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Risk Engine Status */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Risk Engine
            </h3>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              engineStatus === 'RUNNING' 
                ? 'bg-success-500/20 text-success-400' 
                : 'bg-dark-600 text-dark-400'
            }`}>
              {engineStatus === 'RUNNING' ? (
                <>
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span className="text-sm font-medium">Running</span>
                </>
              ) : (
                <>
                  <Square className="w-4 h-4" />
                  <span className="text-sm font-medium">Stopped</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-dark-700 rounded-lg text-center">
                <p className="text-danger-400 font-bold text-lg">1%</p>
                <p className="text-dark-500 text-xs">Stop Loss</p>
              </div>
              <div className="p-3 bg-dark-700 rounded-lg text-center">
                <p className="text-success-400 font-bold text-lg">3%</p>
                <p className="text-dark-500 text-xs">Target</p>
              </div>
            </div>
            
            <div className="p-3 bg-dark-700 rounded-lg">
              <p className="text-dark-400 text-sm mb-2">Trailing Stop Loss</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-dark-500">+1% profit</span>
                  <span className="text-white">→ SL moves to Cost</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-500">+2% profit</span>
                  <span className="text-white">→ SL moves to +1%</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 bg-amber-500/10 rounded-lg">
              <Lock className="w-4 h-4 text-amber-400" />
              <span className="text-amber-400 text-xs">SL/Target locked - Cannot be modified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Account & Live Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="card bg-gradient-to-br from-primary-500/20 to-primary-600/10 border-primary-500/30">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-primary-400" />
            <p className="text-dark-400 text-sm">Available</p>
          </div>
          <p className="text-2xl font-bold text-white">{formatCurrency(accountBalance.available)}</p>
        </div>
        <div className="card bg-gradient-to-br from-success-500/20 to-success-600/10 border-success-500/30">
          <p className="text-dark-400 text-sm">Realized P&L</p>
          <p className="text-2xl font-bold text-success-400 mt-1">{formatCurrency(dailyStats.realizedPnL)}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Unrealized P&L</p>
          <p className={`text-2xl font-bold mt-1 ${dailyStats.unrealizedPnL >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
            {formatCurrency(dailyStats.unrealizedPnL)}
          </p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Today's Trades</p>
          <p className="text-2xl font-bold text-white mt-1">{dailyStats.totalTrades}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Targets Hit</p>
          <p className="text-2xl font-bold text-success-400 mt-1">{dailyStats.targetsHit}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">SL Hit</p>
          <p className="text-2xl font-bold text-danger-400 mt-1">{dailyStats.slHit}</p>
        </div>
      </div>

      {/* Discipline Shield & Market Predictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Discipline Shield */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-400" />
              Discipline Shield
            </h3>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              disciplineStatus.isBlocked 
                ? 'bg-danger-500/20 text-danger-400' 
                : 'bg-success-500/20 text-success-400'
            }`}>
              {disciplineStatus.isBlocked ? 'BLOCKED' : 'ACTIVE'}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  i <= disciplineStatus.slCount
                    ? 'bg-danger-500/20 border-2 border-danger-500'
                    : 'bg-dark-700 border-2 border-dark-600'
                }`}
              >
                {i <= disciplineStatus.slCount ? (
                  <XCircle className="w-5 h-5 text-danger-400" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-dark-500" />
                )}
              </div>
            ))}
            <span className="text-dark-400 text-sm ml-2">
              {disciplineStatus.slCount}/4 SL Hit
            </span>
          </div>
          <p className="text-dark-500 text-xs">
            {disciplineStatus.isBlocked 
              ? 'Trading blocked for today. Take a break and come back tomorrow.'
              : `${4 - disciplineStatus.slCount} more SL hits before trading gets blocked today`
            }
          </p>
        </div>

        {/* Market Predictions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary-400" />
              Market Predictions
            </h3>
            <span className="text-xs text-dark-500">~70% accuracy</span>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
              <div>
                <p className="text-white font-medium">NIFTY</p>
                <p className="text-dark-500 text-xs">24,250</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-success-500/20 text-success-400">
                BULLISH (72%)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
              <div>
                <p className="text-white font-medium">BANKNIFTY</p>
                <p className="text-dark-500 text-xs">52,100</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-success-500/20 text-success-400">
                BULLISH (68%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Market Sentiment */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Market Sentiment</h3>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-success-500/20 text-success-400">
            BULLISH
          </span>
        </div>
        <div className="mb-4">
          <div className="h-3 rounded-full bg-dark-700 overflow-hidden flex">
            <div className="bg-success-500 h-full" style={{ width: '65%' }} />
            <div className="bg-dark-500 h-full" style={{ width: '15%' }} />
            <div className="bg-danger-500 h-full" style={{ width: '20%' }} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-success-400 text-2xl font-bold">8</p>
            <p className="text-dark-500 text-xs">Bullish</p>
          </div>
          <div>
            <p className="text-dark-400 text-2xl font-bold">2</p>
            <p className="text-dark-500 text-xs">Neutral</p>
          </div>
          <div>
            <p className="text-danger-400 text-2xl font-bold">3</p>
            <p className="text-dark-500 text-xs">Bearish</p>
          </div>
        </div>
      </div>

      {/* Active Positions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary-400" />
            Active Positions
            <span className="text-sm text-dark-500 font-normal">({mockLivePositions.length})</span>
          </h3>
          <Link to="/option-chain/NIFTY" className="btn btn-primary btn-sm">
            <Zap className="w-4 h-4" />
            New Trade
          </Link>
        </div>

        {mockLivePositions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-700">
                <tr>
                  <th className="text-left p-3 text-dark-400 text-sm font-medium">Symbol</th>
                  <th className="text-center p-3 text-dark-400 text-sm font-medium">Qty</th>
                  <th className="text-right p-3 text-dark-400 text-sm font-medium">Entry</th>
                  <th className="text-right p-3 text-dark-400 text-sm font-medium">LTP</th>
                  <th className="text-right p-3 text-dark-400 text-sm font-medium">P&L</th>
                  <th className="text-right p-3 text-dark-400 text-sm font-medium">SL</th>
                  <th className="text-right p-3 text-dark-400 text-sm font-medium">Target</th>
                  <th className="text-center p-3 text-dark-400 text-sm font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700">
                {mockLivePositions.map((pos) => (
                  <tr key={pos.id} className="hover:bg-dark-700/50">
                    <td className="p-3">
                      <div>
                        <p className="text-white font-medium">{pos.symbol}</p>
                        <p className="text-dark-500 text-xs">{pos.type}</p>
                      </div>
                    </td>
                    <td className="p-3 text-center text-white">{pos.qty}</td>
                    <td className="p-3 text-right text-white">₹{pos.entryPrice}</td>
                    <td className="p-3 text-right text-white font-medium">₹{pos.ltp}</td>
                    <td className={`p-3 text-right font-bold ${pos.pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                      {pos.pnl >= 0 ? '+' : ''}{formatCurrency(pos.pnl)}
                    </td>
                    <td className="p-3 text-right text-danger-400">₹{pos.sl}</td>
                    <td className="p-3 text-right text-success-400">₹{pos.target}</td>
                    <td className="p-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        pos.status === 'PROTECTED' 
                          ? 'bg-success-500/20 text-success-400' 
                          : 'bg-warning-500/20 text-warning-400'
                      }`}>
                        {pos.trailingActive && <Activity className="w-3 h-3" />}
                        {pos.status === 'PROTECTED' ? 'Protected' : 'At Risk'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No active positions</p>
            <p className="text-dark-500 text-sm">Start trading from Option Chain</p>
          </div>
        )}
      </div>

      {/* F&O Stock Search */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Search F&O Stocks</h3>
          <span className="text-xs bg-danger-500/20 text-danger-400 px-2 py-1 rounded-full font-medium">
            REAL MONEY
          </span>
        </div>
        <div className="mb-4">
          <FnoSearch mode="live" />
        </div>
        <p className="text-dark-500 text-xs">
          Search any F&O stock or index to trade options with automated risk management
        </p>
      </div>

      {/* Quick Trade Links */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Access</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            to="/option-chain/NIFTY?mode=live"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center group"
          >
            <p className="text-white font-medium">NIFTY</p>
            <p className="text-dark-500 text-xs">Index</p>
          </Link>
          <Link
            to="/option-chain/BANKNIFTY?mode=live"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center group"
          >
            <p className="text-white font-medium">BANKNIFTY</p>
            <p className="text-dark-500 text-xs">Index</p>
          </Link>
          <Link
            to="/option-chain/RELIANCE?mode=live"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center group"
          >
            <p className="text-white font-medium">RELIANCE</p>
            <p className="text-dark-500 text-xs">Stock</p>
          </Link>
          <Link
            to="/option-chain/TATAMOTORS?mode=live"
            className="p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors text-center group"
          >
            <p className="text-white font-medium">TATAMOTORS</p>
            <p className="text-dark-500 text-xs">Stock</p>
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-4 bg-dark-800 rounded-lg border border-dark-700">
        <p className="text-dark-500 text-xs text-center">
          <strong className="text-dark-400">Disclaimer:</strong> This platform is an execution tool for risk management automation. 
          We do not provide financial advice, trading signals, or profit guarantees. 
          User is responsible for their own capital. Trading involves substantial risk of loss.
        </p>
      </div>
    </div>
  );
}
