<template>
  <div class="overlay-backdrop" @click.self="router.push('/')">
    <div class="panel-card wide">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">RRTA Office SOC Intrusion Alerts & Access Audit</h2>
          <p class="panel-subtitle">Live telemetry from PostgreSQL alerts and access_log tables on 101-api (192.168.1.20).</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="dock-btn" @click="loadTelemetry">Refresh</button>
          <button class="dock-btn" @click="router.push('/')">Back to 3D</button>
        </div>
      </div>

      <div v-if="error" class="error-box">{{ error }}</div>

      <div class="scroll-body">
        <h3 style="font-size: 14px; margin-bottom: 8px; color: var(--text-secondary);">Triggered Canary Alerts ({{ alerts.length }})</h3>
        <table class="data-table" style="margin-bottom: 22px;">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Source IP</th>
              <th>Origin</th>
              <th>Detail</th>
              <th>Replay</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="alerts.length === 0">
              <td colspan="6" style="color: var(--text-secondary);">No canary traps tripped yet.</td>
            </tr>
            <tr v-for="a in alerts" :key="a.id">
              <td style="font-family: var(--font-mono);">#{{ a.id }}</td>
              <td><span class="badge badge-decoy">{{ a.event_type }}</span></td>
              <td style="font-family: var(--font-mono);">{{ a.client_ip }}</td>
              <td><span class="badge badge-neutral">{{ a.origin }}</span></td>
              <td style="font-size: 12.5px;">{{ a.detail }}</td>
              <td>
                <button class="dock-btn danger" style="padding: 5px 10px; font-size: 12px;" @click="replayAlert(a)">
                  3D Replay
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <h3 style="font-size: 14px; margin-bottom: 8px; color: var(--text-secondary);">Vault Access Logs ({{ logs.length }})</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Item ID</th>
              <th>User ID</th>
              <th>Client IP</th>
              <th>Origin</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="logs.length === 0">
              <td colspan="6" style="color: var(--text-secondary);">No vault item reads recorded yet.</td>
            </tr>
            <tr v-for="l in logs" :key="l.id">
              <td style="font-family: var(--font-mono);">#{{ l.id }}</td>
              <td style="font-family: var(--font-mono);">#{{ l.item_id }}</td>
              <td style="font-family: var(--font-mono);">#{{ l.user_id }}</td>
              <td style="font-family: var(--font-mono);">{{ l.client_ip }}</td>
              <td><span class="badge badge-neutral">{{ l.origin }}</span></td>
              <td style="font-size: 12px; color: var(--text-secondary);">{{ new Date(l.created_at).toLocaleString() }}</td>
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
import { apiFetch, triggerSimulationSequence } from '../api/client.js'

const router = useRouter()
const alerts = ref([])
const logs = ref([])
const error = ref('')

async function loadTelemetry() {
  error.value = ''
  try {
    const [aRes, lRes] = await Promise.all([
      apiFetch('/api/v1/admin/alerts'),
      apiFetch('/api/v1/admin/access-logs'),
    ])
    alerts.value = aRes.data || []
    logs.value = lRes.data || []
  } catch (err) {
    error.value = err.message
  }
}

function replayAlert(alertObj) {
  router.push('/')
  triggerSimulationSequence({
    targetLabel: alertObj.event_type,
    isDecoyAttack: true,
    alertRecord: alertObj,
  })
}

onMounted(loadTelemetry)
</script>
