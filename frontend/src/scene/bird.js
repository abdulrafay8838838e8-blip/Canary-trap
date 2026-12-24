import * as THREE from 'three'
import { C, Kit, matte, smooth } from './kit.js'

// The canary, about one unit tall. Parts are cached because there can be many birds on screen.
let parts = null

function build() {
  const body = new Kit()
  body.add(new THREE.SphereGeometry(0.34, 10, 8), C.canary, 0, 0.42, 0, 0.35, 0, 0, 0.92, 0.95, 1.28)
  body.add(new THREE.SphereGeometry(0.25, 9, 7), 0xfbdc6a, 0, 0.35, 0.15, 0, 0, 0, 0.9, 0.9, 0.9)
  body.box(0.17, 0.045, 0.5, 0xd9a514, 0, 0.5, -0.55, 0, -0.42)
  body.box(0.09, 0.04, 0.44, 0xb98a10, 0, 0.46, -0.6, 0, -0.42)
  for (const x of [-0.1, 0.1]) {
    body.cyl(0.018, 0.018, 0.16, C.beak, x, 0, 0.02, 5)
    body.box(0.05, 0.02, 0.15, C.beak, x, 0, 0.06)
  }
  const head = new Kit()
  head.add(new THREE.SphereGeometry(0.23, 10, 8), C.canary, 0, 0.1, 0.02)
  head.add(new THREE.ConeGeometry(0.075, 0.2, 5), C.beak, 0, 0.08, 0.31, Math.PI / 2)
  for (const x of [-1, 1]) {
    head.ball(0.042, 0x1c1a16, x * 0.165, 0.15, 0.16, 1, 7)
    head.ball(0.014, 0xffffff, x * 0.185, 0.168, 0.192, 1, 5)
  }
  const wing = new Kit()
  wing.add(new THREE.SphereGeometry(0.24, 8, 6), 0xe0aa12, 0, -0.1, -0.08, 0.5, 0, 0, 0.24, 0.72, 1.35)
  wing.add(new THREE.SphereGeometry(0.16, 7, 5), 0xb98a10, 0.01, -0.16, -0.26, 0.5, 0, 0, 0.22, 0.6, 1.4)
  return { body: body.geometry(), head: head.geometry(), wing: wing.geometry() }
}

export class Canary {
  constructor(scale = 1, seed = Math.random() * 10, lift = 0.34) {
    parts ??= build()
    const mesh = (g) => {
      const m = new THREE.Mesh(g, matte)
      m.castShadow = true
      return m
    }
    this.root = new THREE.Group()
    this.root.scale.setScalar(scale)
    this.body = new THREE.Group()
    this.head = mesh(parts.head)
    this.head.position.set(0, 0.68, 0.24)
    this.wings = [-1, 1].map((side) => {
      const w = mesh(parts.wing)
      w.position.set(side * 0.29, 0.52, 0)
      w.userData.side = side
      return w
    })
    this.body.add(mesh(parts.body), this.head, ...this.wings)
    this.root.add(this.body)
    this.seed = seed
    this.lift = lift
    this.alarm = 0
    this.look = 0
  }

  // alarm goes from 0 (calm) to 1 (flapping and singing).
  update(time, still = false) {
    const t = still ? this.seed : time + this.seed * 7
    const calm = 1 - this.alarm
    const beat = Math.floor(t / 1.7)
    const noise = Math.sin(beat * 12.9898 + this.seed) * 43758.5453
    const r = noise - Math.floor(noise)
    this.look += ((r - 0.5) * 1.9 - this.look) * 0.14
    this.head.rotation.y = this.look * calm + Math.sin(t * 17) * 0.24 * this.alarm
    this.head.rotation.x = -0.45 * this.alarm + Math.sin(t * 23) * 0.12 * this.alarm
    this.head.rotation.z = (r > 0.7 ? 0.22 : 0) * calm
    const hopPhase = (t % 6.8) / 0.42
    const hop = hopPhase < 1 ? Math.sin(hopPhase * Math.PI) * 0.18 : 0
    this.body.position.y = hop * calm + (this.lift + Math.sin(t * 13) * 0.3 * this.lift) * this.alarm
    this.body.rotation.x = Math.sin(t * 1.3) * 0.03 * calm - 0.32 * this.alarm
    for (const w of this.wings) {
      const s = w.userData.side
      const flap = Math.sin(t * 34) * 0.95
      w.rotation.z = s * (0.08 * calm + (1.15 + flap) * this.alarm)
      w.rotation.x = -0.25 * this.alarm
    }
  }

  setAlarm(value, dt = 1) {
    this.alarm += (value - this.alarm) * smooth(0, 0.25, dt)
  }
}

// Birds share geometry, so removing one must not dispose it.
export function detachBirds(birds) {
  birds.forEach((b) => b.root.removeFromParent())
}

// A round brass cage. The bird sits inside on a perch.
export function cage(kit, x, y, z, r = 0.55, h = 1.15) {
  kit.at(x, y, z, 0, (k) => {
    k.cyl(r * 1.08, r * 1.12, 0.07, C.brass, 0, 0, 0, 20)
    k.cyl(r * 0.95, r * 0.95, 0.02, 0xd8c79a, 0, 0.07, 0, 20)
    const bars = 14
    for (let i = 0; i < bars; i++) {
      const a = (i / bars) * Math.PI * 2
      const cx = Math.cos(a)
      const cz = Math.sin(a)
      k.tube([[cx * r, 0.05, cz * r], [cx * r, h * 0.62, cz * r], [cx * r * 0.72, h * 0.88, cz * r * 0.72], [0, h, 0]], 0.011, C.brass, 10, 4)
    }
    for (const t of [0.34, 0.62]) k.add(new THREE.TorusGeometry(r, 0.013, 5, 28).rotateX(Math.PI / 2), C.brass, 0, h * t, 0)
    k.ball(0.05, C.brass, 0, h + 0.03, 0)
    k.add(new THREE.TorusGeometry(0.08, 0.014, 5, 14), C.brass, 0, h + 0.13, 0)
    k.rod(0.018, r * 1.9, C.woodDark, 0, h * 0.24, 0)
  })
  return y + h * 0.25
}
