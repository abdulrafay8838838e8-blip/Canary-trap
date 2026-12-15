import { createRouter, createWebHistory } from 'vue-router'
import { fetchCurrentUser, store } from '../api/client.js'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ChangePasswordView from '../views/ChangePasswordView.vue'
import VaultListView from '../views/VaultListView.vue'
import VaultCreateView from '../views/VaultCreateView.vue'
import AlertsView from '../views/AlertsView.vue'

// Root route renders no modal overlay so the interactive 3D world is unobstructed
const SceneHomeView = { render: () => null }

const routes = [
  { path: '/', name: 'home', component: SceneHomeView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/change-password', name: 'change-password', component: ChangePasswordView, meta: { requiresAuth: true } },
  { path: '/vault', name: 'vault', component: VaultListView, meta: { requiresAuth: true } },
  { path: '/vault/new', name: 'vault-new', component: VaultCreateView, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/alerts', name: 'alerts', component: AlertsView, meta: { requiresAuth: true, requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (!store.authChecked) {
    await fetchCurrentUser()
  }
  if (to.meta.requiresAuth && !store.user) {
    return '/login'
  }
  if (to.meta.requiresAdmin && store.user?.role !== 'admin') {
    return '/vault'
  }
  return true
})

export default router
