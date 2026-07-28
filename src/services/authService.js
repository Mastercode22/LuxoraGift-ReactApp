import { api } from './api';

const TOKEN_KEY = 'luxora_token';

export const authService = {
  register: async (userData) => {
    const res = await api.post('auth/register', {
      name: userData.fullName || userData.name,
      email: userData.email,
      password: userData.password,
    });
    if (res.data?.token) {
      localStorage.setItem(TOKEN_KEY, res.data.token);
    }
    return res.data?.user || null;
  },

  login: async (email, password) => {
    const res = await api.post('auth/login', { email, password });
    if (res.data?.token) {
      localStorage.setItem(TOKEN_KEY, res.data.token);
    }
    return res.data?.user || null;
  },

  logout: async () => {
    localStorage.removeItem(TOKEN_KEY);
  },

  getCurrentUser: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      const res = await api.get('auth/me');
      return res.data || null;
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  getToken: () => localStorage.getItem(TOKEN_KEY),

  updateProfile: async (data) => {
    const res = await api.put('auth/profile', data);
    return res.data || null;
  },
};
