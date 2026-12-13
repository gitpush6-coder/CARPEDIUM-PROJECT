import apiClient from '../../../services/apiClient.js';

export const authService = {
  async register(payload) {
    const response = await apiClient.post('/auth/register', payload);
    return response.data;
  },

  async login(payload) {
    const response = await apiClient.post('/auth/login', payload);
    return response.data;
  },

  async logout() {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  async forgotPassword(email) {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword({ token, password }) {
    const response = await apiClient.post('/auth/reset-password', { token, password });
    return response.data;
  },
};
