import { create } from 'zustand';
import api from '../services/api';

export const useMarketStore = create((set, get) => ({
  optionChain: null,
  spotPrices: {},
  scannerResults: null,
  news: [],
  predictions: null,
  sentiment: null,
  isLoading: false,

  fetchOptionChain: async (symbol) => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/option-chain/${symbol}`);
      set({ optionChain: response.data.data, isLoading: false });
      return response.data.data;
    } catch (error) {
      set({ isLoading: false });
      return null;
    }
  },

  fetchScannerResults: async () => {
    try {
      const response = await api.get('/scanner/all');
      set({ scannerResults: response.data.data });
      return response.data.data;
    } catch (error) {
      return null;
    }
  },

  fetchNews: async () => {
    try {
      const response = await api.get('/news');
      set({ news: response.data.data });
    } catch (error) {
      console.error('Failed to fetch news');
    }
  },

  fetchPredictions: async () => {
    try {
      const response = await api.get('/news/predictions');
      set({ predictions: response.data.data });
    } catch (error) {
      console.error('Failed to fetch predictions');
    }
  },

  fetchSentiment: async () => {
    try {
      const response = await api.get('/news/sentiment');
      set({ sentiment: response.data.data });
    } catch (error) {
      console.error('Failed to fetch sentiment');
    }
  },

  updateSpotPrice: (symbol, price) => {
    set((state) => ({
      spotPrices: { ...state.spotPrices, [symbol]: price },
    }));
  },

  updateOptionChainTick: (token, ltp) => {
    const { optionChain } = get();
    if (!optionChain) return;

    const updatedChain = optionChain.chain.map((row) => {
      if (row.call.token === token) {
        return {
          ...row,
          call: { ...row.call, ltp, flash: ltp > row.call.ltp ? 'green' : 'red' },
        };
      }
      if (row.put.token === token) {
        return {
          ...row,
          put: { ...row.put, ltp, flash: ltp > row.put.ltp ? 'green' : 'red' },
        };
      }
      return row;
    });

    set({ optionChain: { ...optionChain, chain: updatedChain } });
  },

  clearFlash: (token) => {
    const { optionChain } = get();
    if (!optionChain) return;

    const updatedChain = optionChain.chain.map((row) => {
      if (row.call.token === token) {
        return { ...row, call: { ...row.call, flash: null } };
      }
      if (row.put.token === token) {
        return { ...row, put: { ...row.put, flash: null } };
      }
      return row;
    });

    set({ optionChain: { ...optionChain, chain: updatedChain } });
  },
}));
