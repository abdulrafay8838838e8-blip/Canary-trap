import * as THREE from 'three'
import { C, Kit, daylight, scatter, seeded } from './kit.js'
import { Level, cableCurve, cableMesh } from './level.js'
import { boat, palm, profile } from './parts.js'

// Karachi's shore, cut open so the cable can be followed under the water.
const LEFT = -17
const RIGHT = 19
const DEPTH = 9.6
const SEA = -0.55
const FLOOR = [[-5.2, 0], [-3.6, -0.25], [-2, -0.75], [0.5, -2.2], [3.4, -4.1], [6.2, -5.3], [9, -6.5], [12.5, -6.9], [15.5, -7.6], [RIGHT, -7.9]]
const BASE = -9.2

function floorAt(x) {
  if (x <= FLOOR[0][0]) return 0
  const i = FLOOR.findIndex(([fx]) => fx >= x)
  const [a, b] = [FLOOR[i - 1], FLOOR[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}

function station(k) {
  k.at(-11.4, 0, 0.2, 0.25, () => {
    k.box(6, 0.08, 4.6, C.pavement)
    k.box(4.2, 1.7, 2.4, 0xdfe0d8, 0, 0.08, -0.4)
    k.box(4.4, 0.16, 2.6, C.green, 0, 1.78, -0.4)
    k.box(1.7, 2.5, 1.7, 0xcfd3ca, -1.4, 0.08, -0.7)
    k.box(1.85, 0.14, 1.85, C.green, -1.4, 2.58, -0.7)
    k.windows(4, 1, 0.5, 0.5, 0.75, 0, C.glass, 0.55, 0.85, 0.82, C.white)
    k.box(0.8, 1.05, 0.06, C.dark, -1.4, 0.08, 0.2)
    k.bar([1.5, 1.9, -0.9], [1.5, 3.7, -0.9], 0.045, C.steel)
    for (const y of [2.8, 3.2]) k.rod(0.025, 0.7, C.steel, 1.5, y, -0.9)
    k.box(0.9, 0.7, 0.8, 0x7d8a86, 2.5, 0.08, 1.4)
    k.box(1, 0.09, 0.9, 0x5f6c69, 2.5, 0.78, 1.4)
  })
  // Lighthouse
  k.cyl(0.42, 0.62, 0.7, C.stone, -6.4, 0, -3.1, 14)
  for (let i = 0; i < 5; i++) k.cyl(0.37 - i * 0.022, 0.39 - i * 0.022, 0.62, i % 2 ? 0xb8503f : C.white, -6.4, 0.7 + i * 0.62, -3.1, 14)
  k.cyl(0.42, 0.42, 0.08, C.dark, -6.4, 3.8, -3.1, 14)
  k.cyl(0.22, 0.22, 0.4, 0xf3dfa0, -6.4, 3.88, -3.1, 12)
  k.cone(0.34, 0.34, 0xb8503f, -6.4, 4.28, -3.1, 14)
}

function fishKit() {
  const k = new Kit()
  k.add(new THREE.SphereGeometry(0.16, 8, 6), 0xffffff, 0, 0, 0, 0, 0, 0, 1.5, 0.75, 0.42)
  k.add(new THREE.ConeGeometry(0.12, 0.2, 4), 0xffffff, -0.3, 0, 0, 0, 0, -Math.PI / 2, 1, 1, 0.3)
  return k
}

function whale() {
  const k = new Kit()
  const blue = 0x4f7384
  k.add(new THREE.SphereGeometry(1, 20, 14), blue, 0, 0, 0, 0, 0, 0, 2.25, 0.72, 0.74)
  k.add(new THREE.SphereGeometry(1, 18, 10), 0xcfd8d6, 0.35, -0.16, 0, 0, 0, 0, 1.75, 0.6, 0.66)
  k.add(new THREE.ConeGeometry(0.42, 1.9, 10), blue, -2.6, 0.12, 0, 0, 0, Math.PI / 2 - 0.1, 1, 1, 0.75)
  for (const s of [-1, 1]) {
    k.add(new THREE.SphereGeometry(0.5, 10, 6), blue, -3.5, 0.22, s * 0.42, 0, s * 0.55, 0, 0.6, 0.12, 1.05)
    k.add(new THREE.SphereGeometry(0.5, 10, 6), 0x44667a, 0.55, -0.48, s * 0.82, s * 0.5, s * 0.5, 0, 0.55, 0.13, 1.25)
    k.ball(0.05, 0x1c2427, 1.62, 0.02, s * 0.5, 1, 7)
  }
  return k.mesh()
}

export default class CoastLevel extends Level {
  constructor() {
    super()
    this.home = { target: [0.6, -2.6, 0], yaw: 0.16, pitch: 0.3, w: 45, h: 19 }
    this.limits = { yaw: [-0.5, 0.6], pitch: [0.08, 0.9], zoom: [0.4, 1.15] }
    daylight(this.scene, { sun: [-8, 24, 16], size: 22, table: BASE - 0.5, sky: 1.75 })

    const k = new Kit()
    const land = [[LEFT, BASE], [LEFT, 0], ...FLOOR, [RIGHT, BASE]]
    k.add(profile(land, DEPTH), 0xd9bd87)
    // Layers of rock on the cut face.
    ;[[-0.9, -1.5, 0xc9a56c], [-2.6, -3.7, 0xb98f5b], [-4.9, -5.5, 0xa47a4f], [-6.6, -8.0, 0x8f6a48]].forEach(([top, bottom, color]) => {
      const pts = [[LEFT, bottom], [LEFT, top]]
      for (let x = LEFT; x <= RIGHT; x += 0.4) pts.push([x, Math.max(bottom, Math.min(top + Math.sin(x * 0.7) * 0.12, floorAt(x) - 0.04))])
      pts.push([RIGHT, bottom])
      k.at(0, 0, DEPTH / 2 + 0.01, 0, () => k.add(profile(pts, 0.02), color))
    })
    k.box(RIGHT - LEFT + 0.4, 0.4, DEPTH + 0.4, C.woodDark, (LEFT + RIGHT) / 2, BASE - 0.4, 0)
    k.box(11.6, 0.03, DEPTH - 0.02, 0xa9b27c, LEFT + 5.8, 0, 0)
    station(k)
    for (const [x, z, s] of [[-7.3, 1.8, 1.4], [-14.9, 2.9, 1.5], [-15.7, -3.2, 1.3], [-8.0, -3.6, 1.2], [-5.6, 3.2, 1.25]]) palm(k, x, z, s)
    const r = seeded('coast')
    for (let i = 0; i < 46; i++) {
      const x = -1 + r() * 19
      const z = (r() - 0.5) * (DEPTH - 1)
      const size = 0.12 + r() * 0.34
      k.rock(size, [0xb59f78, 0x8f8468, 0xc6ab7a][i % 3], x, floorAt(x) + size * 0.3, z, 0.7, i)
    }
    // Seaweed and coral
    for (let i = 0; i < 34; i++) {
      const x = 1 + r() * 13
      const z = (r() - 0.5) * (DEPTH - 1.4)
      const y = floorAt(x)
      const h = 0.35 + r() * 0.8
      k.tube([[x, y, z], [x + 0.1, y + h * 0.5, z], [x - 0.06, y + h, z + 0.05]], 0.045, [0x5b8a5c, 0x3f7355, 0xc97b63][i % 3], 5, 4)
    }
    this.add(k.mesh())

    // Water as stacked sheets of blue, darker with depth.
    const sheet = (top, bottom, color, opacity) => {
      const shape = [[RIGHT, top]]
      for (let x = RIGHT; x >= -3.2; x -= 0.4) shape.push([x, Math.min(top, Math.max(bottom, floorAt(x)))])
      const m = new THREE.Mesh(profile(shape, DEPTH - 0.02), new THREE.MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false }))
      m.renderOrder = 2
      this.add(m)
    }
    sheet(SEA, -8, 0x4d9db3, 0.24)
    sheet(-2.8, -8, 0x2f7f98, 0.24)
    sheet(-5.2, -8, 0x1f6480, 0.26)

    const y = 0.13
    this.path = [[-9.2, 0.35, 1.7], [-8.2, y, 2.2], [-6, y, 2.5], ...FLOOR.map(([x, f]) => [x, f + y, 2.6]).slice(1)]
    this.path[this.path.length - 1][0] = RIGHT - 0.05
    this.curve = cableCurve(this.path, 0.4)
    this.add(cableMesh(this.curve, 0.15, 0x3a4144, 160))
    const bands = new Kit()
    for (let i = 1; i < 22; i++) {
      const p = this.curve.getPointAt(i / 22)
      bands.ball(0.18, C.canary, p.x, p.y, p.z, 1, 8)
    }
    this.add(bands.mesh())

    const boats = new Kit()
    boat(boats, 0, 0, 0, 0, 0x2f6b73, C.canary, C.white)
    this.dhow = this.add(boats.mesh())
    const ship = new Kit()
    boat(ship, 0, 0, 0, 0, 0xa9523a, C.white)
    this.ship = this.add(ship.mesh())
    this.ship.scale.setScalar(1.8)
    this.whale = this.add(whale())

    this.schools = [[3.4, -2.2, 0.6, 0xf0b254, 9], [8.6, -4.6, 2.2, 0xe9ded0, 11], [12.6, -5.4, -1.5, 0xd98468, 10], [5.8, -3.6, -2.4, 0x9fc6c4, 9]].map(([x, fy, z, tint, n], i) => {
      const items = Array.from({ length: n }, () => [(r() - 0.5) * 1.9, (r() - 0.5) * 0.9, (r() - 0.5) * 1.3, 0.7 + r() * 0.6, 0, tint])
      const m = this.add(scatter(fishKit(), items, { cast: false }))
      m.userData = { x, y: fy, z, phase: i * 1.7 }
      return m
    })
  }

  signs() {
    return [
      { id: 'landing', kind: 'protected', name: 'Korangi landing station', order: 1, pos: new THREE.Vector3(-11.2, 1.8, 0), top: new THREE.Vector3(-11.2, 3.0, 0) },
      { id: 'sea', kind: 'landmark', name: 'Arabian Sea', local: 'بحیرہ عرب', lang: 'ur', order: 2, pos: new THREE.Vector3(11, SEA, -3), top: new THREE.Vector3(11, 0, -3) },
      { id: 'cable', kind: 'info', name: 'Armoured cable', order: 3, pos: new THREE.Vector3(9.6, -6.4, 2.6), top: new THREE.Vector3(9.6, -6.2, 2.6) },
    ]
  }

  startStage(stage) {
    const pts = stage.kind === 'sea-in' ? [...this.path].reverse() : this.path
    this.startConvoy(cableCurve(pts.map(([x, y, z]) => [x, y + 0.16, z]), 0.4), 1.0, { thickness: 0.075, segments: 300 })
    // Drawn after the water, so the packet stays bright in the deep.
    this.convoy.group.traverse((o) => {
      if (!o.isMesh) return
      o.material = o.material.clone()
      o.material.transparent = true
      o.renderOrder = 4
    })
  }

  shot({ attack }) {
    if (!attack || !this.convoy) return null
    const p = this.convoy.position
    return { target: [p.x + 0.8, Math.min(0.4, p.y * 0.86 + 0.7), 0.5], w: 17, h: 10.5, yaw: 0.2, pitch: 0.24, rate: 3 }
  }

  update({ time, reduced }) {
    const t = reduced ? 4 : time
    this.dhow.position.set(4.6 + Math.sin(t * 0.12) * 1.6, SEA + 0.05 + Math.sin(t * 1.3) * 0.04, -1.6)
    this.dhow.rotation.z = Math.sin(t * 1.1) * 0.04
    this.ship.position.set(14.2 - ((t * 0.12) % 3), SEA + 0.08 + Math.sin(t) * 0.03, 0.8)
    this.whale.position.set(9.4 + Math.sin(t * 0.16) * 3.4, -2.55 + Math.sin(t * 0.5) * 0.18, 0.4)
    this.whale.rotation.y = Math.cos(t * 0.16) >= 0 ? 0 : Math.PI
    this.whale.rotation.z = Math.sin(t * 0.7) * 0.05
    for (const m of this.schools) {
      const { x, y, z, phase } = m.userData
      m.position.set(x + Math.sin(t * 0.35 + phase) * 1.3, y + Math.sin(t * 0.8 + phase) * 0.16, z + Math.cos(t * 0.35 + phase) * 0.5)
      m.rotation.y = Math.cos(t * 0.35 + phase) >= 0 ? 0 : Math.PI
    }
  }
}
