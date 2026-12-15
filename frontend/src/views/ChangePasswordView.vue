<template>
  <div class="overlay-backdrop" @click.self="router.push('/')">
    <div class="panel-card">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">Change Password</h2>
          <p class="panel-subtitle">Update credentials for {{ store.user?.email || 'active session' }}.</p>
        </div>
        <button class="dock-btn" @click="router.push('/')">Close</button>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>
      <div v-if="success" class="success-box">{{ success }}</div>

      <form @submit.prevent="handleChangePassword">
        <div class="form-group">
          <label for="cur-pass">Current Password</label>
          <input id="cur-pass" v-model="currentPassword" type="password" class="form-input" required />
        </div>

        <div class="form-group">
          <label for="new-pass">New Password (min 8 characters)</label>
          <input id="new-pass" v-model="newPassword" type="password" minlength="8" maxlength="72" class="form-input" required />
        </div>

        <div class="form-group">
          <label for="confirm-pass">Confirm New Password</label>
          <input id="confirm-pass" v-model="confirmPassword" type="password" minlength="8" maxlength="72" class="form-input" required />
        </div>

        <button type="submit" class="dock-btn primary" style="width: 100%; margin-top: 8px;" :disabled="loading">
          {{ loading ? 'Updating...' : 'Update Password' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, store } from '../api/client.js'

const router = useRouter()
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

async function handleChangePassword() {
  error.value = ''
  success.value = ''
  if (newPassword.value !== confirmPassword.value) {
    error.value = 'New passwords do not match.'
    return
  }
  loading.value = true
  try {
    await apiFetch('/api/v1/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword.value,
        new_password: newPassword.value,
      }),
    })
    success.value = 'Password changed successfully.'
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
