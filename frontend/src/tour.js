import { watch } from 'vue'
import { startAttack } from './sim.js'
import { goTo, store } from './store.js'

const STEPS = [
  { from: 'shariqs-dorm', to: 'rrta-office', text: 'An intruder in Baku attacks a computer in Lahore that has a canary.', after: 'Caught. It touched the decoy, from 2,400 km away.' },
  { from: 'patchup-gc-hq', to: 'butt-house', text: 'Now a short trip across Lahore, to a computer with no canary.', after: 'Lost. Same attack, no alarm. That silence is the danger.' },
]
const SPEED = 1.3
let timer = null
let stop = null

function play(index) {
  const step = STEPS[index]
  store.tour = { text: step.text }
  startAttack(step.from, step.to, { speed: SPEED })
  stop?.()
  stop = watch(() => [store.attack?.revealed, store.attack?.phase], ([revealed, phase]) => {
    if (!store.tour) return
    if (revealed) store.tour = { text: step.after }
    if (phase !== 'done') return
    timer = setTimeout(() => (STEPS[index + 1] ? play(index + 1) : endTour()), 2600)
  })
}

export function startTour() {
  play(0)
}

export function endTour() {
  clearTimeout(timer)
  stop?.()
  store.tour = null
  store.attack = null
  goTo({ level: 'pakistan' })
}
