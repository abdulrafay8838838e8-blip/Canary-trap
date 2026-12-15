<template>
  <div class="app-shell">
    <!-- Full-Viewport 3-Tier Interactive 3D World -->
    <NetworkScene />

    <!-- Top PakNet-Style Drill-Down Breadcrumbs & Live Telemetry HUD -->
    <header class="hud-top">
      <div class="hud-group">
        <span
          class="crumb-pill"
          :class="{ active: store.viewLevel === 'pakistan' }"
          @click="navigateToPakistan"
        >
          Pakistan
        </span>

        <template v-if="store.viewLevel === 'city' || store.viewLevel === 'room'">
          <span class="crumb-sep">&rsaquo;</span>
          <span
            class="crumb-pill"
            :class="{ active: store.viewLevel === 'city' }"
            @click="navigateToCity(store.selectedCityId)"
          >
            {{ currentCity.name }}
          </span>
        </template>

        <template v-if="store.viewLevel === 'room'">
          <span class="crumb-sep">&rsaquo;</span>
          <span class="crumb-pill active">
            {{ currentStation.name }} ({{ currentStation.isCanary ? 'Canary-Trap' : 'Simple PC' }})
          </span>
        </template>
      </div>

      <div class="hud-group">
        <div class="status-chip">
          <span
            class="dot"
            :class="{
              alert: isCanaryAlertActive,
              warn: !isCanaryAlertActive && (Boolean(store.breachBanner) || !store.health.database),
            }"
          ></span>
          <span>
            {{
              isCanaryAlertActive
                ? 'CANARY ALERT: ATTACK BLOCKED'
                : store.breachBanner
                  ? 'SIMPLE PC WRECKED (NO ALERT)'
                  : 'Pakistan Canary Grid Online'
            }}
            &bull; {{ store.health.hostname || '101-api' }}
          </span>
        </div>

        <button class="crumb-pill" @click="toggleAudio">
          {{ store.muted ? 'Audio: Off' : 'Audio: On' }}
        </button>

        <div v-if="store.user" class="status-chip">
          <strong>{{ store.user.email }}</strong>
          <span class="badge badge-neutral" style="margin-left: 4px;">{{ store.user.role }}</span>
        </div>
      </div>
    </header>

    <!-- Outcome Banner A: Canary-Trap Protected System Intercepted the Intruder -->
    <aside v-if="store.activeAlert" class="alert-toast">
      <div class="alert-toast-title">
        <span>CANARY-TRAP ALERT &bull; INFILTRATION BLOCKED</span>
        <button
          class="dock-btn"
          style="padding: 3px 8px; font-size: 11px; background: #7f1d1d; border-color: #991b1b;"
          @click="dismissAlert"
        >
          Dismiss
        </button>
      </div>
      <div class="alert-toast-body">
        {{ store.activeAlert.detail }}
      </div>
      <div class="alert-toast-meta">
        Type: {{ store.activeAlert.event_type }} &bull; Source IP: {{ store.activeAlert.client_ip }} ({{ store.activeAlert.origin }})
      </div>
    </aside>

    <!-- Outcome Banner B: Unprotected Simple PC Compromised With Zero Alert -->
    <aside
      v-else-if="store.breachBanner"
      class="alert-toast"
      style="background: #27201c; border-color: #b45309;"
    >
      <div class="alert-toast-title" style="color: #fef3c7;">
        <span>TARGET WRECKED &bull; NO CANARY-TRAP INSTALLED</span>
        <button
          class="dock-btn"
          style="padding: 3px 8px; font-size: 11px; background: #78350f; border-color: #92400e;"
          @click="store.breachBanner = null"
        >
          Dismiss
        </button>
      </div>
      <div class="alert-toast-body" style="color: #fde68a;">
        <strong>{{ store.breachBanner.targetName }}</strong> ({{ store.breachBanner.cityName }} &bull; {{ store.breachBanner.targetIp }})
        was compromised by <strong>{{ store.breachBanner.sourceName }}</strong> ({{ store.breachBanner.sourceIp }}).
        Because it is a Simple PC without Canary-Trap decoys, no SOC alert was raised.
      </div>
    </aside>

    <!-- Active Route Overlay (Login, Register, Vault, Alerts) -->
    <router-view />

    <!-- Live 5-Stage Network Hop Stepper -->
    <div v-if="store.simState.running || store.simState.outcome" class="hop-stepper">
      <template v-for="(step, idx) in hopLabels" :key="step">
        <span
          class="hop-step"
          :class="{
            active: store.simState.running && store.simState.hopIndex === idx,
            done: !store.simState.running || store.simState.hopIndex > idx,
            blocked: !store.simState.running && idx === 4 && store.simState.outcome === 'canary_blocked',
            wrecked: !store.simState.running && idx === 4 && store.simState.outcome === 'pc_wrecked',
          }"
        >
          {{ idx + 1 }}. {{ step }}
        </span>
        <span v-if="idx < hopLabels.length - 1" class="hop-arrow">&rarr;</span>
      </template>
    </div>

    <!-- Bottom PakNet-Style Simulation & Navigation Dock -->
    <footer class="dock-wrap">
      <div class="control-dock">
        <button
          class="dock-btn"
          :disabled="!store.simState.running"
          @click="store.simState.paused = !store.simState.paused"
        >
          {{ store.simState.paused ? 'Resume' : 'Pause' }}
        </button>

        <button class="dock-btn" @click="toggleSpeed">
          {{ store.simState.speed }}x
        </button>

        <span class="dock-label">From</span>
        <select v-model="store.sourceStationId" class="dock-select" aria-label="Attacker Origin">
          <optgroup v-for="city in CITIES" :key="'src-' + city.id" :label="city.name">
            <option
              v-for="st in city.stations"
              :key="st.id"
              :value="st.id"
              :disabled="st.id === store.targetStationId"
            >
              {{ city.name }} &mdash; {{ st.name }} ({{ st.ip }})
            </option>
          </optgroup>
        </select>

        <span class="dock-label">To</span>
        <select v-model="store.targetStationId" class="dock-select" aria-label="Attack Target">
          <optgroup v-for="city in CITIES" :key="'dst-' + city.id" :label="city.name">
            <option
              v-for="st in city.stations"
              :key="st.id"
              :value="st.id"
              :disabled="st.id === store.sourceStationId"
            >
              {{ city.name }} &mdash; {{ st.name }} [{{ st.isCanary ? 'Canary-Trap' : 'Simple PC' }}]
            </option>
          </optgroup>
        </select>

        <button class="dock-btn primary" @click="launchSimulation">
          Attack
        </button>

        <button
          v-if="isCanaryAlertActive || store.breachBanner || Object.keys(store.compromisedStations).length > 0 || store.simState.running"
          class="dock-btn"
          @click="resetSimulation"
        >
          Reset
        </button>

        <div class="dock-divider"></div>

        <template v-if="store.user">
          <button class="dock-btn" @click="router.push('/vault')">Vault</button>
          <button v-if="store.user.role === 'admin'" class="dock-btn" @click="router.push('/alerts')">
            Alerts
          </button>
          <button class="dock-btn" @click="router.push('/change-password')">Password</button>
          <button class="dock-btn danger" @click="handleLogout">Logout</button>
        </template>
        <template v-else>
          <button class="dock-btn" @click="router.push('/login')">Sign In</button>
          <button class="dock-btn" @click="router.push('/register')">Register</button>
        </template>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NetworkScene from './components/NetworkScene.vue'
import { CITIES, getCityById, getStationById } from './data/pakistanNetwork.js'
import {
  apiFetch,
  fetchCurrentUser,
  fetchNetworkMeta,
  navigateToCity,
  navigateToPakistan,
  store,
  triggerSimulationSequence,
} from './api/client.js'
import { playClick } from './utils/sound.js'

const router = useRouter()
let pollTimer = null

const currentCity = computed(() => getCityById(store.selectedCityId))
const currentStation = computed(() => getStationById(store.selectedStationId))

const hopLabels = computed(() => {
  const src = getStationById(store.sourceStationId)
  const dst = getStationById(store.targetStationId)
  return [
    `${src.name} Socket`,
    `${getCityById(src.cityId).name} IXP`,
    'Pakistan Backbone',
    `${getCityById(dst.cityId).name} Proxy / IXP`,
    `${dst.name} (${dst.isCanary ? 'Canary-Trap' : 'Simple PC'})`,
  ]
})

const isCanaryAlertActive = computed(
  () => store.simState.outcome === 'canary_blocked' || Boolean(store.activeAlert)
)

function toggleSpeed() {
  playClick()
  store.simState.speed = store.simState.speed === 1 ? 2 : 1
}

function toggleAudio() {
  store.muted = !store.muted
  if (!store.muted) playClick()
}

function dismissAlert() {
  store.activeAlert = null
  if (store.simState.outcome === 'canary_blocked') {
    store.simState.outcome = null
  }
}

function resetSimulation() {
  playClick()
  store.simState.running = false
  store.simState.paused = false
  store.simState.progress = 0
  store.simState.hopIndex = -1
  store.simState.outcome = null
  store.activeAlert = null
  store.breachBanner = null
  store.compromisedStations = {}
  store.viewLevel = 'pakistan'
}

async function launchSimulation() {
  if (router.currentRoute.value.path !== '/') {
    router.push('/')
  }

  const srcSt = getStationById(store.sourceStationId)
  const dstSt = getStationById(store.targetStationId)
  let realAlert = null

  // When attacking a Canary-Trap station while authenticated, trigger a real backend decoy read
  if (dstSt.isCanary && store.user) {
    try {
      const listEndpoint =
        store.user.role === 'admin' ? '/api/v1/vault/admin/items' : '/api/v1/vault/items'
      const listRes = await apiFetch(listEndpoint)
      const items = listRes.data || []

      if (items.length > 0) {
        const decoyItem =
          store.user.role === 'admin'
            ? items.find((i) => Boolean(i.is_decoy)) || items[0]
            : items[0]
        await apiFetch(`/api/v1/vault/items/${decoyItem.id}`)

        if (store.user.role === 'admin') {
          const alertRes = await apiFetch('/api/v1/admin/alerts')
          const alerts = alertRes.data || []
          if (alerts.length > 0) {
            realAlert = {
              ...alerts[0],
              detail: `${alerts[0].detail} — Traced to ${srcSt.name} (${getCityById(srcSt.cityId).name} • ${srcSt.ip})`,
            }
            store.lastSeenAlertId = alerts[0].id
          }
        }
      }
    } catch {
      // Fall back to visual telemetry if backend has no decoy item provisioned yet
    }
  }

  triggerSimulationSequence({
    sourceId: srcSt.id,
    targetId: dstSt.id,
    attackVector: dstSt.isCanary ? 'Decoy Secret Exfiltration' : 'Direct Host Exploitation',
    alertRecord: dstSt.isCanary ? realAlert : null,
  })
}

async function pollLiveAlerts() {
  if (store.user?.role !== 'admin') return
  try {
    const res = await apiFetch('/api/v1/admin/alerts')
    const alerts = res.data || []
    if (alerts.length === 0) return
    const newest = alerts[0]
    if (store.lastSeenAlertId === null) {
      store.lastSeenAlertId = newest.id
      return
    }
    if (newest.id > store.lastSeenAlertId) {
      store.lastSeenAlertId = newest.id
      triggerSimulationSequence({
        sourceId: store.sourceStationId,
        targetId: 'rrta-office',
        attackVector: newest.event_type,
        alertRecord: newest,
      })
    }
  } catch {
    // Ignore transient polling errors
  }
}

async function handleLogout() {
  try {
    await apiFetch('/api/v1/auth/logout', { method: 'POST' })
  } finally {
    store.user = null
    store.lastSeenAlertId = null
    router.push('/login')
  }
}

onMounted(async () => {
  await Promise.all([fetchNetworkMeta(), fetchCurrentUser()])
  if (store.user?.role === 'admin') {
    await pollLiveAlerts()
  }
  pollTimer = setInterval(pollLiveAlerts, 3500)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})
</script>
