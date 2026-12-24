import { store } from './store.js'

let ctx = null

// Browsers only allow sound after the first click, so nothing is created before that.
export function unlockSound() {
  const Audio = window.AudioContext ?? window.webkitAudioContext
  if (!ctx && Audio) ctx = new Audio()
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {})
}

function tone(type, from, to, start, length, volume) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const t = ctx.currentTime + start
  osc.type = type
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + length)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.012, length / 3))
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + length + 0.02)
}

const ready = () => ctx && !store.muted

export function playTick() {
  if (ready()) tone('triangle', 640, 420, 0, 0.05, 0.05)
}

// A short trill: quick rising and falling chirps.
export function playCanary() {
  if (!ready()) return
  for (let i = 0; i < 11; i++) tone('sine', 2500 + (i % 3) * 420, 3500 + (i % 2) * 500, i * 0.075, 0.062, 0.045)
  tone('sine', 3900, 2500, 0.86, 0.3, 0.05)
  for (let i = 0; i < 6; i++) tone('sine', 3000, 4100, 1.3 + i * 0.085, 0.07, 0.035)
}

export function playPowerDown() {
  if (ready()) tone('sine', 210, 42, 0, 1.1, 0.12)
}
