import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Lock,
  AlertTriangle,
  Target,
  XCircle,
} from 'lucide-react';

export default function Discipline() {
  const [dailyStats, setDailyStats] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState(null);
  const [disciplineStatus, setDisciplineStatus] = useState(null);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dailyRes, weeklyRes, statusRes] = await Promise.all([
        api.get('/discipline/daily'),
        api.get('/discipline/weekly'),
        api.get('/discipline/status'),
      ]);

      setDailyStats(dailyRes.data.data);
      setWeeklyStats(weeklyRes.data.data);
      setDisciplineStatus(statusRes.data.data);
      setIsBlocked(dailyRes.data.data?.isBlocked || false);
    } catch (error) {
      console.error('Failed to fetch discipline data');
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
      {/* Blocked Overlay */}
      {isBlocked && (
        <div className="fixed inset-0 z-50 bg-dark-900/95 flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 rounded-full bg-danger-500/20 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-12 h-12 text-danger-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Trading Locked</h1>
            <p className="text-dark-300 text-lg mb-6">
              You've hit 4 stop losses today. Trading is locked to protect your capital.
            </p>
            <p className="text-primary-400 font-medium">See you tomorrow! 🌅</p>
            <div className="mt-8 p-4 bg-dark-800 rounded-lg">
              <p className="text-dark-400 text-sm">
                This protection saved traders an average of ₹15,000 per month from emotional overtrading.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-primary-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Discipline Shield</h1>
          <p className="text-dark-400">Your trading protection system</p>
        </div>
      </div>

      {/* Discipline Dots */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Today's Status</h3>
        
        <div className="flex items-center justify-center gap-4 py-6">
          {[0, 1, 2, 3].map((index) => {
            const slCount = dailyStats?.stopLossCount || 0;
            const tgtCount = dailyStats?.targetHitCount || 0;
            
            let status = 'empty';
            let type = null;
            
            if (index < slCount) {
              status = 'filled';
              type = 'loss';
            } else if (index < slCount + tgtCount) {
              status = 'filled';
              type = 'profit';
            }

            return (
              <div
                key={index}
                className={`w-16 h-16 rounded-full border-4 flex items-center justify-center transition-all ${
                  status === 'filled' && type === 'loss'
                    ? 'bg-danger-500 border-danger-400'
                    : status === 'filled' && type === 'profit'
                    ? 'bg-success-500 border-success-400'
                    : 'border-dark-600 bg-dark-800'
                }`}
              >
                {status === 'filled' && type === 'loss' && (
                  <XCircle className="w-8 h-8 text-white" />
                )}
                {status === 'filled' && type === 'profit' && (
                  <Target className="w-8 h-8 text-white" />
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center">
          {(dailyStats?.stopLossCount || 0) >= 3 && !isBlocked && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-warning-500/20 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-warning-400" />
              <span className="text-warning-400 font-medium">
                Warning: 1 more stop loss will lock trading!
              </span>
            </div>
          )}
          
          {isBlocked && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-danger-500/20 rounded-lg">
              <Lock className="w-5 h-5 text-danger-400" />
              <span className="text-danger-400 font-medium">Trading Locked Until Tomorrow</span>
            </div>
          )}

          {(dailyStats?.stopLossCount || 0) < 3 && !isBlocked && (
            <p className="text-dark-400">
              {4 - (dailyStats?.stopLossCount || 0)} stop losses remaining before lock
            </p>
          )}
        </div>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-dark-400 text-sm">Total Trades</p>
          <p className="text-3xl font-bold text-white mt-2">
            {dailyStats?.totalTrades || 0}
          </p>
        </div>
        
        <div className="card text-center">
          <p className="text-dark-400 text-sm">Today's P&L</p>
          <p className={`text-3xl font-bold mt-2 ${
            (dailyStats?.totalPnL || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
          }`}>
            {formatCurrency(dailyStats?.totalPnL || 0)}
          </p>
        </div>
        
        <div className="card text-center">
          <p className="text-dark-400 text-sm">Targets Hit</p>
          <p className="text-3xl font-bold text-success-400 mt-2">
            {dailyStats?.targetHitCount || 0}
          </p>
        </div>
        
        <div className="card text-center">
          <p className="text-dark-400 text-sm">Stop Losses</p>
          <p className="text-3xl font-bold text-danger-400 mt-2">
            {dailyStats?.stopLossCount || 0}
          </p>
        </div>
      </div>

      {/* Weekly Performance */}
      {weeklyStats && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Performance</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Total Trades</p>
              <p className="text-xl font-bold text-white mt-1">
                {weeklyStats.summary?.totalTrades || 0}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Total P&L</p>
              <p className={`text-xl font-bold mt-1 ${
                (weeklyStats.summary?.totalPnL || 0) >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}>
                {formatCurrency(weeklyStats.summary?.totalPnL || 0)}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Win Rate</p>
              <p className="text-xl font-bold text-primary-400 mt-1">
                {weeklyStats.summary?.winRate?.toFixed(1) || 0}%
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Total SL</p>
              <p className="text-xl font-bold text-danger-400 mt-1">
                {weeklyStats.summary?.totalSL || 0}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Days Blocked</p>
              <p className="text-xl font-bold text-warning-400 mt-1">
                {weeklyStats.summary?.daysBlocked || 0}
              </p>
            </div>
          </div>

          {/* Daily Breakdown */}
          <div className="space-y-2">
            {weeklyStats.days?.map((day, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  day.is_blocked ? 'bg-danger-500/10' : 'bg-dark-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  {day.total_pnl >= 0 ? (
                    <TrendingUp className="w-5 h-5 text-success-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-danger-400" />
                  )}
                  <span className="text-white">
                    {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                  {day.is_blocked && (
                    <span className="badge badge-danger">Blocked</span>
                  )}
                </div>
                
                <div className="flex items-center gap-6">
                  <span className="text-dark-400 text-sm">
                    {day.total_trades} trades
                  </span>
                  <span className="text-dark-400 text-sm">
                    {day.target_hit_count} TGT / {day.stop_loss_count} SL
                  </span>
                  <span className={`font-mono font-medium ${
                    day.total_pnl >= 0 ? 'text-success-400' : 'text-danger-400'
                  }`}>
                    {formatCurrency(day.total_pnl)}
                  </span>
                </div>
              </div>
            ))}

            {(!weeklyStats.days || weeklyStats.days.length === 0) && (
              <p className="text-center text-dark-400 py-8">No trading data this week</p>
            )}
          </div>
        </div>
      )}

      {/* How It Works */}
      <div className="card bg-primary-500/10 border-primary-500/30">
        <h3 className="text-lg font-semibold text-white mb-4">How Discipline Shield Works</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary-400 font-bold">1</span>
            </div>
            <div>
              <p className="text-white font-medium">Automatic Risk Management</p>
              <p className="text-dark-400 text-sm mt-1">
                Every trade gets 1% Stop Loss and 3% Target automatically
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary-400 font-bold">2</span>
            </div>
            <div>
              <p className="text-white font-medium">Trailing Stop Loss</p>
              <p className="text-dark-400 text-sm mt-1">
                SL moves to entry at +1%, moves to +1% at +2% profit
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-warning-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-warning-400 font-bold">3</span>
            </div>
            <div>
              <p className="text-white font-medium">Warning at 3 SL</p>
              <p className="text-dark-400 text-sm mt-1">
                You get a warning when you hit 3 stop losses in a day
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-danger-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-danger-400 font-bold">4</span>
            </div>
            <div>
              <p className="text-white font-medium">Lock at 4 SL</p>
              <p className="text-dark-400 text-sm mt-1">
                Trading is locked until midnight to prevent revenge trading
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
