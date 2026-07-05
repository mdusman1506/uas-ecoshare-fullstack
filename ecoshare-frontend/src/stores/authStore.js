import { defineStore } from 'pinia';
import apiClient from '../utils/axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    isOwner: (state) => state.user?.role === 'owner',
    isRenter: (state) => state.user?.role === 'renter',
  },
  actions: {
    async login(email, password) {
      try {
        const response = await apiClient.post('/auth/login', { email, password });
        this.token = response.data.token;
        
        // Decode token to get user info, or assume backend returns user data
        // According to common practices, we might need to parse JWT or rely on response.data.user
        // Assuming backend returns { token, role } or similar in response.data.
        // Let's decode basic JWT info since backend sets it in token payload: id, email, role.
        const base64Url = this.token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const decoded = JSON.parse(jsonPayload);
        this.user = {
          id: decoded.id,
          role: decoded.role
        };
        
        window.dispatchEvent(new CustomEvent('show-toast', {
          detail: { message: 'Login berhasil!', type: 'success' }
        }));
        return true;
      } catch (error) {
        throw error;
      }
    },
    async register(name, email, password, role) {
        try {
            await apiClient.post('/auth/register', { name, email, password, role });
            window.dispatchEvent(new CustomEvent('show-toast', {
              detail: { message: 'Registrasi berhasil! Silakan login.', type: 'success' }
            }));
            return true;
        } catch (error) {
            throw error;
        }
    },
    logout() {
      this.user = null;
      this.token = null;
      // Optional redirect here or in component
    },
  },
  persist: true, // Requires pinia-plugin-persistedstate
});
