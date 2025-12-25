import { config } from '../config/index.js';
import { supabaseAdmin, isMockMode } from '../config/supabase.js';
import { angelOneService } from './angelOneService.js';
import { logger } from '../utils/logger.js';

class RiskEngine {
  constructor() {
    this.activePositions = new Map();
    this.monitoringInterval = null;
    this.SL_PERCENT = config.trading.defaultStopLoss;
    this.TARGET_PERCENT = config.trading.defaultTarget;
    this.TRAILING_STEPS = config.trading.trailingSteps;
  }

  async createPosition(userId, orderData, isPaperTrade = false) {
    const position = {
      id: `pos_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      symbol: orderData.tradingSymbol,
      symbolToken: orderData.symbolToken,
      exchange: orderData.exchange || 'NFO',
      entryPrice: orderData.entryPrice,
      quantity: orderData.quantity,
      lotSize: orderData.lotSize || 1,
      transactionType: orderData.transactionType,
      stopLoss: this.calculateSL(orderData.entryPrice, orderData.transactionType),
      target: this.calculateTarget(orderData.entryPrice, orderData.transactionType),
      trailingSLActive: false,
      currentTrailingStep: 0,
      isPaperTrade,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      orderId: orderData.orderId,
      pnl: 0,
      highestPrice: orderData.entryPrice,
      lowestPrice: orderData.entryPrice,
    };

    // Mock mode - skip database insert
    if (!isMockMode) {
      const { error } = await supabaseAdmin
        .from('positions')
        .insert({
          id: position.id,
          user_id: userId,
          symbol: position.symbol,
          symbol_token: position.symbolToken,
          exchange: position.exchange,
          entry_price: position.entryPrice,
          quantity: position.quantity,
          lot_size: position.lotSize,
          transaction_type: position.transactionType,
          stop_loss: position.stopLoss,
          target: position.target,
          is_paper_trade: isPaperTrade,
          status: 'ACTIVE',
          order_id: position.orderId,
        });

      if (error) {
        logger.error('Create position error:', error);
        return { success: false, error: error.message };
      }
    }

    this.activePositions.set(position.id, position);
    logger.info(`Position created: ${position.id} for user ${userId}`);

    return { success: true, position };
  }

  calculateSL(entryPrice, transactionType) {
    if (transactionType === 'BUY') {
      return parseFloat((entryPrice * (1 - this.SL_PERCENT)).toFixed(2));
    }
    return parseFloat((entryPrice * (1 + this.SL_PERCENT)).toFixed(2));
  }

  calculateTarget(entryPrice, transactionType) {
    if (transactionType === 'BUY') {
      return parseFloat((entryPrice * (1 + this.TARGET_PERCENT)).toFixed(2));
    }
    return parseFloat((entryPrice * (1 - this.TARGET_PERCENT)).toFixed(2));
  }

  updateTrailingSL(position, currentPrice) {
    const { entryPrice, transactionType } = position;
    let newSL = position.stopLoss;
    let stepUpdated = false;

    for (let i = position.currentTrailingStep; i < this.TRAILING_STEPS.length; i++) {
      const step = this.TRAILING_STEPS[i];
      const triggerPrice = transactionType === 'BUY'
        ? entryPrice * (1 + step.trigger)
        : entryPrice * (1 - step.trigger);

      const shouldTrigger = transactionType === 'BUY'
        ? currentPrice >= triggerPrice
        : currentPrice <= triggerPrice;

      if (shouldTrigger) {
        newSL = transactionType === 'BUY'
          ? entryPrice * (1 + step.moveSLTo)
          : entryPrice * (1 - step.moveSLTo);
        position.currentTrailingStep = i + 1;
        position.trailingSLActive = true;
        stepUpdated = true;
      }
    }

    if (stepUpdated) {
      position.stopLoss = parseFloat(newSL.toFixed(2));
      logger.info(`Trailing SL updated for ${position.id}: New SL = ${position.stopLoss}`);
    }

    return position;
  }

  async checkAndExecuteExit(position, currentPrice, io) {
    const { entryPrice, transactionType, stopLoss, target } = position;
    let exitReason = null;
    let exitType = null;

    if (transactionType === 'BUY') {
      if (currentPrice <= stopLoss) {
        exitReason = 'STOP_LOSS';
        exitType = 'SL';
      } else if (currentPrice >= target) {
        exitReason = 'TARGET';
        exitType = 'TGT';
      }
    } else {
      if (currentPrice >= stopLoss) {
        exitReason = 'STOP_LOSS';
        exitType = 'SL';
      } else if (currentPrice <= target) {
        exitReason = 'TARGET';
        exitType = 'TGT';
      }
    }

    if (exitReason) {
      await this.executeExit(position, currentPrice, exitReason, io);
      return true;
    }

    return false;
  }

  async executeExit(position, exitPrice, exitReason, io) {
    const pnl = this.calculatePnL(position, exitPrice);
    
    if (!position.isPaperTrade) {
      const exitOrder = await angelOneService.placeOrder(position.userId, {
        tradingSymbol: position.symbol,
        symbolToken: position.symbolToken,
        exchange: position.exchange,
        transactionType: position.transactionType === 'BUY' ? 'SELL' : 'BUY',
        quantity: position.quantity,
        orderType: 'MARKET',
        productType: 'INTRADAY',
      });

      if (!exitOrder.success) {
        logger.error(`Exit order failed for ${position.id}:`, exitOrder.error);
        return { success: false, error: exitOrder.error };
      }
    }

    position.status = 'CLOSED';
    position.exitPrice = exitPrice;
    position.exitReason = exitReason;
    position.pnl = pnl;
    position.closedAt = new Date().toISOString();

    await supabaseAdmin
      .from('positions')
      .update({
        status: 'CLOSED',
        exit_price: exitPrice,
        exit_reason: exitReason,
        pnl: pnl,
        closed_at: position.closedAt,
      })
      .eq('id', position.id);

    if (position.isPaperTrade) {
      await this.updatePaperBalance(position.userId, pnl);
    }

    await this.updateDailyStats(position.userId, pnl, exitReason, position.isPaperTrade);

    this.activePositions.delete(position.id);

    if (io) {
      io.to(position.userId).emit('positionClosed', {
        positionId: position.id,
        exitPrice,
        exitReason,
        pnl,
      });
    }

    logger.info(`Position ${position.id} closed: ${exitReason}, PnL: ${pnl}`);
    return { success: true, pnl, exitReason };
  }

  calculatePnL(position, exitPrice) {
    const { entryPrice, quantity, transactionType } = position;
    let pnl;

    if (transactionType === 'BUY') {
      pnl = (exitPrice - entryPrice) * quantity;
    } else {
      pnl = (entryPrice - exitPrice) * quantity;
    }

    return parseFloat(pnl.toFixed(2));
  }

  async updatePaperBalance(userId, pnl) {
    const { data } = await supabaseAdmin
      .from('profiles')
      .select('virtual_balance')
      .eq('id', userId)
      .single();

    if (data) {
      await supabaseAdmin
        .from('profiles')
        .update({ virtual_balance: data.virtual_balance + pnl })
        .eq('id', userId);
    }
  }

  async updateDailyStats(userId, pnl, exitReason, isPaperTrade) {
    const today = new Date().toISOString().split('T')[0];
    const tableName = isPaperTrade ? 'paper_daily_stats' : 'daily_stats';

    const { data: existing } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .single();

    if (existing) {
      const updates = {
        total_trades: existing.total_trades + 1,
        total_pnl: existing.total_pnl + pnl,
      };

      if (exitReason === 'STOP_LOSS') {
        updates.stop_loss_count = existing.stop_loss_count + 1;
        
        if (!isPaperTrade && updates.stop_loss_count >= config.trading.maxDailyLosses) {
          updates.is_blocked = true;
        }
      } else if (exitReason === 'TARGET') {
        updates.target_hit_count = existing.target_hit_count + 1;
      }

      await supabaseAdmin
        .from(tableName)
        .update(updates)
        .eq('id', existing.id);
    } else {
      await supabaseAdmin
        .from(tableName)
        .insert({
          user_id: userId,
          date: today,
          total_trades: 1,
          total_pnl: pnl,
          stop_loss_count: exitReason === 'STOP_LOSS' ? 1 : 0,
          target_hit_count: exitReason === 'TARGET' ? 1 : 0,
          is_blocked: false,
        });
    }
  }

  async startMonitoring(io) {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    const { data: activePositions } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('status', 'ACTIVE');

    if (activePositions) {
      activePositions.forEach(pos => {
        this.activePositions.set(pos.id, {
          id: pos.id,
          userId: pos.user_id,
          symbol: pos.symbol,
          symbolToken: pos.symbol_token,
          exchange: pos.exchange,
          entryPrice: pos.entry_price,
          quantity: pos.quantity,
          lotSize: pos.lot_size,
          transactionType: pos.transaction_type,
          stopLoss: pos.stop_loss,
          target: pos.target,
          isPaperTrade: pos.is_paper_trade,
          status: pos.status,
          currentTrailingStep: 0,
          trailingSLActive: false,
        });
      });
    }

    this.monitoringInterval = setInterval(async () => {
      await this.monitorAllPositions(io);
    }, config.trading.positionCheckInterval);

    logger.info('Risk Engine monitoring started');
  }

  async monitorAllPositions(io) {
    for (const [positionId, position] of this.activePositions) {
      try {
        let currentPrice;

        if (position.isPaperTrade) {
          const ltpResult = await angelOneService.getLTP(
            position.userId,
            position.exchange,
            position.symbol,
            position.symbolToken
          );
          
          if (ltpResult.success && ltpResult.data) {
            currentPrice = parseFloat(Object.values(ltpResult.data.fetched[0])[0].ltp);
          }
        } else {
          const ltpResult = await angelOneService.getLTP(
            position.userId,
            position.exchange,
            position.symbol,
            position.symbolToken
          );
          
          if (ltpResult.success && ltpResult.data) {
            currentPrice = parseFloat(Object.values(ltpResult.data.fetched[0])[0].ltp);
          }
        }

        if (!currentPrice) continue;

        if (position.transactionType === 'BUY') {
          position.highestPrice = Math.max(position.highestPrice || position.entryPrice, currentPrice);
        } else {
          position.lowestPrice = Math.min(position.lowestPrice || position.entryPrice, currentPrice);
        }

        this.updateTrailingSL(position, currentPrice);

        const exited = await this.checkAndExecuteExit(position, currentPrice, io);

        if (!exited) {
          const pnl = this.calculatePnL(position, currentPrice);
          io.to(position.userId).emit('positionUpdate', {
            positionId: position.id,
            currentPrice,
            pnl,
            stopLoss: position.stopLoss,
            target: position.target,
            trailingSLActive: position.trailingSLActive,
          });
        }
      } catch (error) {
        logger.error(`Monitor position ${positionId} error:`, error);
      }
    }
  }

  getPositionRiskMetrics(position, currentPrice) {
    const pnl = this.calculatePnL(position, currentPrice);
    const pnlPercent = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;
    const distanceToSL = Math.abs(currentPrice - position.stopLoss);
    const distanceToTarget = Math.abs(currentPrice - position.target);
    const riskRewardRatio = distanceToTarget / distanceToSL;

    return {
      pnl,
      pnlPercent: parseFloat(pnlPercent.toFixed(2)),
      distanceToSL: parseFloat(distanceToSL.toFixed(2)),
      distanceToTarget: parseFloat(distanceToTarget.toFixed(2)),
      riskRewardRatio: parseFloat(riskRewardRatio.toFixed(2)),
      trailingSLActive: position.trailingSLActive,
    };
  }
}

export const riskEngine = new RiskEngine();
export default riskEngine;
