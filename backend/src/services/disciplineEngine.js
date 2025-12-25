import { config } from '../config/index.js';
import { supabaseAdmin, isMockMode } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

// Mock storage for daily stats
const mockDailyStats = new Map();

class DisciplineEngine {
  constructor() {
    this.MAX_DAILY_LOSSES = config.trading.maxDailyLosses;
    this.WARNING_AT_LOSSES = config.trading.warningAtLosses;
  }

  async getDailyStats(userId, isPaperTrade = false) {
    const today = new Date().toISOString().split('T')[0];
    const key = `${userId}_${today}_${isPaperTrade}`;

    // Mock mode
    if (isMockMode) {
      return mockDailyStats.get(key) || {
        user_id: userId,
        date: today,
        total_trades: 0,
        total_pnl: 0,
        stop_loss_count: 0,
        target_hit_count: 0,
        is_blocked: false,
      };
    }

    const tableName = isPaperTrade ? 'paper_daily_stats' : 'daily_stats';

    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .single();

    if (error && error.code !== 'PGRST116') {
      logger.error('Get daily stats error:', error);
      return null;
    }

    return data || {
      user_id: userId,
      date: today,
      total_trades: 0,
      total_pnl: 0,
      stop_loss_count: 0,
      target_hit_count: 0,
      is_blocked: false,
    };
  }

  async checkTradingAllowed(userId, isPaperTrade = false) {
    const stats = await this.getDailyStats(userId, isPaperTrade);

    if (!stats) {
      return { allowed: true, warning: false, stats: null };
    }

    if (stats.is_blocked) {
      return {
        allowed: false,
        blocked: true,
        warning: false,
        message: 'Trading locked for today. You hit 4 stop losses. See you tomorrow!',
        stats,
      };
    }

    if (stats.stop_loss_count >= this.WARNING_AT_LOSSES) {
      return {
        allowed: true,
        warning: true,
        warningMessage: `Warning: ${stats.stop_loss_count} stop losses hit today. One more and trading will be locked.`,
        stats,
      };
    }

    return { allowed: true, warning: false, stats };
  }

  async recordTrade(userId, tradeResult, isPaperTrade = false) {
    const today = new Date().toISOString().split('T')[0];
    const tableName = isPaperTrade ? 'paper_daily_stats' : 'daily_stats';

    const stats = await this.getDailyStats(userId, isPaperTrade);

    const updates = {
      total_trades: (stats?.total_trades || 0) + 1,
      total_pnl: (stats?.total_pnl || 0) + tradeResult.pnl,
    };

    if (tradeResult.exitReason === 'STOP_LOSS') {
      updates.stop_loss_count = (stats?.stop_loss_count || 0) + 1;
      
      if (!isPaperTrade && updates.stop_loss_count >= this.MAX_DAILY_LOSSES) {
        updates.is_blocked = true;
        logger.warn(`User ${userId} blocked for the day due to ${updates.stop_loss_count} stop losses`);
      }
    } else if (tradeResult.exitReason === 'TARGET') {
      updates.target_hit_count = (stats?.target_hit_count || 0) + 1;
    }

    if (stats?.id) {
      await supabaseAdmin
        .from(tableName)
        .update(updates)
        .eq('id', stats.id);
    } else {
      await supabaseAdmin
        .from(tableName)
        .insert({
          user_id: userId,
          date: today,
          ...updates,
          stop_loss_count: updates.stop_loss_count || 0,
          target_hit_count: updates.target_hit_count || 0,
          is_blocked: updates.is_blocked || false,
        });
    }

    return await this.getDailyStats(userId, isPaperTrade);
  }

  async resetDailyBlocks() {
    const today = new Date().toISOString().split('T')[0];
    
    await supabaseAdmin
      .from('daily_stats')
      .update({ is_blocked: false })
      .neq('date', today)
      .eq('is_blocked', true);

    logger.info('Daily blocks reset completed');
  }

  getDisciplineStatus(stats) {
    if (!stats) {
      return {
        dots: [
          { status: 'empty', type: null },
          { status: 'empty', type: null },
          { status: 'empty', type: null },
          { status: 'empty', type: null },
        ],
        isBlocked: false,
        warning: false,
      };
    }

    const dots = [];
    const totalOutcomes = stats.stop_loss_count + stats.target_hit_count;

    const { data: recentTrades } = supabaseAdmin
      .from('positions')
      .select('exit_reason')
      .eq('user_id', stats.user_id)
      .eq('status', 'CLOSED')
      .gte('closed_at', `${stats.date}T00:00:00`)
      .order('closed_at', { ascending: true })
      .limit(4);

    if (recentTrades) {
      recentTrades.forEach(trade => {
        dots.push({
          status: 'filled',
          type: trade.exit_reason === 'TARGET' ? 'profit' : 'loss',
        });
      });
    }

    while (dots.length < 4) {
      dots.push({ status: 'empty', type: null });
    }

    return {
      dots: dots.slice(0, 4),
      isBlocked: stats.is_blocked,
      warning: stats.stop_loss_count >= this.WARNING_AT_LOSSES && !stats.is_blocked,
      totalTrades: stats.total_trades,
      totalPnL: stats.total_pnl,
      stopLossCount: stats.stop_loss_count,
      targetHitCount: stats.target_hit_count,
    };
  }

  async getWeeklyStats(userId, isPaperTrade = false) {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    
    const tableName = isPaperTrade ? 'paper_daily_stats' : 'daily_stats';

    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .eq('user_id', userId)
      .gte('date', weekAgo.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (error) {
      logger.error('Get weekly stats error:', error);
      return null;
    }

    return {
      days: data,
      summary: {
        totalTrades: data.reduce((sum, d) => sum + d.total_trades, 0),
        totalPnL: data.reduce((sum, d) => sum + d.total_pnl, 0),
        totalSL: data.reduce((sum, d) => sum + d.stop_loss_count, 0),
        totalTargets: data.reduce((sum, d) => sum + d.target_hit_count, 0),
        daysBlocked: data.filter(d => d.is_blocked).length,
        winRate: data.reduce((sum, d) => sum + d.target_hit_count, 0) / 
                 Math.max(1, data.reduce((sum, d) => sum + d.total_trades, 0)) * 100,
      },
    };
  }

  async getMonthlyCalendar(userId, year, month, isPaperTrade = false) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];
    
    const tableName = isPaperTrade ? 'paper_daily_stats' : 'daily_stats';

    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('date, total_pnl, total_trades, stop_loss_count, target_hit_count')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate);

    if (error) {
      logger.error('Get monthly calendar error:', error);
      return null;
    }

    const calendar = {};
    data.forEach(day => {
      calendar[day.date] = {
        pnl: day.total_pnl,
        trades: day.total_trades,
        color: day.total_pnl > 0 ? 'green' : day.total_pnl < 0 ? 'red' : 'gray',
        intensity: Math.min(Math.abs(day.total_pnl) / 5000, 1),
      };
    });

    return calendar;
  }
}

export const disciplineEngine = new DisciplineEngine();
export default disciplineEngine;
