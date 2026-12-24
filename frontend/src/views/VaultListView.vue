<template>
  <DialogBox title="Vault" :intro="isAdmin ? 'Every record, with its decoys marked. Normal users see the same list without the marks.' : 'Records shared with you. Every time one is opened, it is logged.'" wide>
    <div class="toolbar">
      <span class="muted">{{ items.length }} {{ items.length === 1 ? 'record' : 'records' }}</span>
      <RouterLink v-if="isAdmin" class="btn btn-main" to="/vault/new">New record</RouterLink>
    </div>
    <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>
    <p v-if="loading" class="muted">Loading records…</p>
    <p v-else-if="!items.length && !error" class="empty">{{ isAdmin ? 'The vault is empty. Add a real secret first, then hide a decoy beside it.' : 'There are no records yet. An admin can add them.' }}</p>
    <ul v-else class="records">
      <li v-for="item in items" :key="item.id">
        <div class="record">
          <div class="record-name">
            <strong>{{ split(item.title).name }}</strong>
            <span class="muted">{{ [split(item.title).label, `added ${date(item.created_at)}`].filter(Boolean).join(', ') }}</span>
          </div>
          <span v-if="isAdmin" class="tag" :class="item.is_decoy ? 'tag-decoy' : 'tag-plain'"><BirdIcon v-if="item.is_decoy" />{{ item.is_decoy ? 'Decoy' : 'Real secret' }}</span>
          <button type="button" class="btn" :aria-expanded="opened?.id === item.id" :disabled="busyId === item.id" @click="toggle(item)">
            {{ busyId === item.id ? 'Opening…' : opened?.id === item.id ? 'Close' : 'Open' }}
          </button>
        </div>
        <div v-if="opened?.id === item.id" class="record-open">
          <pre>{{ opened.content }}</pre>
          <div v-if="alert" class="notice notice-alarm" role="alert">
            <p><strong>That was a decoy.</strong> The server recorded alert #{{ alert.id }} from <code>{{ alert.client_ip }}</code> ({{ alert.origin }}).</p>
            <button type="button" class="btn" @click="watchIt">Watch it on the map</button>
          </div>
        </div>
      </li>
    </ul>
  </DialogBox>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, fetchAlerts } from '../api/client.js'
import { playAlert } from '../live.js'
import { store } from '../store.js'
import BirdIcon from '../ui/BirdIcon.vue'
import DialogBox from '../ui/DialogBox.vue'
import { date } from '../ui/format.js'

const router = useRouter()
const isAdmin = computed(() => store.user?.role === 'admin')
const items = ref([])
const loading = ref(true)
const error = ref('')
const busyId = ref(null)
const opened = ref(null)
const alert = ref(null)

// Titles are stored as "[CONFIDENTIAL] Name".
function split(title) {
  const m = title.match(/^\[([A-Z]+)\]\s*(.*)$/)
  return m ? { label: m[1][0] + m[1].slice(1).toLowerCase(), name: m[2] } : { label: '', name: title }
}

async function load() {
  try {
    const shared = (await apiFetch('/api/v1/vault/items')).data
    if (isAdmin.value) {
      // Only the admin list marks decoys, and only the shared list has dates.
      const marks = new Map((await apiFetch('/api/v1/vault/admin/items')).data.map((i) => [i.id, i.is_decoy]))
      shared.forEach((i) => { i.is_decoy = marks.get(i.id) })
    }
    items.value = shared
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

async function toggle(item) {
  alert.value = null
  if (opened.value?.id === item.id) {
    opened.value = null
    return
  }
  busyId.value = item.id
  error.value = ''
  try {
    opened.value = (await apiFetch(`/api/v1/vault/items/${item.id}`)).data
    if (isAdmin.value && item.is_decoy) {
      alert.value = (await fetchAlerts()).find((a) => a.item_id === item.id) ?? null
      if (alert.value) store.lastAlertId = Math.max(store.lastAlertId ?? 0, alert.value.id)
    }
  } catch (err) {
    error.value = err.message
  } finally {
    busyId.value = null
  }
}

function watchIt() {
  router.push('/')
  playAlert(alert.value)
}
onMounted(load)
</script>
