<template>
  <SceneView :insets="insets" :style="{ top: `${barHeight}px` }" />
  <TopBar ref="top" />
  <SidePanel ref="panel" @tour="startTour" />
  <div v-if="store.tour" class="tour" role="status">
    <p>{{ store.tour.text }}</p>
    <button type="button" class="btn" @click="endTour">Skip the tour</button>
  </div>
  <p class="sr-only" aria-live="polite">{{ spoken }}</p>
  <RouterView />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { fetchCurrentUser } from './api/client.js'
import { watchServer } from './live.js'
import { unlockSound } from './sound.js'
import { store } from './store.js'
import { endTour, startTour } from './tour.js'
import SceneView from './ui/SceneView.vue'
import SidePanel from './ui/SidePanel.vue'
import TopBar from './ui/TopBar.vue'

const router = useRouter()
const panel = ref(null)
const top = ref(null)
const barHeight = ref(60)
const insets = reactive({ left: 0, right: 0, top: 0, bottom: 0 })
let observer = null
let stopWatching = null

// Keeps the model centred in the space the panel leaves free.
function measure() {
  const p = panel.value.root.getBoundingClientRect()
  const sheet = p.width > window.innerWidth * 0.75
  barHeight.value = top.value.$el.offsetHeight
  insets.left = sheet ? 0 : p.right
  insets.bottom = sheet ? Math.max(0, window.innerHeight - p.top) : 0
}

const spoken = computed(() => {
  const a = store.attack
  if (!a) return ''
  if (a.revealed) return a.outcome === 'caught' ? 'Intruder caught. The canary raised an alarm.' : 'The computer is lost. Alerts sent: 0.'
  return `${a.stages[a.index].title}. ${a.stages[a.index].text}`
})

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(panel.value.root)
  observer.observe(document.body)
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, unlockSound)
  fetchCurrentUser()
  stopWatching = watchServer(() => router.currentRoute.value.path === '/')
})
onBeforeUnmount(() => {
  observer.disconnect()
  stopWatching()
  for (const type of ['pointerdown', 'keydown']) window.removeEventListener(type, unlockSound)
})
</script>
