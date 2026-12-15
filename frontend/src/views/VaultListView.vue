<template>
  <div class="overlay-backdrop" @click.self="router.push('/')">
    <div class="panel-card wide">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">RRTA Office Vault Records</h2>
          <p class="panel-subtitle">
            Signed in as <strong>{{ store.user?.email }}</strong> ({{ store.user?.role }}).
            Opening a decoy record triggers the 3D infiltration alert.
          </p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button v-if="store.user?.role === 'admin'" class="dock-btn primary" @click="router.push('/vault/new')">+ New Record</button>
          <button class="dock-btn" @click="router.push('/')">Back to 3D</button>
        </div>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>

      <div v-if="decryptedItem" class="success-box" style="margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong>Decrypted Payload — {{ decryptedItem.title }}</strong>
          <button class="dock-btn" style="padding: 4px 9px; font-size: 12px;" @click="decryptedItem = null">Hide</button>
        </div>
        <pre style="margin-top: 8px; font-family: var(--font-mono); font-size: 12.5px; white-space: pre-wrap;">{{ decryptedItem.content }}</pre>
      </div>

      <div class="scroll-body">
        <p v-if="loading" style="color: var(--text-secondary); padding: 12px 0;">Loading encrypted vault records...</p>
        <p v-else-if="items.length === 0" style="color: var(--text-secondary); padding: 12px 0;">
          No vault records stored yet. {{ store.user?.role === 'admin' ? 'Click "+ New Record" to create one.' : 'Ask an Admin to provision vault records.' }}
        </p>

        <table v-else class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th v-if="store.user?.role === 'admin'">Classification</th>
              <th>Created</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td style="font-family: var(--font-mono);">#{{ item.id }}</td>
              <td><strong>{{ item.title }}</strong></td>
              <td v-if="store.user?.role === 'admin'">
                <span :class="item.is_decoy ? 'badge badge-decoy' : 'badge badge-safe'">
                  {{ item.is_decoy ? 'CANARY DECOY' : 'REAL SECRET' }}
                </span>
              </td>
              <td style="color: var(--text-secondary); font-size: 12px;">{{ formatTime(item.created_at) }}</td>
              <td style="text-align: right;">
                <button
                  class="dock-btn"
                  style="padding: 6px 11px; font-size: 12px;"
                  :disabled="openingId === item.id"
                  @click="openRecord(item)"
                >
                  {{ openingId === item.id ? 'Decrypting...' : 'Access & Simulate' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, store, triggerSimulationSequence } from '../api/client.js'

const router = useRouter()
const items = ref([])
const loading = ref(true)
const error = ref('')
const openingId = ref(null)
const decryptedItem = ref(null)

function formatTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString()
}

async function loadItems() {
  loading.value = true
  error.value = ''
  try {
    const endpoint = store.user?.role === 'admin' ? '/api/v1/vault/admin/items' : '/api/v1/vault/items'
    const res = await apiFetch(endpoint)
    items.value = res.data || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

async function openRecord(item) {
  openingId.value = item.id
  error.value = ''
  try {
    const res = await apiFetch(`/api/v1/vault/items/${item.id}`)
    decryptedItem.value = res.data

    // Check if an alert was newly logged (for admins) or inferred from item.is_decoy
    let isDecoy = Boolean(item.is_decoy)
    let latestAlert = null
    if (store.user?.role === 'admin') {
      const alertRes = await apiFetch('/api/v1/admin/alerts')
      const alerts = alertRes.data || []
      if (alerts.length > 0 && alerts[0].item_id === item.id) {
        isDecoy = true
        latestAlert = alerts[0]
        store.lastSeenAlertId = latestAlert.id
      }
    }

    router.push('/')
    triggerSimulationSequence({
      targetLabel: item.title,
      isDecoyAttack: isDecoy,
      alertRecord: latestAlert,
    })
  } catch (err) {
    error.value = err.message
  } finally {
    openingId.value = null
  }
}

onMounted(loadItems)
</script>
