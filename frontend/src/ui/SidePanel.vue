<template>
  <aside ref="root" class="panel" :class="{ 'panel-closed': closed }" aria-label="Details and controls">
    <button type="button" class="panel-grip" :aria-expanded="!closed" @click="closed = !closed">
      <span class="sr-only">{{ closed ? 'Open the panel' : 'Close the panel' }}</span>
    </button>
    <div ref="body" class="panel-body">
      <div v-if="store.waitingAlert && !running" class="waiting" role="alert">
        <p><strong>A real decoy was opened.</strong> The server recorded alert #{{ store.waitingAlert.id }} from <code>{{ store.waitingAlert.client_ip }}</code>.</p>
        <button type="button" class="btn btn-main" @click="watchAlert">Watch it</button>
      </div>

      <AttackRun v-if="store.attack" @opposite="opposite" @close="closeAttack" />

      <section v-else-if="store.view.level === 'room'">
        <RoadSign :kind="signKind(station)" :name="station.name" :note="statusOf(station)" />
        <p class="lead">{{ station.description }}</p>
        <dl class="facts">
          <div><dt>IP address</dt><dd><code>{{ station.ip }}</code></dd></div>
          <div><dt>Decoy</dt><dd>{{ station.isCanary ? 'A fake “Admin passwords 2026” folder' : 'None' }}</dd></div>
        </dl>
        <div class="stack">
          <button type="button" class="btn btn-main" @click="attackHere">Attack this computer</button>
          <button type="button" class="btn" @click="attackFromHere">Start an attack from here</button>
          <button type="button" class="btn btn-quiet" @click="goUp">Back to {{ city.name }}</button>
        </div>
      </section>

      <section v-else-if="store.view.level === 'city'">
        <RoadSign kind="place" :name="city.name" :local="city.local === city.name ? '' : city.local" :lang="LANG[city.country]" :note="city.region" />
        <p class="lead">{{ city.blurb }}</p>
        <h3 class="list-title">Computers here</h3>
        <ul class="places">
          <li v-for="s in city.stations" :key="s.id">
            <button type="button" @click="goTo({ level: 'room', stationId: s.id })">
              <span>{{ s.name }}</span><span class="tag" :class="`tag-${TAG[signKind(s)]}`"><BirdIcon v-if="s.isCanary" />{{ statusOf(s) }}</span>
            </button>
          </li>
        </ul>
      </section>

      <section v-else>
        <h1 class="headline">{{ store.view.level === 'world' ? 'Distance is no defence.' : 'Which computer would notice?' }}</h1>
        <p class="lead">{{ store.view.level === 'world'
          ? 'Two friends’ dorm rooms, in Baku and Kuala Lumpur, are on this network too. An attack can start or end at either.'
          : 'Some computers here hide a decoy: a fake secret nobody should open. Touch it and the canary sings. The rest stay silent.' }}</p>
        <AttackSetup @start="launch()" />
        <div class="ideas">
          <h3 class="list-title">Or try one of these</h3>
          <button v-for="i in IDEAS" :key="i.to" type="button" class="idea" @click="launch(i.from, i.to)">{{ i.text }}</button>
        </div>
        <div class="stack-row">
          <button type="button" class="btn" @click="$emit('tour')">Take the 45-second tour</button>
          <button v-if="store.view.level === 'pakistan'" type="button" class="btn btn-quiet" @click="goTo({ level: 'world' })">See the globe</button>
          <button v-else type="button" class="btn btn-quiet" @click="goTo({ level: 'pakistan' })">Back to Pakistan</button>
        </div>
      </section>

      <p v-if="store.server === 'offline' && !store.attack" class="origin server-note">Server offline, simulation only. Sign-in, the vault and real alerts need the backend.</p>

      <footer v-if="played" class="score">
        <span><b>{{ store.score.caught }}</b> caught, <b>{{ store.score.lost }}</b> lost without an alert</span>
        <button type="button" class="link" :disabled="running" @click="resetAll">Reset</button>
      </footer>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { getCity, getStation } from '../data/network.js'
import { launch, playAlert } from '../live.js'
import { closeAttack, oppositeTarget, resetAll } from '../sim.js'
import { goTo, goUp, store } from '../store.js'
import AttackRun from './AttackRun.vue'
import AttackSetup from './AttackSetup.vue'
import BirdIcon from './BirdIcon.vue'
import RoadSign from './RoadSign.vue'

defineEmits(['tour'])

const LANG = { pakistan: 'ur', azerbaijan: 'az', malaysia: 'ms' }
const TAG = { protected: 'safe', open: 'open', caught: 'caught', lost: 'lost' }
const IDEAS = [
  { from: 'shariqs-dorm', to: 'rrta-office', text: 'From Baku to the RRTA Office' },
  { from: 'baigys-home', to: 'hussains-dorm', text: 'From Islamabad to a dorm in Malaysia' },
  { from: 'hussains-dorm', to: 'butt-house', text: 'From Kuala Lumpur to Butt House' },
]

const root = ref(null)
const body = ref(null)
const closed = ref(false)
const station = computed(() => getStation(store.view.stationId))
const city = computed(() => getCity(store.view.cityId))
const running = computed(() => Boolean(store.attack && store.attack.phase !== 'done'))
const played = computed(() => store.score.caught + store.score.lost > 0)

const signKind = (s) => store.results[s.id] ?? (s.isCanary ? 'protected' : 'open')
const statusOf = (s) => ({ protected: 'Protected', open: 'No protection', caught: 'Intruder caught', lost: 'Lost, no alert' })[signKind(s)]

function attackHere() {
  if (store.sourceId === store.view.stationId) store.sourceId = store.view.stationId === 'baigys-home' ? 'shariqs-dorm' : 'baigys-home'
  launch(store.sourceId, store.view.stationId)
}
function attackFromHere() {
  store.sourceId = store.view.stationId
  if (store.targetId === store.sourceId) store.targetId = oppositeTarget(store.sourceId, store.sourceId)
  goTo({ level: 'pakistan' })
}
function opposite() {
  const from = store.attack.sourceId
  launch(from, oppositeTarget(store.attack.targetId, from))
}
function watchAlert() {
  playAlert(store.waitingAlert)
}

watch(() => [store.view, store.attack?.key, store.attack?.revealed], () => { if (body.value) body.value.scrollTop = 0 })
defineExpose({ root })
</script>
