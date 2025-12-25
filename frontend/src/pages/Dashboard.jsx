import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useMarketStore } from '../store/marketStore';
import { useTradingStore } from '../store/tradingStore';
import api from '../services/api';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  AlertTriangle,
  ArrowRight,
  Wallet,
  BarChart3,
  Zap,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { predictions, sentiment, fetchPredictions, fetchSentiment, fetchNews, news } = useMarketStore();
  const { positions, fetchPositions } = useTradingStore();
  const [dailyStats, setDailyStats] = useState(null);
  const [brokerStatus, setBrokerStatus] = useState(null);

  useEffect(() => {
    fetchPredictions();
    fetchSentiment();
    fetchNews();
    fetchPositions(false);
    
    const fetchData = async () => {
      try {
        const [statsRes, brokerRes] = await Promise.all([
          api.get('/discipline/daily'),
          api.get('/broker/status'),
        ]);
        setDailyStats(statsRes.data.data);
        setBrokerStatus(brokerRes.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data');
      }
    };
    fetchData();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-dark-400 mt-1">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link to="/option-chain/NIFTY" className="btn btn-primary">
            <Zap className="w-4 h-4" />
            Trade Now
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
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-primary-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Today's P&L</p>
              <p className={`text-2xl font-bold mt-1 ${
                (dailyStats?.totalPnL || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}>
                {formatCurrency(dailyStats?.totalPnL || 0)}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              (dailyStats?.totalPnL || 0) >= 0 ? 'bg-success-500/20' : 'bg-danger-500/20'
            }`}>
              {(dailyStats?.totalPnL || 0) >= 0 ? (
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
              <p className="text-dark-400 text-sm">Active Positions</p>
              <p className="text-2xl font-bold text-white mt-1">{positions.length}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-warning-500/20 flex items-center justify-center">
              <Activity className="w-6 h-6 text-warning-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-dark-400 text-sm">Today's Trades</p>
              <p className="text-2xl font-bold text-white mt-1">{dailyStats?.totalTrades || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Broker Status & Discipline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Broker Connection */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Broker Connection</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                brokerStatus?.connected ? 'bg-success-400' : 'bg-danger-400'
              }`} />
              <span className="text-dark-200">
                {brokerStatus?.connected ? 'Angel One Connected' : 'Not Connected'}
              </span>
            </div>
            <Link to="/broker-settings" className="text-primary-400 hover:text-primary-300 text-sm">
              {brokerStatus?.connected ? 'Manage' : 'Connect'} →
            </Link>
          </div>
          {brokerStatus?.connected && (
            <p className="text-dark-500 text-sm mt-2">
              Client ID: {brokerStatus.clientId}
            </p>
          )}
        </div>

        {/* Discipline Status */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Discipline Shield</h3>
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                  i < (dailyStats?.stopLossCount || 0)
                    ? 'bg-danger-500 border-danger-400'
                    : i < (dailyStats?.targetHitCount || 0) + (dailyStats?.stopLossCount || 0)
                    ? 'bg-success-500 border-success-400'
                    : 'border-dark-600'
                }`}
              >
                {i < (dailyStats?.stopLossCount || 0) && (
                  <TrendingDown className="w-4 h-4 text-white" />
                )}
              </div>
            ))}
            <span className="ml-4 text-dark-400">
              {dailyStats?.stopLossCount || 0}/4 SL Hit
            </span>
          </div>
          {(dailyStats?.stopLossCount || 0) >= 3 && (
            <div className="flex items-center gap-2 mt-3 p-2 bg-warning-500/10 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-warning-400" />
              <span className="text-warning-400 text-sm">Warning: 1 more SL will lock trading</span>
            </div>
          )}
        </div>
      </div>

      {/* Market Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Market Predictions</h3>
            <span className="badge badge-warning">~70% accuracy</span>
          </div>
          
          {predictions ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <div>
                  <p className="text-white font-medium">NIFTY</p>
                  <p className="text-dark-400 text-sm">{predictions.nifty.currentLevel}</p>
                </div>
                <div className={`badge ${
                  predictions.nifty.predictedDirection === 'BULLISH' 
                    ? 'badge-success' 
                    : 'badge-danger'
                }`}>
                  {predictions.nifty.predictedDirection} ({predictions.nifty.probability}%)
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <div>
                  <p className="text-white font-medium">BANKNIFTY</p>
                  <p className="text-dark-400 text-sm">{predictions.bankNifty.currentLevel}</p>
                </div>
                <div className={`badge ${
                  predictions.bankNifty.predictedDirection === 'BULLISH' 
                    ? 'badge-success' 
                    : 'badge-danger'
                }`}>
                  {predictions.bankNifty.predictedDirection} ({predictions.bankNifty.probability}%)
                </div>
              </div>
            </div>
          ) : (
            <p className="text-dark-500">Loading predictions...</p>
          )}
        </div>

        {/* Market Sentiment */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Market Sentiment</h3>
          
          {sentiment ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-dark-400">Overall Sentiment</span>
                <span className={`badge ${
                  sentiment.overall === 'BULLISH' ? 'badge-success' :
                  sentiment.overall === 'BEARISH' ? 'badge-danger' : 'badge-warning'
                }`}>
                  {sentiment.overall}
                </span>
              </div>
              
              <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    sentiment.score > 0 ? 'bg-success-500' : 'bg-danger-500'
                  }`}
                  style={{ width: `${50 + parseInt(sentiment.score) / 2}%` }}
                />
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="p-2 bg-success-500/10 rounded">
                  <p className="text-success-400 font-semibold">{sentiment.bullishNews}</p>
                  <p className="text-dark-500">Bullish</p>
                </div>
                <div className="p-2 bg-dark-700 rounded">
                  <p className="text-dark-300 font-semibold">{sentiment.neutralNews}</p>
                  <p className="text-dark-500">Neutral</p>
                </div>
                <div className="p-2 bg-danger-500/10 rounded">
                  <p className="text-danger-400 font-semibold">{sentiment.bearishNews}</p>
                  <p className="text-dark-500">Bearish</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-dark-500">Loading sentiment...</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/option-chain/NIFTY"
            className="p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors group"
          >
            <p className="text-white font-medium">NIFTY Chain</p>
            <p className="text-dark-400 text-sm mt-1">View options</p>
            <ArrowRight className="w-4 h-4 text-primary-400 mt-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            to="/option-chain/BANKNIFTY"
            className="p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors group"
          >
            <p className="text-white font-medium">BANKNIFTY Chain</p>
            <p className="text-dark-400 text-sm mt-1">View options</p>
            <ArrowRight className="w-4 h-4 text-primary-400 mt-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            to="/scanner"
            className="p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors group"
          >
            <p className="text-white font-medium">Run Scanner</p>
            <p className="text-dark-400 text-sm mt-1">Find setups</p>
            <ArrowRight className="w-4 h-4 text-primary-400 mt-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            to="/paper-trading"
            className="p-4 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors group"
          >
            <p className="text-white font-medium">Paper Trade</p>
            <p className="text-dark-400 text-sm mt-1">Practice mode</p>
            <ArrowRight className="w-4 h-4 text-primary-400 mt-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* News Ticker */}
      {news.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Market News</h3>
          <div className="space-y-3">
            {news.slice(0, 5).map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-dark-700 rounded-lg">
                <span className={`badge ${
                  item.sentiment?.tag === 'BULLISH' ? 'badge-success' :
                  item.sentiment?.tag === 'BEARISH' ? 'badge-danger' : 'badge-warning'
                }`}>
                  {item.sentiment?.tag || 'NEWS'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-dark-200 text-sm truncate">{item.title}</p>
                  <p className="text-dark-500 text-xs mt-1">{item.source}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
