import { disciplineEngine } from '../services/disciplineEngine.js';
import { logger } from '../utils/logger.js';

export const getDailyStats = async (req, res) => {
  try {
    const { isPaper } = req.query;
    const stats = await disciplineEngine.getDailyStats(req.userId, isPaper === 'true');

    if (!stats) {
      return res.json({
        success: true,
        data: {
          totalTrades: 0,
          totalPnL: 0,
          stopLossCount: 0,
          targetHitCount: 0,
          isBlocked: false,
        },
      });
    }

    res.json({
      success: true,
      data: {
        totalTrades: stats.total_trades,
        totalPnL: stats.total_pnl,
        stopLossCount: stats.stop_loss_count,
        targetHitCount: stats.target_hit_count,
        isBlocked: stats.is_blocked,
        date: stats.date,
      },
    });
  } catch (error) {
    logger.error('Get daily stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getDisciplineStatus = async (req, res) => {
  try {
    const { isPaper } = req.query;
    const stats = await disciplineEngine.getDailyStats(req.userId, isPaper === 'true');
    const status = disciplineEngine.getDisciplineStatus(stats);

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    logger.error('Get discipline status error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const checkTradingAllowed = async (req, res) => {
  try {
    const { isPaper } = req.query;
    const result = await disciplineEngine.checkTradingAllowed(req.userId, isPaper === 'true');

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Check trading allowed error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getWeeklyStats = async (req, res) => {
  try {
    const { isPaper } = req.query;
    const stats = await disciplineEngine.getWeeklyStats(req.userId, isPaper === 'true');

    if (!stats) {
      return res.json({
        success: true,
        data: {
          days: [],
          summary: {
            totalTrades: 0,
            totalPnL: 0,
            totalSL: 0,
            totalTargets: 0,
            daysBlocked: 0,
            winRate: 0,
          },
        },
      });
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Get weekly stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getMonthlyCalendar = async (req, res) => {
  try {
    const { year, month, isPaper } = req.query;
    const now = new Date();
    const targetYear = parseInt(year) || now.getFullYear();
    const targetMonth = parseInt(month) || now.getMonth() + 1;

    const calendar = await disciplineEngine.getMonthlyCalendar(
      req.userId,
      targetYear,
      targetMonth,
      isPaper === 'true'
    );

    res.json({
      success: true,
      data: {
        year: targetYear,
        month: targetMonth,
        calendar: calendar || {},
      },
    });
  } catch (error) {
    logger.error('Get monthly calendar error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  getDailyStats,
  getDisciplineStatus,
  checkTradingAllowed,
  getWeeklyStats,
  getMonthlyCalendar,
};
