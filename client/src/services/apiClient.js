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

apiClient.interceptors.request.use((config) => {
  config.headers['x-guest-id'] = getOrCreateGuestId();
  return config;
});

export default apiClient;
