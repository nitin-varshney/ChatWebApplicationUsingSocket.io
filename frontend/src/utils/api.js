/**
 * API Utility
 * Handles all HTTP requests to the backend API
 */

import axios from 'axios';

// Base URL for API requests
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Add token to request headers
 * Called before each request to include JWT token
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Handle response errors
 * Automatically logout if token is invalid
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Authentication API calls
 */
export const authAPI = {
  // Register new user
  register: (userData) => api.post('/auth/register', userData),

  // Login user
  login: (credentials) => api.post('/auth/login', credentials),

  // Get current user
  getMe: () => api.get('/auth/me'),
};

/**
 * User API calls
 */
export const userAPI = {
  // Get all users
  getAllUsers: () => api.get('/users'),
};

/**
 * Message API calls
 */
export const messageAPI = {
  // Get chat history with a specific user
  getMessages: (userId) => api.get(`/messages/${userId}`),
};

export default api;


