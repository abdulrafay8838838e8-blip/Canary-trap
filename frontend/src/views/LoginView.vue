<template>
  <DialogBox title="Sign in" intro="Sign in to open the vault. Admins also see alerts.">
    <form @submit.prevent="submit">
      <p v-if="route.query.new" class="notice">Account created. Sign in to continue.</p>
      <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>
      <FormField v-model="email" label="Email" type="email" autocomplete="username" required />
      <FormField v-model="password" label="Password" type="password" autocomplete="current-password" required />
      <div class="form-end">
        <button type="submit" class="btn btn-main" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
        <RouterLink class="link" to="/register">Create an account</RouterLink>
      </div>
    </form>
  </DialogBox>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiFetch, fetchCurrentUser } from '../api/client.js'
import DialogBox from '../ui/DialogBox.vue'
import FormField from '../ui/FormField.vue'
import { useSubmit } from '../ui/useSubmit.js'

const router = useRouter()
const route = useRoute()
const email = ref('')
const password = ref('')

const { busy, error, submit } = useSubmit(async () => {
  await apiFetch('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email: email.value.trim(), password: password.value }) })
  await fetchCurrentUser()
  router.push('/vault')
})
</script>
