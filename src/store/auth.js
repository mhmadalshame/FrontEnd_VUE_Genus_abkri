import { defineStore } from 'pinia';
import api from '../services/api';
import { useRouter } from 'vue-router';

const router = useRouter();


export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    loading: false,
    error: null,
    token: localStorage.getItem('token') || null,
  }),

  actions: {
    async register(data) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.post('/api/register', data);
        await this.login(data);
      } catch (err) {
        this.error = err.response?.data?.message || 'Register failed';
      } finally {
        this.loading = false;
      }
    },

    async login(data) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.post('/api/login', data);
        const token = response.data.access_token;

        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] =`Bearer ${token}`;
        this.token = token;

        await this.getUser();
        router.push('/');
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed';
      } finally {
        this.loading = false;
      }
    },

    async getUser() {
      if (!this.token) return;

      try {
        api.defaults.headers.common['Authorization'] =`Bearer ${this.token}`;
        const response = await api.get('/api/user');
        this.user = response.data;
      } catch (err) {
        this.user = null;
        this.error = 'Unauthorized';
      }
    },

    async logout() {
      try {
        await api.post('/api/logout'); // التوكن موجود في الهيدر تلقائياً
      } catch (_) {
        // لو فيه خطأ ما نوقف
      }
    
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      this.token = null;
      this.user = null;
     
   
    }
  },
});