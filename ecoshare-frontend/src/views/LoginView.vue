<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const email = ref('');
const password = ref('');
const loading = ref(false);
const router = useRouter();
const authStore = useAuthStore();

const handleLogin = async () => {
  if (!email.value || !password.value) {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Email dan password harus diisi', type: 'error' }}));
    return;
  }
  
  loading.value = true;
  try {
    await authStore.login(email.value, password.value);
    
    // Redirect based on role
    if (authStore.user?.role === 'owner') {
      router.push('/owner/dashboard');
    } else {
      router.push('/renter/dashboard');
    }
  } catch (err) {
    // Error is handled by axios interceptor
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-wrapper">
    <div class="glass-card auth-card">
      <div class="brand">
        <span class="icon">🌱</span>
        <h1>Eco-Share</h1>
      </div>
      <h2>Selamat Datang Kembali</h2>
      <p class="subtitle">Masuk ke akun Anda untuk melanjutkan</p>
      
      <form @submit.prevent="handleLogin" class="auth-form mt-4" autocomplete="off">
        <div class="form-group">
          <label>Email</label>
          <input type="email" v-model="email" class="form-control" placeholder="nama@email.com" autocomplete="off" />
        </div>
        
        <div class="form-group">
          <label>Password</label>
          <input type="password" v-model="password" class="form-control" placeholder="••••••••" autocomplete="new-password" />
        </div>
        
        <button type="submit" class="btn btn-primary btn-block mt-4" :disabled="loading">
          <span v-if="loading">Memuat...</span>
          <span v-else>Masuk</span>
        </button>
      </form>
      
      <div class="auth-footer">
        Belum punya akun? <router-link to="/register">Daftar sekarang</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 1rem;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  text-align: center;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 2rem;
}

.brand .icon {
  font-size: 2.5rem;
}

.brand h1 {
  font-size: 2rem;
  color: var(--primary-color);
}

h2 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-muted);
  margin-bottom: 2rem;
}

.auth-form {
  text-align: left;
}

.auth-footer {
  margin-top: 2rem;
  font-size: 0.95rem;
  color: var(--text-muted);
}

.auth-footer a {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.auth-footer a:hover {
  color: var(--primary-hover);
}
</style>
