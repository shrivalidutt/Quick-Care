import { create } from 'zustand';
import { authService } from '../services/authService';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('quickcare_token'),
  isLoading: true,
  isAuthenticated: false,

  // Initialize auth state on app load
  initialize: async () => {
    const token = localStorage.getItem('quickcare_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null });
      return;
    }
    try {
      const { data } = await authService.getMe();
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        token,
      });
    } catch {
      localStorage.removeItem('quickcare_token');
      localStorage.removeItem('quickcare_refresh_token');
      set({ user: null, isAuthenticated: false, isLoading: false, token: null });
    }
  },

  login: async (credentials) => {
    const { data } = await authService.login(credentials);
    localStorage.setItem('quickcare_token', data.token);
    localStorage.setItem('quickcare_refresh_token', data.refreshToken);
    set({
      user: data.user,
      token: data.token,
      isAuthenticated: true,
    });
    return data;
  },

  register: async (userData) => {
    const { data } = await authService.register(userData);
    localStorage.setItem('quickcare_token', data.token);
    localStorage.setItem('quickcare_refresh_token', data.refreshToken);
    set({
      user: data.user,
      token: data.token,
      isAuthenticated: true,
    });
    return data;
  },

  logout: () => {
    localStorage.removeItem('quickcare_token');
    localStorage.removeItem('quickcare_refresh_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  isAdmin: () => get().user?.role === 'admin',
}));

export default useAuthStore;
