import axios from 'axios';
import { io } from 'socket.io-client';
import { handleLocalRequest } from './localBackend';

const configuredApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');

export const HAS_REMOTE_BACKEND = Boolean(configuredApiUrl);

const baseURL = configuredApiUrl
  ? (configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`)
  : '/api';

export const SOCKET_URL = (
  configuredSocketUrl ||
  configuredApiUrl.replace(/\/api$/, '')
).replace(/\/+$/, '');

export function createSocketConnection() {
  if (SOCKET_URL) {
    return io(SOCKET_URL);
  }
  return {
    on() {},
    off() {},
    emit() {},
    disconnect() {},
  };
}

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  },
  ...(HAS_REMOTE_BACKEND ? {} : { adapter: handleLocalRequest })
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
