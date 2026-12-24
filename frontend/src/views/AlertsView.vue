<template>
  <DialogBox title="Alerts" intro="Recorded by the server each time someone opens a decoy or connects to the fake console on port 9001." wide>
    <div class="toolbar">
      <div class="tabs" role="group" aria-label="What to show">
        <button type="button" :aria-pressed="tab === 'alerts'" @click="tab = 'alerts'">Alerts ({{ alerts.length }})</button>
        <button type="button" :aria-pressed="tab === 'logs'" @click="tab = 'logs'">Access log ({{ logs.length }})</button>
      </div>
      <button type="button" class="btn" :disabled="loading" @click="load">{{ loading ? 'Loading…' : 'Refresh' }}</button>
    </div>
    <p v-if="error" class="notice notice-bad" role="alert">{{ error }}</p>

    <template v-if="tab === 'alerts'">
      <p v-if="!alerts.length && !loading && !error" class="empty">No alerts yet. Nobody has touched a decoy.</p>
      <ul class="records">
        <li v-for="a in alerts" :key="a.id" class="record">
          <div class="record-name">
            <strong><span class="alert-number">#{{ a.id }}</span> {{ KIND[a.event_type] ?? a.event_type }}</strong>
            <span class="muted">{{ describe(a) }}</span>
          </div>
          <span class="record-ip"><code>{{ a.client_ip }}</code><span class="muted">{{ a.origin }}</span></span>
          <time class="muted" :datetime="a.created_at">{{ moment(a.created_at) }}</time>
          <button type="button" class="btn" @click="replay(a)">Replay<span class="sr-only"> alert {{ a.id }}</span></button>
        </li>
      </ul>
    </template>
    <template v-else>
      <p v-if="!logs.length && !loading && !error" class="empty">Nobody has opened a record yet.</p>
      <ul class="records">
        <li v-for="l in logs" :key="l.id" class="record">
          <div class="record-name"><strong>{{ titles.get(l.item_id) ?? `Record #${l.item_id}` }}</strong><span class="muted">opened by {{ people.get(l.user_id) ?? 'an unknown user' }}</span></div>
          <span class="record-ip"><code>{{ l.client_ip }}</code><span class="muted">{{ l.origin }}</span></span>
          <time class="muted" :datetime="l.accessed_at">{{ moment(l.accessed_at) }}</time>
        </li>
      </ul>
    </template>
  </DialogBox>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, fetchAlerts } from '../api/client.js'
import { playAlert } from '../live.js'
import DialogBox from '../ui/DialogBox.vue'
import { moment } from '../ui/format.js'

const KIND = { decoy_opened: 'Decoy opened', decoy_socket: 'Fake console touched' }
const router = useRouter()
const tab = ref('alerts')
const alerts = ref([])
const logs = ref([])
const titles = ref(new Map())
const people = ref(new Map())
const error = ref('')
const loading = ref(true)

function describe(a) {
  if (a.event_type !== 'decoy_opened') return a.detail
  return `${titles.value.get(a.item_id) ?? `Record #${a.item_id}`}, by ${people.value.get(a.user_id) ?? 'an unknown user'}`
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [list, log, items, users] = await Promise.all([
      fetchAlerts(), apiFetch('/api/v1/admin/access-logs'), apiFetch('/api/v1/vault/admin/items'), apiFetch('/api/v1/admin/users'),
    ])
    titles.value = new Map(items.data.map((i) => [i.id, i.title.replace(/^\[[A-Z]+\]\s*/, '')]))
    people.value = new Map(users.data.map((u) => [u.id, u.email]))
    alerts.value = list
    logs.value = log.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function replay(alert) {
  router.push('/')
  playAlert(alert)
}
onMounted(load)
</script>
