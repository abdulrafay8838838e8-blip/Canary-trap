<template>
  <DialogBox title="Your account" :intro="`${store.user?.email}, ${store.user?.role === 'admin' ? 'admin' : 'normal user'}`">
    <form @submit.prevent="submit">
      <h3 class="list-title">Change password</h3>
      <p v-if="done" class="notice notice-good" role="status">Password changed. Use the new one next time you sign in.</p>
      <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>
      <FormField v-model="current" label="Current password" type="password" autocomplete="current-password" required />
      <FormField v-model="next" label="New password" hint="At least 8 characters." type="password" autocomplete="new-password" minlength="8" maxlength="72" required />
      <FormField v-model="again" label="New password again" type="password" autocomplete="new-password" required />
      <div class="form-end">
        <button type="submit" class="btn btn-main" :disabled="busy">{{ busy ? 'Changing…' : 'Change password' }}</button>
        <button type="button" class="btn" @click="signOut">Sign out</button>
      </div>
    </form>
  </DialogBox>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch } from '../api/client.js'
import { store } from '../store.js'
import DialogBox from '../ui/DialogBox.vue'
import FormField from '../ui/FormField.vue'
import { useSubmit } from '../ui/useSubmit.js'

const router = useRouter()
const current = ref('')
const next = ref('')
const again = ref('')
const done = ref(false)

const { busy, error, submit } = useSubmit(async () => {
  done.value = false
  if (next.value !== again.value) throw new Error('The two new passwords don’t match. Type them again.')
  await apiFetch('/api/v1/auth/change-password', {
    method: 'POST', body: JSON.stringify({ current_password: current.value, new_password: next.value }),
  })
  done.value = true
  current.value = next.value = again.value = ''
})

async function signOut() {
  try {
    await apiFetch('/api/v1/auth/logout', { method: 'POST' })
  } catch (err) {
    error.value = `You are still signed in. ${err.message}`
    return
  }
  store.user = null
  router.push('/')
}
</script>
