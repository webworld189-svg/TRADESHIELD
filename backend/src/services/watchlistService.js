import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class WatchlistService {
  async addToWatchlist(userId, stockData) {
    const { data: existing } = await supabaseAdmin
      .from('watchlist')
      .select('id')
      .eq('user_id', userId)
      .eq('symbol', stockData.symbol)
      .single();

    if (existing) {
      return { success: false, error: 'Already in watchlist' };
    }

    const { data, error } = await supabaseAdmin
      .from('watchlist')
      .insert({
        user_id: userId,
        symbol: stockData.symbol,
        symbol_token: stockData.symbolToken,
        exchange: stockData.exchange || 'NSE',
        notes: stockData.notes || '',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      logger.error('Add to watchlist error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async removeFromWatchlist(userId, symbol) {
    const { error } = await supabaseAdmin
      .from('watchlist')
      .delete()
      .eq('user_id', userId)
      .eq('symbol', symbol);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  }

  async getWatchlist(userId) {
    const { data, error } = await supabaseAdmin
      .from('watchlist')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async updateNotes(userId, symbol, notes) {
    const { data, error } = await supabaseAdmin
      .from('watchlist')
      .update({ notes })
      .eq('user_id', userId)
      .eq('symbol', symbol)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  }

  async getWatchlistWithPrices(userId, priceData) {
    const watchlist = await this.getWatchlist(userId);
    if (!watchlist.success) return watchlist;

    const enriched = watchlist.data.map(item => ({
      ...item,
      ltp: priceData[item.symbol_token]?.ltp || null,
      change: priceData[item.symbol_token]?.change || null,
      changePercent: priceData[item.symbol_token]?.changePercent || null,
    }));

    return { success: true, data: enriched };
  }
}

export const watchlistService = new WatchlistService();
export default watchlistService;
