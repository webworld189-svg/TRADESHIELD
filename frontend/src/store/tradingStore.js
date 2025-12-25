import { create } from 'zustand';
import api from '../services/api';

export const useTradingStore = create((set, get) => ({
  positions: [],
  paperPositions: [],
  tradeHistory: [],
  isLoading: false,
  error: null,
  
  // Daily stats for global P&L bar
  dailyStats: {
    totalPnL: 0,
    realizedPnL: 0,
    unrealizedPnL: 0,
    activePositions: 0,
    todayTrades: 0,
  },

  fetchPositions: async (isPaper = false) => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/trading/positions?isPaper=${isPaper}`);
      if (isPaper) {
        set({ paperPositions: response.data.data, isLoading: false });
      } else {
        set({ positions: response.data.data, isLoading: false });
      }
    } catch (error) {
      set({ error: error.response?.data?.error, isLoading: false });
    }
  },

  fetchTradeHistory: async (isPaper = false, limit = 50) => {
    try {
      const response = await api.get(`/trading/history?isPaper=${isPaper}&limit=${limit}`);
      set({ tradeHistory: response.data.data });
    } catch (error) {
      set({ error: error.response?.data?.error });
    }
  },

  fetchDailyStats: async () => {
    try {
      const response = await api.get('/trading/daily-stats');
      set({ dailyStats: response.data.data });
    } catch (error) {
      // Use mock data if API fails
      const positions = get().positions;
      const paperPositions = get().paperPositions;
      const allPositions = [...positions, ...paperPositions];
      const unrealizedPnL = allPositions.reduce((sum, p) => sum + (p.pnl || 0), 0);
      set({ 
        dailyStats: {
          totalPnL: unrealizedPnL,
          realizedPnL: 0,
          unrealizedPnL,
          activePositions: allPositions.length,
          todayTrades: allPositions.length,
        }
      });
    }
  },

  addPosition: (position) => {
    set((state) => {
      const newPositions = [...state.positions, position];
      const unrealizedPnL = newPositions.reduce((sum, p) => sum + (p.pnl || 0), 0);
      return {
        positions: newPositions,
        dailyStats: {
          ...state.dailyStats,
          unrealizedPnL,
          totalPnL: state.dailyStats.realizedPnL + unrealizedPnL,
          activePositions: newPositions.length,
          todayTrades: state.dailyStats.todayTrades + 1,
        }
      };
    });
  },

  addPaperPosition: (position) => {
    set((state) => {
      const newPositions = [...state.paperPositions, position];
      return {
        paperPositions: newPositions,
      };
    });
  },

  placeOrder: async (orderData) => {
    set({ isLoading: true });
    try {
      const response = await api.post('/trading/order', orderData);
      await get().fetchPositions(false);
      set({ isLoading: false });
      return { success: true, data: response.data.data };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.error };
    }
  },

  placePaperOrder: async (orderData) => {
    set({ isLoading: true });
    try {
      const response = await api.post('/trading/paper-order', orderData);
      await get().fetchPositions(true);
      set({ isLoading: false });
      return { success: true, data: response.data.data };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.error };
    }
  },

  exitPosition: async (positionId) => {
    try {
      const response = await api.post(`/trading/exit/${positionId}`);
      await get().fetchPositions(false);
      await get().fetchPositions(true);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  },

  updatePosition: (positionId, updates) => {
    set((state) => ({
      positions: state.positions.map((p) =>
        p.id === positionId ? { ...p, ...updates } : p
      ),
      paperPositions: state.paperPositions.map((p) =>
        p.id === positionId ? { ...p, ...updates } : p
      ),
    }));
  },

  removePosition: (positionId) => {
    set((state) => ({
      positions: state.positions.filter((p) => p.id !== positionId),
      paperPositions: state.paperPositions.filter((p) => p.id !== positionId),
    }));
  },
}));
