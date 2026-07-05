import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/',
      component: () => import('../layouts/DashboardLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: 'renter/dashboard',
          name: 'renter-dashboard',
          component: () => import('../views/RenterDashboard.vue'),
          meta: { role: 'renter' }
        },
        {
          path: 'owner/dashboard',
          name: 'owner-dashboard',
          component: () => import('../views/OwnerDashboard.vue'),
          meta: { role: 'owner' }
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('../views/ProfileView.vue')
        }
      ]
    }
  ]
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const userRole = authStore.user?.role;

  // Proteksi rute yang butuh auth
  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'login' });
  } 
  // Proteksi rute guest (login/register) agar tidak bisa diakses jika sudah login
  else if (to.meta.requiresGuest && isAuthenticated) {
    if (userRole === 'renter') next({ name: 'renter-dashboard' });
    else if (userRole === 'owner') next({ name: 'owner-dashboard' });
    else next('/');
  } 
  // Proteksi role
  else if (to.meta.role && to.meta.role !== userRole) {
    // Jika role tidak sesuai
    if (userRole === 'renter') next({ name: 'renter-dashboard' });
    else if (userRole === 'owner') next({ name: 'owner-dashboard' });
    else next({ name: 'login' });
  } 
  else {
    next();
  }
});

export default router;
