<template>
  <div class="overlay-backdrop" @click.self="router.push('/')">
    <div class="panel-card">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">Sign In to Canary-Trap</h2>
          <p class="panel-subtitle">Authenticate via HttpOnly session cookie to access RRTA Office vault nodes.</p>
        </div>
        <button class="dock-btn" @click="router.push('/')">Close</button>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="login-email">Email Address</label>
          <input id="login-email" v-model.trim="email" type="email" class="form-input" placeholder="admin@canary.local" required />
        </div>

        <div class="form-group">
          <label for="login-pass">Password</label>
          <input id="login-pass" v-model="password" type="password" class="form-input" placeholder="••••••••" required />
        </div>

        <div style="display: flex; gap: 10px; margin-top: 18px;">
          <button type="submit" class="dock-btn primary" style="flex: 1;" :disabled="loading">
            {{ loading ? 'Authenticating...' : 'Sign In' }}
          </button>
          <button type="button" class="dock-btn" @click="router.push('/register')">Create Account</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, fetchCurrentUser } from '../api/client.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.value, password: password.value }),
    })
    await fetchCurrentUser()
    router.push('/vault')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
