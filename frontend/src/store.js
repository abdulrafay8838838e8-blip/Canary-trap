import { reactive } from 'vue'
import { getCity, getStation } from './data/network.js'

export const store = reactive({
  user: null,
  authChecked: false,
  server: 'unknown', // unknown, online, degraded or offline
  serverInfo: null,

  muted: false,
  view: { level: 'pakistan' },
  sourceId: 'baigys-home',
  targetId: 'rrta-office',

  attack: null,
  results: {}, // station id: caught or lost
  score: { caught: 0, lost: 0 },
  tour: null,

  lastAlertId: null, // null until the first poll, then 0 or the newest alert id
  waitingAlert: null,
})

export function goTo(view) {
  if (view.level === 'room') {
    const s = getStation(view.stationId)
    store.view = { level: 'room', stationId: s.id, cityId: s.cityId }
  } else if (view.level === 'city') {
    store.view = { level: 'city', cityId: view.cityId }
  } else {
    store.view = { level: view.level }
  }
}

export function goUp() {
  const { level, cityId } = store.view
  if (level === 'room') goTo({ level: 'city', cityId })
  else if (level === 'city') goTo({ level: getCity(cityId).country === 'pakistan' ? 'pakistan' : 'world' })
  else if (level === 'pakistan') goTo({ level: 'world' })
}
