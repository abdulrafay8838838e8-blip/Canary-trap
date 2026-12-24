import { watch } from 'vue'
import { checkServer, fetchAlerts, tripRealDecoy } from './api/client.js'
import { startAttack } from './sim.js'
import { store } from './store.js'

const VAULT = 'rrta-office'
const idle = () => !store.attack && !store.tour

export function playAlert(alert) {
  store.waitingAlert = null
  startAttack(null, VAULT, { alert, live: true })
}

// Asks the server for new alerts. An alert that arrives during a simulation waits for it to finish.
async function poll(mayPlay) {
  if (store.user?.role !== 'admin') return
  const newest = (await fetchAlerts())[0]
  const id = newest?.id ?? 0
  const first = store.lastAlertId === null
  if (first || id <= store.lastAlertId) {
    if (first) store.lastAlertId = id
    return
  }
  store.lastAlertId = id
  if (idle() && mayPlay()) playAlert(newest)
  else store.waitingAlert = newest
}

export function watchServer(mayPlay) {
  let ticks = 0
  const tick = async () => {
    if (document.hidden) return
    if ((ticks++ % 4 === 0 || store.server === 'offline') && !(await checkServer())) clearInterval(timer)
    if (store.server === 'online') await poll(mayPlay).catch(() => {})
  }
  const timer = setInterval(tick, 3500)
  tick()
  const stop = watch(() => store.user?.id, () => {
    store.lastAlertId = null
    store.waitingAlert = null
    tick()
  })
  return () => {
    clearInterval(timer)
    stop()
  }
}

// Starts what the visitor chose. If an admin attacks the RRTA Office and the vault holds a decoy,
// that decoy is really opened, so the server records a real alert.
export async function launch(sourceId = store.sourceId, targetId = store.targetId) {
  let alert = null
  if (targetId === VAULT && store.user?.role === 'admin' && store.server === 'online') {
    alert = await tripRealDecoy().catch(() => null)
  }
  startAttack(sourceId, targetId, { alert })
}
