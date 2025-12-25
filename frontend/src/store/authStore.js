import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          // TEMPORARY: Bypass API for UI testing (remove when Supabase is added)
          const tempUser = {
            id: `temp-${Date.now()}`,
            email,
            name: email.split('@')[0],
            virtualBalance: 1000000,
            brokerConnected: false,
          };
          const tempToken = `temp-token-${Date.now()}`;
          set({ user: tempUser, token: tempToken, isAuthenticated: true, isLoading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${tempToken}`;
          console.log('⚠️ TEMPORARY MODE: Using mock authentication. Replace with Supabase.');
          return { success: true };
          
          // Original code (commented for now)
          // const response = await api.post('/auth/login', { email, password });
          // const { user, token } = response.data.data;
          // set({ user, token, isAuthenticated: true, isLoading: false });
          // api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // return { success: true };
        } catch (error) {
          const message = error.response?.data?.error || 'Login failed';
          set({ error: message, isLoading: false });
          return { success: false, error: message };
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          // TEMPORARY: Bypass API for UI testing (remove when Supabase is added)
          const tempUser = {
            id: `temp-${Date.now()}`,
            email,
            name,
            virtualBalance: 1000000,
            brokerConnected: false,
          };
          const tempToken = `temp-token-${Date.now()}`;
          set({ user: tempUser, token: tempToken, isAuthenticated: true, isLoading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${tempToken}`;
          console.log('⚠️ TEMPORARY MODE: Using mock authentication. Replace with Supabase.');
          return { success: true };
          
          // Original code (commented for now)
          // const response = await api.post('/auth/register', { name, email, password });
          // const { user, token } = response.data.data;
          // set({ user, token, isAuthenticated: true, isLoading: false });
          // api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // return { success: true };
        } catch (error) {
          const message = error.response?.data?.error || 'Registration failed';
          set({ error: message, isLoading: false });
          return { success: false, error: message };
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        delete api.defaults.headers.common['Authorization'];
      },

      updateProfile: async (data) => {
        try {
          const response = await api.put('/auth/profile', data);
          set({ user: { ...get().user, ...response.data.data } });
          return { success: true };
        } catch (error) {
          return { success: false, error: error.response?.data?.error };
        }
      },

      initializeAuth: () => {
        const { token } = get();
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      },
    }),
    {
      name: 'tradeshield-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
