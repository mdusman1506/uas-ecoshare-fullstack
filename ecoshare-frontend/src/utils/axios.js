import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    // Add token to headers if it exists
    const authStore = useAuthStore();
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Unified error handling
    const errorMessage = error.response?.data?.message || error.message || 'Terjadi kesalahan pada server';
    
    // We can dispatch a global event or store mutation for the toast notification
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: errorMessage, type: 'error' }
    }));

    if (error.response?.status === 401) {
      // Handle unauthorized (e.g., token expired)
      const authStore = useAuthStore();
      authStore.logout();
    }

    return Promise.reject(error);
  }
);

export default apiClient;
