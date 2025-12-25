import { angelOneService } from '../services/angelOneService.js';
import { riskEngine } from '../services/riskEngine.js';
import { disciplineEngine } from '../services/disciplineEngine.js';
import { notificationService } from '../services/notificationService.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

export const placeOrder = async (req, res) => {
  try {
    const {
      tradingSymbol,
      symbolToken,
      exchange,
      transactionType,
      quantity,
      orderType,
      productType,
      lotSize,
    } = req.body;

    if (!tradingSymbol || !symbolToken || !transactionType || !quantity) {
      return res.status(400).json({
        success: false,
        error: 'Missing required order parameters',
      });
    }

    const disciplineCheck = await disciplineEngine.checkTradingAllowed(req.userId);
    
    if (!disciplineCheck.allowed) {
      await notificationService.notifyTradingBlocked(req.userId);
      return res.status(403).json({
        success: false,
        error: disciplineCheck.message,
        blocked: true,
      });
    }

    if (disciplineCheck.warning) {
      await notificationService.notifyDisciplineWarning(req.userId, disciplineCheck.stats.stop_loss_count);
    }

    const orderResult = await angelOneService.placeOrder(req.userId, {
      tradingSymbol,
      symbolToken,
      exchange: exchange || 'NFO',
      transactionType,
      quantity,
      orderType: orderType || 'MARKET',
      productType: productType || 'INTRADAY',
    });

    if (!orderResult.success) {
      return res.status(400).json({
        success: false,
        error: orderResult.error,
      });
    }

    const ltpResult = await angelOneService.getLTP(req.userId, exchange || 'NFO', tradingSymbol, symbolToken);
    let entryPrice = 0;
    
    if (ltpResult.success && ltpResult.data) {
      const fetchedData = ltpResult.data.fetched?.[0];
      if (fetchedData) {
        entryPrice = parseFloat(Object.values(fetchedData)[0]?.ltp || 0);
      }
    }

    const positionResult = await riskEngine.createPosition(req.userId, {
      tradingSymbol,
      symbolToken,
      exchange: exchange || 'NFO',
      entryPrice,
      quantity,
      lotSize: lotSize || 1,
      transactionType,
      orderId: orderResult.data.orderId,
    }, false);

    if (!positionResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Order placed but position tracking failed',
        orderId: orderResult.data.orderId,
      });
    }

    const io = global.io;
    if (io) {
      io.to(req.userId).emit('orderPlaced', {
        orderId: orderResult.data.orderId,
        position: positionResult.position,
        warning: disciplineCheck.warning ? disciplineCheck.warningMessage : null,
      });
    }

    res.json({
      success: true,
      data: {
        orderId: orderResult.data.orderId,
        position: {
          id: positionResult.position.id,
          symbol: positionResult.position.symbol,
          entryPrice: positionResult.position.entryPrice,
          quantity: positionResult.position.quantity,
          stopLoss: positionResult.position.stopLoss,
          target: positionResult.position.target,
        },
        warning: disciplineCheck.warning ? disciplineCheck.warningMessage : null,
      },
    });
  } catch (error) {
    logger.error('Place order error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const placePaperOrder = async (req, res) => {
  try {
    const {
      tradingSymbol,
      symbolToken,
      exchange,
      transactionType,
      quantity,
      lotSize,
      price,
    } = req.body;

    if (!tradingSymbol || !symbolToken || !transactionType || !quantity) {
      return res.status(400).json({
        success: false,
        error: 'Missing required order parameters',
      });
    }

    const { data: user } = await supabaseAdmin
      .from('profiles')
      .select('virtual_balance')
      .eq('id', req.userId)
      .single();

    let entryPrice = price;
    if (!entryPrice) {
      const ltpResult = await angelOneService.getLTP(req.userId, exchange || 'NFO', tradingSymbol, symbolToken);
      if (ltpResult.success && ltpResult.data) {
        const fetchedData = ltpResult.data.fetched?.[0];
        if (fetchedData) {
          entryPrice = parseFloat(Object.values(fetchedData)[0]?.ltp || 100);
        }
      } else {
        entryPrice = 100;
      }
    }

    const orderValue = entryPrice * quantity;
    if (orderValue > user.virtual_balance) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient virtual balance',
        requiredBalance: orderValue,
        availableBalance: user.virtual_balance,
      });
    }

    const positionResult = await riskEngine.createPosition(req.userId, {
      tradingSymbol,
      symbolToken,
      exchange: exchange || 'NFO',
      entryPrice,
      quantity,
      lotSize: lotSize || 1,
      transactionType,
      orderId: `PAPER_${Date.now()}`,
    }, true);

    if (!positionResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create paper position',
      });
    }

    const { data: paperTrade, error: insertError } = await supabaseAdmin
      .from('paper_history')
      .insert({
        user_id: req.userId,
        position_id: positionResult.position.id,
        symbol: tradingSymbol,
        symbol_token: symbolToken,
        exchange: exchange || 'NFO',
        transaction_type: transactionType,
        quantity,
        entry_price: entryPrice,
        stop_loss: positionResult.position.stopLoss,
        target: positionResult.position.target,
        status: 'ACTIVE',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      logger.error('Paper trade insert error:', insertError);
    }

    const io = global.io;
    if (io) {
      io.to(req.userId).emit('paperOrderPlaced', {
        position: positionResult.position,
      });
    }

    res.json({
      success: true,
      data: {
        position: {
          id: positionResult.position.id,
          symbol: positionResult.position.symbol,
          entryPrice: positionResult.position.entryPrice,
          quantity: positionResult.position.quantity,
          stopLoss: positionResult.position.stopLoss,
          target: positionResult.position.target,
        },
        isPaperTrade: true,
      },
    });
  } catch (error) {
    logger.error('Place paper order error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getActivePositions = async (req, res) => {
  try {
    const { isPaper } = req.query;

    const { data: positions, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('user_id', req.userId)
      .eq('status', 'ACTIVE')
      .eq('is_paper_trade', isPaper === 'true')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch positions',
      });
    }

    res.json({
      success: true,
      data: positions.map(pos => ({
        id: pos.id,
        symbol: pos.symbol,
        symbolToken: pos.symbol_token,
        exchange: pos.exchange,
        entryPrice: pos.entry_price,
        quantity: pos.quantity,
        transactionType: pos.transaction_type,
        stopLoss: pos.stop_loss,
        target: pos.target,
        isPaperTrade: pos.is_paper_trade,
        createdAt: pos.created_at,
      })),
    });
  } catch (error) {
    logger.error('Get active positions error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getTradeHistory = async (req, res) => {
  try {
    const { isPaper, limit = 50, offset = 0 } = req.query;

    const { data: positions, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('user_id', req.userId)
      .eq('status', 'CLOSED')
      .eq('is_paper_trade', isPaper === 'true')
      .order('closed_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch trade history',
      });
    }

    res.json({
      success: true,
      data: positions.map(pos => ({
        id: pos.id,
        symbol: pos.symbol,
        entryPrice: pos.entry_price,
        exitPrice: pos.exit_price,
        quantity: pos.quantity,
        transactionType: pos.transaction_type,
        pnl: pos.pnl,
        exitReason: pos.exit_reason,
        isPaperTrade: pos.is_paper_trade,
        createdAt: pos.created_at,
        closedAt: pos.closed_at,
      })),
    });
  } catch (error) {
    logger.error('Get trade history error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const manualExitPosition = async (req, res) => {
  try {
    const { positionId } = req.params;

    const { data: position, error } = await supabaseAdmin
      .from('positions')
      .select('*')
      .eq('id', positionId)
      .eq('user_id', req.userId)
      .eq('status', 'ACTIVE')
      .single();

    if (error || !position) {
      return res.status(404).json({
        success: false,
        error: 'Position not found or already closed',
      });
    }

    let exitPrice = 0;
    const ltpResult = await angelOneService.getLTP(
      req.userId,
      position.exchange,
      position.symbol,
      position.symbol_token
    );

    if (ltpResult.success && ltpResult.data) {
      const fetchedData = ltpResult.data.fetched?.[0];
      if (fetchedData) {
        exitPrice = parseFloat(Object.values(fetchedData)[0]?.ltp || 0);
      }
    }

    const io = global.io;
    const exitResult = await riskEngine.executeExit(
      {
        id: position.id,
        userId: position.user_id,
        symbol: position.symbol,
        symbolToken: position.symbol_token,
        exchange: position.exchange,
        entryPrice: position.entry_price,
        quantity: position.quantity,
        transactionType: position.transaction_type,
        isPaperTrade: position.is_paper_trade,
      },
      exitPrice,
      'MANUAL_EXIT',
      io
    );

    res.json({
      success: true,
      data: {
        positionId: position.id,
        exitPrice,
        pnl: exitResult.pnl,
        exitReason: 'MANUAL_EXIT',
      },
    });
  } catch (error) {
    logger.error('Manual exit error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default {
  placeOrder,
  placePaperOrder,
  getActivePositions,
  getTradeHistory,
  manualExitPosition,
};
