<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const userRole = computed(() => authStore.user?.role || '');

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const navigation = computed(() => {
  if (userRole.value === 'owner') {
    return [
      { name: 'Dashboard', path: '/owner/dashboard', icon: '👑' },
      { name: 'Pengaturan Profil', path: '/profile', icon: '⚙️' }
    ];
  } else {
    return [
      { name: 'Katalog Barang', path: '/renter/dashboard', icon: '🌿' },
      { name: 'Pengaturan Profil', path: '/profile', icon: '⚙️' }
    ];
  }
});

const pageTitle = computed(() => {
  const currentNav = navigation.value.find(n => n.path === route.path);
  return currentNav ? currentNav.name : 'Dashboard';
});
</script>

<template>
  <div class="app-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="logo-icon">✨</span>
        <span class="logo-text">Eco-Share</span>
      </div>
      
      <nav class="sidebar-nav">
        <router-link 
          v-for="nav in navigation" 
          :key="nav.path" 
          :to="nav.path" 
          class="nav-item"
          :class="{ active: route.path === nav.path }"
        >
          <span class="nav-icon">{{ nav.icon }}</span>
          {{ nav.name }}
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <button @click="handleLogout" class="btn-logout">
          <span class="nav-icon">🚪</span> Logout
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="main-wrapper">
      <!-- Top Navbar -->
      <header class="topbar glass-card">
        <div class="page-title">
          <h2>{{ pageTitle }}</h2>
        </div>
        <div class="user-profile" @click="router.push('/profile')" title="Lihat Profil">
          <div class="user-info">
            <span class="user-name">{{ authStore.user?.name || 'User' }}</span>
            <span class="user-role">{{ userRole.toUpperCase() }}</span>
          </div>
          <div class="avatar-mini">
            <img v-if="authStore.user?.avatar_url" :src="`http://localhost:3000${authStore.user.avatar_url}`" />
            <div v-else class="avatar-placeholder">{{ authStore.user?.name?.charAt(0).toUpperCase() || 'U' }}</div>
          </div>
        </div>
      </header>

      <!-- Page Content (Router View) -->
      <main class="content-area">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f4f7fe;
  font-family: 'Inter', sans-serif;
}

/* Sidebar Styles */
.sidebar {
  width: 260px;
  background: white;
  box-shadow: 4px 0 24px rgba(0,0,0,0.02);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 1000;
}

.sidebar-header {
  padding: 2rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.sidebar-header .logo-icon {
  font-size: 1.8rem;
}

.sidebar-header .logo-text {
  font-size: 1.4rem;
  font-weight: 800;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sidebar-nav {
  padding: 1.5rem 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  color: var(--text-muted);
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.nav-item:hover {
  background: rgba(16, 185, 129, 0.05);
  color: var(--primary-color);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1));
  color: var(--primary-color);
  box-shadow: inset 3px 0 0 var(--primary-color);
}

.nav-icon {
  font-size: 1.2rem;
}

.sidebar-footer {
  padding: 1.5rem;
  border-top: 1px solid rgba(0,0,0,0.05);
}

.btn-logout {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #fff0f0;
  color: #ef4444;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: #ef4444;
  color: white;
}

/* Main Content Styles */
.main-wrapper {
  flex: 1;
  margin-left: 260px; /* Offset for sidebar */
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 99;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.page-title h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-color);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 50px;
  transition: background 0.2s;
}

.user-profile:hover {
  background: rgba(0,0,0,0.03);
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.user-name {
  font-weight: 700;
  color: var(--text-color);
  font-size: 0.95rem;
}

.user-role {
  font-size: 0.75rem;
  color: var(--primary-color);
  font-weight: 800;
  letter-spacing: 0.5px;
}

.avatar-mini {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #10b981, #059669);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
}

.avatar-mini img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  color: white;
  font-size: 1.2rem;
  font-weight: 700;
}

.content-area {
  padding: 2rem;
  flex: 1;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }
  .main-wrapper {
    margin-left: 0;
  }
}
</style>
