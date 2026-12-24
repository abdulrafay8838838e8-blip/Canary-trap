import { store } from '../store.js'

export async function apiFetch(path, options = {}) {
  const headers = { ...options.headers }
  if (options.body) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(path, { ...options, headers, credentials: 'include' })
  } catch {
    store.server = 'offline'
    throw new Error('Can’t reach the server. Check that the backend is running, then try again.')
  }
  const payload = await res.json().catch(() => null)
  if (res.ok) return payload

  // The dev proxy and nginx answer 5xx without JSON when the backend is down.
  if (res.status >= 500 && !payload) {
    store.server = 'offline'
    throw new Error('Can’t reach the server. Check that the backend is running, then try again.')
  }
  const list = Array.isArray(payload?.details) ? payload.details.map((d) => d.message).join('. ') : null
  const error = new Error(list || payload?.detail || payload?.error || `The server answered with an error (${res.status}).`)
  error.status = res.status
  throw error
}

export async function fetchCurrentUser() {
  try {
    store.user = (await apiFetch('/api/v1/auth/me')).data
  } catch (err) {
    // Only a clear "not signed in" ends the session. A server that is down does not.
    if (err.status === 401) store.user = null
  }
  store.authChecked = true
  return store.user
}

// Returns false when this address has no backend at all, so there is no point in asking again.
export async function checkServer() {
  try {
    const { data } = await apiFetch('/api/v1/health')
    store.serverInfo = data
    store.server = data.database ? 'online' : 'degraded'
  } catch (err) {
    store.server = 'offline'
    return err.status !== 404
  }
  return true
}

export const fetchAlerts = async () => (await apiFetch('/api/v1/admin/alerts')).data ?? []

// Opens a real decoy on the server and returns the alert it recorded, or null if there is no decoy.
export async function tripRealDecoy() {
  const items = (await apiFetch('/api/v1/vault/admin/items')).data ?? []
  const decoy = items.find((i) => i.is_decoy)
  if (!decoy) return null
  await apiFetch(`/api/v1/vault/items/${decoy.id}`)
  const alert = (await fetchAlerts()).find((a) => a.item_id === decoy.id) ?? null
  if (alert) store.lastAlertId = Math.max(store.lastAlertId ?? 0, alert.id)
  return alert
}
