import { angelOneService } from './angelOneService.js';
import { riskEngine } from './riskEngine.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class BasketOrderService {
  async createBasket(userId, basketData) {
    const { data, error } = await supabaseAdmin
      .from('order_baskets')
      .insert({
        user_id: userId,
        name: basketData.name,
        orders: basketData.orders,
        is_template: basketData.isTemplate || false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async getBaskets(userId) {
    const { data, error } = await supabaseAdmin
      .from('order_baskets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async executeBasket(userId, basketId, isPaper = false) {
    const { data: basket, error } = await supabaseAdmin
      .from('order_baskets')
      .select('*')
      .eq('id', basketId)
      .eq('user_id', userId)
      .single();

    if (error || !basket) {
      return { success: false, error: 'Basket not found' };
    }

    const results = [];
    const orders = basket.orders;

    for (const order of orders) {
      try {
        let result;
        
        if (isPaper) {
          result = await this.executePaperOrder(userId, order);
        } else {
          result = await angelOneService.placeOrder(userId, {
            tradingSymbol: order.symbol,
            symbolToken: order.token,
            exchange: order.exchange || 'NFO',
            transactionType: order.action,
            quantity: order.quantity,
            orderType: 'MARKET',
            productType: 'INTRADAY',
          });
        }

        results.push({
          symbol: order.symbol,
          success: result.success,
          orderId: result.data?.orderId,
          error: result.error,
        });

        if (result.success) {
          await riskEngine.createPosition(userId, {
            tradingSymbol: order.symbol,
            symbolToken: order.token,
            exchange: order.exchange || 'NFO',
            entryPrice: order.price,
            quantity: order.quantity,
            lotSize: order.lotSize || 1,
            transactionType: order.action,
            orderId: result.data?.orderId || `BASKET_${Date.now()}`,
          }, isPaper);
        }
      } catch (err) {
        results.push({
          symbol: order.symbol,
          success: false,
          error: err.message,
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    await supabaseAdmin
      .from('order_baskets')
      .update({
        last_executed: new Date().toISOString(),
        execution_count: (basket.execution_count || 0) + 1,
      })
      .eq('id', basketId);

    return {
      success: true,
      data: {
        basketId,
        totalOrders: orders.length,
        successfulOrders: successCount,
        failedOrders: orders.length - successCount,
        results,
      },
    };
  }

  async executePaperOrder(userId, order) {
    return {
      success: true,
      data: { orderId: `PAPER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` },
    };
  }

  async deleteBasket(userId, basketId) {
    const { error } = await supabaseAdmin
      .from('order_baskets')
      .delete()
      .eq('id', basketId)
      .eq('user_id', userId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  }

  async duplicateBasket(userId, basketId, newName) {
    const { data: original } = await supabaseAdmin
      .from('order_baskets')
      .select('*')
      .eq('id', basketId)
      .single();

    if (!original) {
      return { success: false, error: 'Basket not found' };
    }

    return this.createBasket(userId, {
      name: newName || `${original.name} (Copy)`,
      orders: original.orders,
      isTemplate: false,
    });
  }

  getDefaultTemplates() {
    return [
      {
        name: 'NIFTY Straddle',
        description: 'ATM Call + ATM Put',
        orders: [
          { symbol: 'NIFTY CE', action: 'BUY', quantity: 25 },
          { symbol: 'NIFTY PE', action: 'BUY', quantity: 25 },
        ],
      },
      {
        name: 'BANKNIFTY Iron Condor',
        description: 'Sell Strangle + Buy Wings',
        orders: [
          { symbol: 'BANKNIFTY PE OTM2', action: 'BUY', quantity: 15 },
          { symbol: 'BANKNIFTY PE OTM1', action: 'SELL', quantity: 15 },
          { symbol: 'BANKNIFTY CE OTM1', action: 'SELL', quantity: 15 },
          { symbol: 'BANKNIFTY CE OTM2', action: 'BUY', quantity: 15 },
        ],
      },
    ];
  }
}

export const basketOrders = new BasketOrderService();
export default basketOrders;
