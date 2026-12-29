import axios from 'axios';
import { appConfig } from '../config/env.js';
import { getOrCreateGuestId } from '../utils/guestSession.js';

const apiClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  withCredentials: true,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

apiClient.interceptors.request.use((config) => {
  config.headers['x-guest-id'] = getOrCreateGuestId();
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = String(error?.config?.url || '');
    const isAuthAttempt =
      url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/me');
    if (status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler(error);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
