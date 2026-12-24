<template>
  <DialogBox title="Create an account" intro="The first account on a new server becomes the admin. Everyone after that is a normal user.">
    <form @submit.prevent="submit">
      <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>
      <FormField v-model="email" label="Email" type="email" autocomplete="username" required />
      <FormField v-model="password" label="Password" hint="At least 8 characters." type="password" autocomplete="new-password" minlength="8" maxlength="72" required />
      <FormField v-model="phone" label="Phone (optional)" hint="Stored encrypted." type="tel" autocomplete="tel" maxlength="30" />
      <div class="form-end">
        <button type="submit" class="btn btn-main" :disabled="busy">{{ busy ? 'Creating…' : 'Create account' }}</button>
        <RouterLink class="link" to="/login">I already have an account</RouterLink>
      </div>
    </form>
  </DialogBox>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch } from '../api/client.js'
import DialogBox from '../ui/DialogBox.vue'
import FormField from '../ui/FormField.vue'
import { useSubmit } from '../ui/useSubmit.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const phone = ref('')

const { busy, error, submit } = useSubmit(async () => {
  const body = { email: email.value.trim(), password: password.value }
  if (phone.value.trim()) body.phone = phone.value.trim()
  await apiFetch('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(body) })
  router.push({ path: '/login', query: { new: 1 } })
})
</script>
