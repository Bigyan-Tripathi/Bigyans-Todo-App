import axios from 'axios';

// Single Axios instance for the whole app. All requests go through /api (Vite proxies to Express).
const api = axios.create({ baseURL: '/api' });

// The JWT is kept in memory only (a module variable) — never in localStorage.
let authToken = null;
let onUnauthorized = null;

export const setAuthToken = (token) => {
  authToken = token || null;
};

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// Automatically attach the Authorization: Bearer header to every request.
api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// A 401 on a protected endpoint means the token is expired or invalid -> log the user out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthCall = url.startsWith('/auth/login') || url.startsWith('/auth/signup');
    if (status === 401 && !isAuthCall && onUnauthorized) {
      onUnauthorized(error.response?.data?.message);
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';

export default api;
