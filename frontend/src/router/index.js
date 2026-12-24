import { createRouter, createWebHistory } from 'vue-router'
import { fetchCurrentUser } from '../api/client.js'
import { store } from '../store.js'

const routes = [
  { path: '/', component: { render: () => null } },
  { path: '/how-it-works', component: () => import('../views/HowView.vue') },
  { path: '/login', component: () => import('../views/LoginView.vue') },
  { path: '/register', component: () => import('../views/RegisterView.vue') },
  { path: '/account', alias: '/change-password', component: () => import('../views/AccountView.vue'), meta: { user: true } },
  { path: '/vault', component: () => import('../views/VaultListView.vue'), meta: { user: true } },
  { path: '/vault/new', component: () => import('../views/VaultCreateView.vue'), meta: { user: true, admin: true } },
  { path: '/alerts', component: () => import('../views/AlertsView.vue'), meta: { user: true, admin: true } },
  { path: '/:rest(.*)', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(async (to) => {
  if (!to.meta.user) return true
  if (!store.authChecked) await fetchCurrentUser()
  if (!store.user) return '/login'
  if (to.meta.admin && store.user.role !== 'admin') return '/vault'
  return true
})

export default router
