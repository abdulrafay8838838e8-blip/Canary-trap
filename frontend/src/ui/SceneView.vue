<template>
  <div ref="root" class="scene" :class="{ 'scene-hover': hovering }">
    <canvas v-show="supported" ref="canvas" aria-hidden="true"></canvas>
    <div ref="signs" class="signs"></div>
    <div v-if="!supported" class="no-webgl" role="status">
      <h2>3D isn’t available in this browser</h2>
      <p>WebGL is turned off or not supported. You can still run every attack from the panel. To see the model, turn on hardware acceleration or try another browser.</p>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Engine } from '../scene/engine.js'
import { keyOf } from '../scene/frames.js'
import { advance, startAttack } from '../sim.js'
import { goTo, goUp, store } from '../store.js'

const props = defineProps({ insets: { type: Object, required: true } })
const root = ref(null)
const canvas = ref(null)
const signs = ref(null)
const supported = ref(true)
const hovering = ref(false)

let engine = null
let observer = null
let raf = 0
let last = 0
let slow = 0

const sceneState = () => ({ attack: store.attack, results: store.results })

function open(target) {
  if (store.attack && store.attack.phase !== 'done') return
  if (store.attack) store.attack = null
  goTo(target)
}

function size() {
  const { clientWidth, clientHeight } = root.value
  engine?.resize(clientWidth, clientHeight, props.insets)
}

// One step of the world. The attack waits for its level to be on screen before it moves on.
function step(dt) {
  const a = store.attack
  if (engine) {
    const ready = !a || engine.level?.key === keyOf(store.view)
    if (ready) advance(dt)
    const stage = a?.stages[a.index]
    if (stage && engine.level?.key === keyOf(stage.view)) {
      if (engine.level.stage !== stage) {
        engine.level.stage = stage
        engine.level.startStage(stage, a)
      }
      if (a.phase === 'travel') engine.level.convoy?.move(Math.min(1, Math.max(0, (a.t - 0.2) / 0.78)) * (engine.level.reach ?? 1))
    } else if (!a && engine.level?.stage) {
      engine.level.stage = null
      engine.level.stopConvoy()
      engine.level.endAttack?.()
    }
    engine.frame(dt, sceneState())
  } else {
    advance(dt)
  }
}

function loop(now) {
  raf = requestAnimationFrame(loop)
  const dt = Math.min(0.05, (now - last) / 1000)
  slow = now - last > 34 ? slow + 1 : Math.max(0, slow - 0.5)
  last = now
  if (slow > 50) {
    engine?.easeQuality()
    slow = 0
  }
  step(dt)
}

function flightTime() {
  const a = store.attack
  if (!a) return 1.5
  return Math.max(0.3, Math.min(1.15, a.stages[a.index].seconds * 0.5) / a.speed)
}

onMounted(() => {
  try {
    engine = new Engine(canvas.value, signs.value, {
      onPick: open,
      onZoomPast: () => { if (!store.attack) goUp() },
      onHover: (on) => { hovering.value = on },
    })
  } catch {
    supported.value = false
  }
  size()
  observer = new ResizeObserver(size)
  observer.observe(root.value)
  engine?.show(store.view, { state: { ...sceneState(), intro: true, reduced: engine.reduced.matches } })
  last = performance.now()
  raf = requestAnimationFrame(loop)
  if (import.meta.env.DEV) {
    window.__scene = {
      engine, store, goTo, startAttack,
      hold: () => cancelAnimationFrame(raf),
      run: (seconds, fps = 20) => { for (let i = 0; i < seconds * fps; i++) step(1 / fps) },
    }
  }
})

watch(() => props.insets, size, { deep: true })
watch(() => store.view, (view) => engine?.show(view, { duration: flightTime(), state: sceneState() }))
watch(() => [store.results, store.attack?.key], () => engine?.refreshSigns(sceneState()))

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
  engine?.dispose()
})
</script>
