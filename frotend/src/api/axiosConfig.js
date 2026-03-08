import axios from 'axios';

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ||
  (process.env.NODE_ENV === 'development'
    ? '/api'
    : 'http://localhost:8080/api');

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token in headers
axiosInstance.interceptors.request.use(
  (config) => {
    const loggedUser = localStorage.getItem('loggedUser');
    if (loggedUser) {
      try {
        const user = JSON.parse(loggedUser);
        if (user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (error) {
        console.error('Error parsing loggedUser from localStorage', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized
      // Redirect only when a logged-in session existed (token was sent).
      // This prevents guests from getting forced off public pages.
      let hadToken = false;
      try {
        const loggedUser = localStorage.getItem('loggedUser');
        if (loggedUser) {
          const user = JSON.parse(loggedUser);
          hadToken = Boolean(user?.token);
        }
      } catch (e) {
        // ignore
      }

      const authHeader = error.config?.headers?.Authorization;
      if (hadToken || authHeader) {
        localStorage.removeItem('loggedUser');
        localStorage.removeItem('role');
        window.location.href = '/user-login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
