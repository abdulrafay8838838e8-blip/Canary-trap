<template>
  <section class="run" aria-labelledby="run-title">
    <template v-if="!a.revealed">
      <h2 id="run-title" class="run-title">{{ a.live ? 'Real alert' : 'Attack' }}: {{ sourceName }} to {{ target.name }}</h2>
      <ol class="route">
        <li v-for="(s, i) in a.stages" :key="i" :class="{ done: i < a.index, now: i === a.index }" :aria-current="i === a.index ? 'step' : undefined">
          <span class="route-title">{{ s.title }}</span>
          <p v-if="i === a.index">{{ s.text }}</p>
        </li>
      </ol>
      <p v-if="globeStage" class="odometer"><strong>{{ travelled }}</strong> of {{ km(globeStage.km) }}<span>{{ note }}</span></p>
      <div class="controls">
        <button type="button" class="btn" @click="a.paused = !a.paused">{{ a.paused ? 'Resume' : 'Pause' }}</button>
        <button type="button" class="btn" :aria-pressed="a.speed > 1.5" @click="a.speed = a.speed > 1.5 ? 1 : 2.5">{{ a.speed > 1.5 ? 'Normal speed' : 'Speed up' }}</button>
        <button type="button" class="btn" :disabled="a.phase !== 'travel'" @click="skipToEnd">Skip to the end</button>
      </div>
    </template>

    <template v-else-if="a.outcome === 'caught'">
      <RoadSign kind="caught" name="Intruder caught" :note="target.name" />
      <p class="lead">The packet opened the decoy, and the canary sang.</p>
      <dl class="facts">
        <div v-if="!a.live"><dt>Traced to</dt><dd><code>{{ source.ip }}</code>{{ where }}</dd></div>
        <div v-if="!a.live"><dt>Connection</dt><dd>{{ sameCity ? 'Local' : 'Remote' }}</dd></div>
        <div v-if="a.crossesBorder"><dt>Distance</dt><dd>{{ km(a.straightKm) }} away, {{ km(cable) }} by cable</dd></div>
        <template v-if="a.alert">
          <div><dt>Alert number</dt><dd>#{{ a.alert.id }}</dd></div>
          <div><dt>{{ a.live ? 'IP address' : 'IP on the server' }}</dt><dd><code>{{ a.alert.client_ip }}</code> ({{ a.alert.origin }})</dd></div>
        </template>
        <div v-else><dt>Alert number</dt><dd>S-{{ simNumber }}</dd></div>
      </dl>
      <p class="origin" :class="a.alert ? 'origin-real' : ''">{{ a.alert ? 'Recorded by the server' : 'Simulated. Nothing was sent to the server.' }}</p>
      <p v-if="a.crossesBorder" class="aside">The intruder was {{ km(a.straightKm) }} away. The canary only needed to be next to the file.</p>
    </template>

    <template v-else>
      <RoadSign kind="lost" name="Alerts sent: 0" :note="target.name" />
      <p class="lead">The owner still doesn’t know.</p>
      <p class="aside">The files at <code>{{ target.ip }}</code> were copied out one by one. There was no decoy to touch, so nothing rang{{ a.crossesBorder ? `, and the intruder never left ${sourceCity.name}, ${km(a.straightKm)} away` : '' }}.</p>
      <p class="origin">Simulated. Nothing was sent to the server.</p>
    </template>

    <div v-if="a.revealed && !store.tour" class="controls controls-end">
      <button v-if="!a.live" type="button" class="btn btn-main" @click="$emit('opposite')">{{ a.outcome === 'caught' ? 'Try a computer with no canary' : 'Try a computer with a canary' }}</button>
      <button type="button" class="btn" @click="$emit('close')">Back to {{ a.live ? 'the map' : 'the panel' }}</button>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { cityOf, countryOf, getStation } from '../data/network.js'
import { kmBetween } from '../data/routes.js'
import { km, skipToEnd } from '../sim.js'
import { store } from '../store.js'
import RoadSign from './RoadSign.vue'

defineEmits(['opposite', 'close'])

const a = computed(() => store.attack)
const target = computed(() => getStation(a.value.targetId))
const source = computed(() => a.value.sourceId && getStation(a.value.sourceId))
const sourceCity = computed(() => a.value.sourceId && cityOf(a.value.sourceId))
const sourceName = computed(() => source.value?.name ?? a.value.alert.client_ip)
const sameCity = computed(() => source.value?.cityId === target.value.cityId)
const where = computed(() => `, ${sourceCity.value.name}${a.value.crossesBorder ? `, ${countryOf(a.value.sourceId).name}` : ''}`)
const simNumber = computed(() => String(store.score.caught).padStart(3, '0'))
const cable = computed(() => a.value.stages.find((s) => s.km)?.km ?? 0)

const globeStage = computed(() => {
  const s = a.value.stages[a.value.index]
  return s.kind === 'globe' && a.value.phase === 'travel' ? s : null
})
const progress = computed(() => Math.min(1, Math.max(0, (a.value.t - 0.2) / 0.78)))
const travelled = computed(() => km(globeStage.value.km * progress.value))
const note = computed(() => {
  let left = globeStage.value.km * progress.value
  let text = ''
  const { route } = globeStage.value
  for (let i = 0; i < route.length - 1 && left >= 0; i++) {
    text = route[i][2] ?? text
    left -= kmBetween(route[i], route[i + 1])
  }
  return text
})
</script>
