<template>
  <div class="overlay-backdrop" @click.self="router.push('/')">
    <div class="panel-card">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">Register Operator</h2>
          <p class="panel-subtitle">First registered account is provisioned as Admin; subsequent accounts receive User RBAC.</p>
        </div>
        <button class="dock-btn" @click="router.push('/')">Close</button>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>
      <div v-if="success" class="success-box">{{ success }}</div>

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="reg-email">Email Address</label>
          <input id="reg-email" v-model.trim="email" type="email" class="form-input" placeholder="operator@rrta.local" required />
        </div>

        <div class="form-group">
          <label for="reg-pass">Password (min 8 characters)</label>
          <input id="reg-pass" v-model="password" type="password" minlength="8" maxlength="72" class="form-input" placeholder="StrongPass123" required />
        </div>

        <div class="form-group">
          <label for="reg-phone">Alert Phone Number (Optional, Fernet-encrypted at rest)</label>
          <input id="reg-phone" v-model.trim="phone" type="text" class="form-input" placeholder="+923001234567" />
        </div>

        <div style="display: flex; gap: 10px; margin-top: 18px;">
          <button type="submit" class="dock-btn primary" style="flex: 1;" :disabled="loading">
            {{ loading ? 'Registering...' : 'Register Account' }}
          </button>
          <button type="button" class="dock-btn" @click="router.push('/login')">Sign In Instead</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch } from '../api/client.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const phone = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

async function handleRegister() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    const body = { email: email.value, password: password.value }
    if (phone.value) body.phone = phone.value
    const res = await apiFetch('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    success.value = `Account created (${res.data.role}). Redirecting to sign in...`
    setTimeout(() => router.push('/login'), 900)
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
