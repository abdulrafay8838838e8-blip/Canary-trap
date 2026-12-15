import { reactive } from 'vue'
import { getStationById } from '../data/pakistanNetwork.js'
import { playClick } from '../utils/sound.js'

export const store = reactive({
  user: null,
  authChecked: false,
  muted: false,
  whoami: {
    client_ip: '192.168.1.1',
    origin: 'local',
    server_ip: '192.168.1.20',
  },
  health: {
    hostname: '101-api',
    database: true,
  },

  // 3-tier PakNet-style navigation state: 'pakistan' | 'city' | 'room'
  viewLevel: 'pakistan',
  selectedCityId: 'lahore',
  selectedStationId: 'rrta-office',

  // Simulation source & target stations
  sourceStationId: 'baigys-home',
  targetStationId: 'rrta-office',

  simState: {
    running: false,
    paused: false,
    speed: 1,
    progress: 0,
    hopIndex: -1, // 0..4 across the 5 network stages
    attackVector: 'Decoy Secret Exfiltration',
    outcome: null, // null | 'canary_blocked' | 'pc_wrecked'
  },

  compromisedStations: {},
  activeAlert: null,
  breachBanner: null,
  lastSeenAlertId: null,
})

export function navigateToPakistan() {
  playClick()
  store.viewLevel = 'pakistan'
}

export function navigateToCity(cityId) {
  playClick()
  store.selectedCityId = cityId
  store.viewLevel = 'city'
}

export function navigateToStation(stationId) {
  playClick()
  const st = getStationById(stationId)
  store.selectedCityId = st.cityId
  store.selectedStationId = st.id
  store.viewLevel = 'room'
}

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  })

  let payload = null
  try {
    payload = await res.json()
  } catch {
    payload = null
  }

  if (!res.ok) {
    const detail =
      payload?.detail ||
      payload?.error ||
      (Array.isArray(payload?.details) ? payload.details.map((d) => d.message).join(', ') : null) ||
      `Request failed (${res.status})`
    const err = new Error(detail)
    err.status = res.status
    throw err
  }

  return payload
}

export async function fetchCurrentUser() {
  try {
    const res = await apiFetch('/api/v1/auth/me')
    store.user = res.data
  } catch {
    store.user = null
  } finally {
    store.authChecked = true
  }
  return store.user
}

export async function fetchNetworkMeta() {
  try {
    const [whoRes, healthRes] = await Promise.all([
      apiFetch('/api/v1/whoami'),
      apiFetch('/api/v1/health'),
    ])
    if (whoRes?.data) store.whoami = whoRes.data
    if (healthRes?.data) store.health = healthRes.data
  } catch {
    // Keep fallback labels if backend is temporarily offline
  }
}

export function triggerSimulationSequence({
  sourceId = store.sourceStationId,
  targetId = store.targetStationId,
  attackVector = 'Decoy Secret Exfiltration',
  alertRecord = null,
} = {}) {
  playClick()
  const src = getStationById(sourceId)
  store.sourceStationId = src.id
  store.targetStationId = targetId
  store.selectedCityId = src.cityId
  store.selectedStationId = src.id
  store.viewLevel = 'room'

  store.simState.running = true
  store.simState.paused = false
  store.simState.progress = 0
  store.simState.hopIndex = 0
  store.simState.attackVector = attackVector
  store.simState.outcome = null
  store.breachBanner = null

  if (alertRecord) {
    store.activeAlert = alertRecord
  }
}
