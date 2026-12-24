<template>
  <header class="topbar">
    <nav class="crumbs" aria-label="Where you are">
      <ol>
        <li v-for="(c, i) in crumbs" :key="c.label">
          <button v-if="i < crumbs.length - 1" type="button" :disabled="busy" @click="leave(c.view)">{{ c.label }}</button>
          <span v-else aria-current="page">{{ c.label }}</span>
        </li>
      </ol>
    </nav>
    <PlacePicker id="jump" class="topbar-search" label="Go to a place" hide-label placeholder="Find a place" cities @pick="leave" />
    <div class="topbar-tools">
      <span class="server" :class="`server-${store.server}`" role="status"><i></i>{{ serverText }}</span>
      <RouterLink class="tool" to="/how-it-works">How it works</RouterLink>
      <template v-if="store.user">
        <RouterLink class="tool" to="/vault">Vault</RouterLink>
        <RouterLink v-if="store.user.role === 'admin'" class="tool" to="/alerts">Alerts</RouterLink>
        <RouterLink class="tool" to="/account">Account</RouterLink>
      </template>
      <RouterLink v-else class="tool" to="/login">Sign in</RouterLink>
      <button type="button" class="tool tool-sound" :aria-pressed="!store.muted" @click="store.muted = !store.muted">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3L10.500 4v12L6 12.500H3z" fill="currentColor" /><path :d="store.muted ? 'M13 7.500l4 5M17 7.500l-4 5' : 'M13 7.500q1.800 2.500 0 5M15.300 5.500q3.200 4.500 0 9'" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" /></svg>
        <span>{{ store.muted ? 'Sound off' : 'Sound on' }}</span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { getCity, getStation, isAbroad } from '../data/network.js'
import { goTo, store } from '../store.js'
import PlacePicker from './PlacePicker.vue'

const router = useRouter()
const busy = computed(() => Boolean(store.attack && store.attack.phase !== 'done'))

const crumbs = computed(() => {
  const { level, cityId, stationId } = store.view
  const list = [{ label: 'World', view: { level: 'world' } }]
  if (level === 'world') return list
  if (level === 'pakistan' || level === 'coast' || !isAbroad(getCity(cityId))) list.push({ label: 'Pakistan', view: { level: 'pakistan' } })
  if (level === 'coast') list.push({ label: 'Karachi coast' })
  if (cityId) list.push({ label: getCity(cityId).name, view: { level: 'city', cityId } })
  if (stationId) list.push({ label: getStation(stationId).name })
  return list
})

const serverText = computed(() => ({
  unknown: 'Checking server',
  online: 'Server online',
  degraded: 'Server online, database offline',
  offline: 'Server offline, simulation only',
})[store.server])

function leave(view) {
  if (busy.value) return
  store.attack = null
  goTo(view)
  router.push('/')
}
</script>
