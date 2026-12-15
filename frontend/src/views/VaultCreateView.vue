<template>
  <div class="overlay-backdrop" @click.self="router.push('/vault')">
    <div class="panel-card">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">Provision Vault Record</h2>
          <p class="panel-subtitle">Store an encrypted secret or arm a Canary decoy inside RRTA Office (192.168.1.20).</p>
        </div>
        <button class="dock-btn" @click="router.push('/vault')">Close</button>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>

      <form @submit.prevent="handleCreate">
        <div class="form-group">
          <label for="rec-title">1. Record Title</label>
          <input id="rec-title" v-model.trim="title" type="text" class="form-input" placeholder="e.g., RRTA Core Database Credentials" required />
        </div>

        <div class="form-group">
          <label for="rec-class">2. Asset Classification</label>
          <select id="rec-class" v-model="classification" class="form-input">
            <option value="CONFIDENTIAL">CONFIDENTIAL — Infrastructure Key</option>
            <option value="RESTRICTED">RESTRICTED — Financial / Wallet Seed</option>
            <option value="INTERNAL">INTERNAL — Service Token</option>
          </select>
        </div>

        <div class="form-group">
          <label for="rec-content">3. Encrypted Secret Payload</label>
          <textarea id="rec-content" v-model.trim="content" class="form-textarea" placeholder="DB_PASS=rrta_lahore_2026_secret" required></textarea>
        </div>

        <div class="form-group">
          <label class="checkbox-row" for="rec-decoy">
            <input id="rec-decoy" v-model="isDecoy" type="checkbox" />
            <span>
              <strong>4. Arm as Canary Decoy Trap</strong>
              <small style="display: block; color: var(--text-secondary);">
                Triggers silent intrusion alert and 3D RRTA Office lockdown when accessed.
              </small>
            </span>
          </label>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 18px;">
          <button type="submit" class="dock-btn primary" style="flex: 1;" :disabled="loading">
            {{ loading ? 'Encrypting & Saving...' : 'Save to Vault' }}
          </button>
          <button type="button" class="dock-btn" @click="router.push('/vault')">Cancel</button>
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
const title = ref('')
const classification = ref('CONFIDENTIAL')
const content = ref('')
const isDecoy = ref(false)
const error = ref('')
const loading = ref(false)

async function handleCreate() {
  error.value = ''
  loading.value = true
  try {
    await apiFetch('/api/v1/vault/items', {
      method: 'POST',
      body: JSON.stringify({
        title: `[${classification.value}] ${title.value}`,
        content: content.value,
        is_decoy: isDecoy.value,
      }),
    })
    router.push('/vault')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
