import * as THREE from 'three'
import { COUNTRIES, cityOf, getStation } from '../data/network.js'
import { REVEAL, TIMES } from '../sim.js'
import { Canary, cage } from './bird.js'
import { C, Kit, clamp01, daylight, lerp, settle, smooth } from './kit.js'
import { Level, cableCurve, cableMesh } from './level.js'
import { Screen, labelTexture } from './screen.js'
import lahoreRooms from './rooms/lahore.js'
import cityRooms from './rooms/cities.js'
import abroadRooms from './rooms/abroad.js'
import hunzaRooms from './rooms/hunza.js'

const ROOMS = { ...lahoreRooms, ...cityRooms, ...abroadRooms, ...hunzaRooms }
const W = 10.6
const D = 9.4
const FILES = ['Invoices', 'Photos', 'Payroll', 'Exams', 'Contacts']
const FILE_X = [2.5, 1.55, 0.6, -0.35, -1.3]
const DECOY_X = -1.55
const TRAY_Z = 0.95
const HANG = 3.15

function skyFor(country) {
  const now = new Date()
  const hour = (now.getUTCHours() + now.getUTCMinutes() / 60 + COUNTRIES[country].utcOffset) % 24
  if (hour >= 6.8 && hour < 17) return { sky: 0xa9cdd8, sun: 2.5, warm: 0xfff3e0, light: 2.1, night: false }
  if (hour >= 5.6 && hour < 18.5) return { sky: 0xe6b48a, sun: 2.5, warm: 0xffe6c6, light: 2.0, night: false }
  return { sky: 0x1f3d4c, sun: 2.1, warm: 0xffe8cb, light: 1.85, night: true }
}

function folder(color, tab) {
  const k = new Kit()
  k.box(0.72, 0.54, 0.05, color, 0, 0, -0.05)
  k.box(0.28, 0.08, 0.05, color, -0.19, 0.54, -0.05)
  k.box(0.64, 0.5, 0.03, 0xfaf7ee, 0, 0.02, 0)
  k.box(0.72, 0.46, 0.04, tab, 0, 0, 0.04)
  return k.mesh()
}

export default class RoomLevel extends Level {
  constructor(view, state) {
    super()
    const s = getStation(view.stationId)
    this.station = s
    this.country = cityOf(s.id).country
    this.look = ROOMS[s.room]
    this.sky = skyFor(this.country)
    this.home = { target: [-0.15, 0.95, 0.15], yaw: 0.4, pitch: 0.55, w: 15.8, h: 11.9 }
    this.limits = { yaw: [-0.55, 0.75], pitch: [0.22, 1.2], zoom: [0.35, 1.2] }
    this.lights = daylight(this.scene, { sun: [7, 11, 9], size: 9.5, strength: this.sky.sun, sky: this.sky.light, warm: this.sky.warm, bounce: 0xa89c86, table: -0.42 })
    this.baseLight = { sun: this.lights.light.intensity, sky: this.lights.hemi.intensity }

    this.screen = new Screen(s)
    this.shell()
    this.computer()
    this.files()
    if (s.isCanary) this.trap()
    this.reach = s.isCanary ? 0.8 : 1
    this.setOutcome(state.results[s.id] ?? null)
  }

  // ---------- walls, floor, window and everything unique to this place ----------
  shell() {
    const l = this.look
    const k = new Kit()
    const [back, left] = l.walls
    k.box(W + 0.3, 0.18, D + 0.3, C.woodDark, 0, -0.42, 0)
    k.box(W, 0.24, D, l.floor, 0, -0.24, 0)
    floorPattern(k, l)
    k.box(W, 3.8, 0.16, back, 0, 0, -D / 2)
    k.box(0.16, 3.8, D, left, -W / 2, 0, 0)
    k.box(W + 0.16, 0.08, 0.2, C.woodLight, 0, 3.8, -D / 2)
    k.box(0.2, 0.08, D, C.woodLight, -W / 2, 3.8, 0)
    const trim = l.trim ?? C.white
    k.box(W, 0.16, 0.05, trim, 0, 0, -D / 2 + 0.1)
    k.box(0.05, 0.16, D, trim, -W / 2 + 0.1, 0, 0)
    this.socket(k)
    l.build(k, this)
    this.add(k.mesh())
  }

  // A window with the right sky for the time of day in this place.
  window(k, { wall = 'back', at = 2.9, y = 1.3, w = 2.2, h = 1.6, frame = C.white, view = null, bars = 2 }) {
    const draw = () => {
      k.box(w + 0.2, h + 0.2, 0.06, frame, 0, -0.1, 0.02)
      k.box(w, h, 0.03, this.sky.sky, 0, 0, 0.05)
      if (this.sky.night) {
        k.add(new THREE.CircleGeometry(0.12, 18), 0xeee6cf, w * 0.3, h * 0.78, 0.07)
        for (const [a, b] of [[-0.3, 0.85], [-0.1, 0.7], [0.12, 0.88], [-0.38, 0.62]]) k.box(0.025, 0.025, 0.01, 0xdfe6e2, a * w, b * h, 0.07)
      }
      view?.(k, w, h, this.sky.night)
      for (let i = 1; i < bars; i++) k.box(0.05, h, 0.05, frame, -w / 2 + (w * i) / bars, 0, 0.11)
      k.box(w, 0.05, 0.05, frame, 0, h * 0.62, 0.11)
      k.box(w + 0.36, 0.08, 0.24, frame, 0, -0.16, 0.12)
    }
    if (wall === 'back') k.at(at, y, -D / 2 + 0.08, 0, draw)
    else k.at(-W / 2 + 0.08, y, at, Math.PI / 2, draw)
  }

  socket(k) {
    k.box(0.5, 0.4, 0.06, 0xf4f2ea, 4.45, 0.42, -4.6)
    k.box(0.2, 0.16, 0.03, C.dark, 4.45, 0.54, -4.56)
  }

  // ---------- the computer and its cable ----------
  computer() {
    const { pc = {} } = this.look
    const x = (this.pcX = pc.x ?? 0.2)
    const z = (this.pcZ = pc.z ?? -3.75)
    const y = pc.y ?? 0.95
    const rig = new THREE.Group()
    const k = new Kit()
    const w = pc.w ?? 1.55
    const h = pc.h ?? 0.92
    if (pc.laptop) {
      k.box(w + 0.06, 0.05, 0.72, 0x9aa3a3, 0, 0, 0.36)
      for (let i = 0; i < 4; i++) k.box(w - 0.2, 0.012, 0.09, 0x3b4446, 0, 0.05, 0.16 + i * 0.12)
      k.box(w + 0.08, h + 0.08, 0.05, 0x7c8687, 0, 0.03, -0.03, 0, -0.16)
    } else {
      k.box(0.62, 0.04, 0.34, C.dark, 0, 0, 0)
      k.box(0.1, 0.36, 0.08, C.dark, 0, 0.02, -0.04)
      k.box(w + 0.1, h + 0.1, 0.08, C.dark, 0, 0.27, 0)
    }
    rig.add(k.mesh())
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.screen.material)
    if (pc.laptop) {
      face.position.set(0, 0.075 + h / 2, 0.002)
      face.rotation.x = -0.16
    } else face.position.set(0, 0.32 + h / 2, 0.045)
    rig.add(face)
    rig.position.set(x, y, z)
    this.add(rig)
    this.rig = rig
    this.rigTurn = pc.turn ?? 0
    rig.rotation.y = this.rigTurn

    const bits = new Kit()
    if (!pc.laptop) {
      bits.box(0.72, 0.03, 0.24, 0x3b4446, x, y, z + 0.48)
      bits.box(0.13, 0.035, 0.18, 0x3b4446, x + 0.56, y, z + 0.5)
    }
    if (!pc.noTower) {
      const tx = x + (pc.towerX ?? 1.75)
      bits.box(0.42, 0.95, 0.88, 0x363f42, tx, 0, z + 0.05)
      bits.box(0.3, 0.05, 0.02, 0x8fb39b, tx, 0.72, z + 0.5)
      bits.box(0.3, 0.26, 0.02, 0x2a3235, tx, 0.2, z + 0.5)
      this.port = [tx, 0.16, z + 0.62]
    } else this.port = [x + 0.5, y + 0.1, z + 0.5]
    this.add(bits.mesh())

    const [px, py, pz] = this.port
    const down = py > 0.5 ? [[px + 0.4, py, pz + 0.2], [px + 0.7, 0.4, pz + 0.35]] : []
    this.line = [[px, py, pz], ...down, [px + 0.35, 0.06, pz + 0.45], [Math.max(px + 0.8, 3.2), 0.06, -2.5], [4.3, 0.06, -3.3], [4.45, 0.1, -4.2], [4.45, 0.6, -4.55]]
    this.add(cableMesh(cableCurve(this.line, 0.4), 0.045, 0x2f3b3e, 80))
  }

  // ---------- the files: real ones, and the decoy ----------
  files() {
    const k = new Kit()
    k.box(6.1, 0.1, 1.25, C.woodLight, 0.35, 0, TRAY_Z)
    k.box(6.1, 0.09, 0.1, C.wood, 0.35, 0.1, TRAY_Z - 0.5)
    k.box(6.1, 0.05, 0.05, C.wood, 0.35, 0.1, TRAY_Z + 0.57)
    this.add(k.mesh())
    const names = this.station.isCanary ? FILES.slice(0, 4) : FILES
    const shades = [0xa9bcbc, 0xc7b896, 0x9fb0a0, 0xb9a9a2, 0xa7b3c2]
    this.folders = names.map((name, i) => {
      const g = new THREE.Group()
      g.add(folder(shades[i], new THREE.Color(shades[i]).multiplyScalar(1.12).getHex()))
      const label = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.26), new THREE.MeshLambertMaterial({ map: labelTexture(name) }))
      label.position.set(0, 0.24, 0.066)
      g.add(label)
      g.position.set(FILE_X[i], 0.13, TRAY_Z - 0.18)
      g.rotation.x = -0.2
      this.add(g)
      return g
    })
    if (!this.station.isCanary) {
      this.copies = names.map((_, i) => {
        const k2 = new Kit()
        k2.box(0.5, 0.36, 0.05, 0xfdfbf3)
        k2.box(0.36, 0.035, 0.02, shades[i], 0, 0.24, 0.03)
        k2.box(0.36, 0.035, 0.02, 0xbcc5c3, 0, 0.16, 0.03)
        const m = this.add(k2.mesh())
        m.visible = false
        return m
      })
    }
  }

  // ---------- decoy, canary, cage and shutters ----------
  trap() {
    const decoy = new THREE.Group()
    decoy.add(folder(0xe3b010, C.canary))
    decoy.scale.setScalar(1.3)
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshLambertMaterial({ map: labelTexture('Admin\npasswords\n2026', { bg: '#FFF6D2', color: '#3A2D00', size: 36, height: 140 }) }))
    label.position.set(0, 0.235, 0.066)
    decoy.add(label)
    decoy.position.set(DECOY_X, 0.12, TRAY_Z - 0.18)
    decoy.rotation.x = -0.16
    this.decoy = this.add(decoy)

    const [cx, cy, cz] = this.look.cage ?? [-3.35, 0, 0.75]
    const k = new Kit()
    if (cy === 0) {
      k.cyl(0.1, 0.13, 0.72, C.woodDark, cx, 0.06, cz, 10)
      k.cyl(0.44, 0.5, 0.07, C.woodDark, cx, 0, cz, 20)
      k.cyl(0.5, 0.46, 0.06, C.wood, cx, 0.76, cz, 20)
    }
    const perch = cage(k, cx, cy || 0.82, cz, 0.64, 1.45)
    this.add(k.mesh())
    this.bird = this.addBird(new Canary(0.8, cx, 0.1), cx, perch - 0.02, cz, 0.55)
    this.cageTop = new THREE.Vector3(cx, (cy || 0.82) + 1.5, cz)

    // The trap itself: a big brass cage that waits above the decoy.
    const t = new Kit()
    const r = 0.98
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      t.tube([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, 1.15, Math.sin(a) * r], [Math.cos(a) * r * 0.66, 1.62, Math.sin(a) * r * 0.66], [0, 1.82, 0]], 0.026, C.brass, 12, 5)
    }
    for (const y of [0.03, 0.6, 1.15]) t.add(new THREE.TorusGeometry(r, 0.034, 6, 36).rotateX(Math.PI / 2), C.brass, 0, y, 0)
    t.cyl(0.13, 0.16, 0.1, C.brass, 0, 1.8, 0, 12)
    this.trapCage = this.add(t.mesh())
    this.trapCage.position.set(DECOY_X, HANG, TRAY_Z + 0.12)
    const chain = new Kit()
    chain.cyl(0.018, 0.018, 3, 0x7a6a45, 0, 0, 0, 6)
    this.chain = this.add(chain.mesh({ cast: false }))
    this.chain.position.set(DECOY_X, 5, TRAY_Z + 0.12)

    // The real vault, with shutters rolled up at the top.
    const [vx, vz] = this.look.vault ?? [-3.55, -4.0]
    const v = new Kit()
    v.at(vx, 0, vz, 0, () => {
      v.box(2.1, 2.5, 0.08, 0x59676b, 0, 0, -0.42)
      for (const s of [-1, 1]) v.box(0.1, 2.5, 0.95, 0x6d7b7f, s * 1.0, 0, 0)
      v.box(2.1, 0.32, 1.0, 0x6d7b7f, 0, 2.38, 0)
      for (let i = 0; i < 4; i++) {
        v.box(1.9, 0.05, 0.85, 0x7f8d90, 0, i * 0.6, 0)
        for (let j = 0; j < 6; j++) v.box(0.2, 0.4, 0.5, [0xa9bcbc, 0xc7b896, 0x9fb0a0, 0xb9a9a2][(i * 2 + j) % 4], -0.72 + j * 0.29, 0.05 + i * 0.6, 0.05)
      }
    })
    this.add(v.mesh())
    this.slats = Array.from({ length: 13 }, (_, i) => {
      const s = new Kit()
      s.box(1.88, 0.17, 0.05, i % 2 ? 0x98a5a7 : 0x8b999c)
      const m = this.add(s.mesh())
      m.position.set(vx, 2.36, vz + 0.47)
      m.userData.y = 0.02 + i * 0.183
      return m
    })
    this.vaultTop = new THREE.Vector3(vx, 2.75, vz)

    this.rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.red, transparent: true, opacity: 0 }))
      m.position.set(DECOY_X, 0.045, TRAY_Z + 0.12)
      return this.add(m)
    })
  }

  // ---------- signs ----------
  signs({ results, attack }) {
    const s = this.station
    const kind = results[s.id] ?? (s.isCanary ? 'protected' : 'open')
    const list = [{
      id: s.id, kind, name: s.name, order: 1,
      sub: { protected: 'Protected', open: 'No protection', caught: 'Intruder caught', lost: 'Lost, no alert' }[kind],
      pos: new THREE.Vector3(this.pcX, 3.7, -D / 2), top: new THREE.Vector3(this.pcX, 3.9, -D / 2),
    }]
    if (attack) return list
    if (s.isCanary) {
      list.push({ id: 'decoy', kind: 'info', name: 'The decoy: a fake secret', order: 2, pos: new THREE.Vector3(DECOY_X, 0.2, TRAY_Z + 0.2), top: new THREE.Vector3(DECOY_X, 0.95, TRAY_Z) })
      list.push({ id: 'vault', kind: 'info', name: 'The real secrets', order: 4, pos: this.vaultTop.clone().setY(2.2), top: this.vaultTop })
    } else {
      list.push({ id: 'files', kind: 'info', name: 'Real files, no decoy', order: 3, pos: new THREE.Vector3(0.6, 0.2, TRAY_Z + 0.4), top: new THREE.Vector3(0.6, 0.8, TRAY_Z) })
    }
    list.push({ id: 'socket', kind: 'info', name: 'To the city exchange', order: 6, pos: new THREE.Vector3(4.45, 0.6, -4.5), top: new THREE.Vector3(4.45, 0.9, -4.5) })
    return list
  }

  // ---------- the attack ----------
  startStage(stage) {
    if (stage.kind === 'leave') {
      this.role = 'source'
      this.reach = 1
      this.startConvoy(cableCurve(this.line, 0.4), 0.62, { thickness: 0.05 })
      return
    }
    this.role = 'target'
    this.setOutcome(null)
    const inbound = [...this.line].reverse()
    const [px, , pz] = this.port
    if (!this.station.isCanary) {
      this.reach = 1
      this.startConvoy(cableCurve(inbound, 0.4), 0.62, { thickness: 0.05 })
      return
    }
    // Past the computer, then along the tray of files towards the decoy.
    this.reach = 0.84
    const lane = TRAY_Z + 0.36
    this.startConvoy(cableCurve([...inbound.slice(0, -1), [px + 0.1, 0.14, pz + 0.4], [px + 0.3, 0.12, pz + 1.3], [3.2, 0.12, -0.6], [3.35, 0.16, lane - 0.3],
      [2.7, 0.24, lane], [1.2, 0.24, lane], [-0.4, 0.24, lane], [DECOY_X + 0.2, 0.26, lane - 0.04]], 0.35), 0.62, { thickness: 0.05, segments: 320 })
  }

  endAttack() {
    this.role = null
  }

  // Puts the room straight into the state an attack left it in.
  setOutcome(outcome) {
    if (this.station.isCanary) this.poseCaught(outcome === 'caught' ? 99 : 0)
    else this.poseLost(outcome === 'lost' ? 99 : 0)
    this.outcome = outcome
  }

  poseCaught(t) {
    const { touch, sing } = TIMES.caught
    const drop = clamp01((t - sing) / 0.42)
    this.trapCage.position.y = drop <= 0 ? HANG : lerp(HANG, 0.1, drop < 1 ? Math.min(1, settle(drop)) : 1)
    this.chain.position.y = this.trapCage.position.y + 1.85
    this.slats.forEach((m, i) => {
      const k = smooth(0, 1, clamp01((t - sing - 0.15 - (12 - i) * 0.03) / 0.5))
      m.position.y = lerp(2.36, m.userData.y, k)
    })
    this.decoy.rotation.z = t > touch && t < 50 ? Math.sin((t - touch) * 40) * 0.05 * Math.max(0, 1 - (t - touch) * 2) : 0
    this.screen.show(t > sing + 0.2 ? 'caught' : 'normal')
    this.rings.forEach((m, i) => {
      const age = t > 50 ? [0.35, 0.62, 0.86][i] : (t - sing - 0.1 - i * 0.42) / 2.1
      const on = age > 0 && (age < 1 || t > 50)
      m.material.opacity = on ? (1 - Math.min(1, age)) * 0.9 + (t > 50 ? 0.18 : 0) : 0
      m.visible = on
      if (on) m.scale.setScalar(1.05 + Math.min(1, age) * 3.1)
    })
  }

  poseLost(t) {
    const { files, power } = TIMES.lost
    const dark = smooth(0.4, power + 0.6, t)
    this.lights.light.intensity = this.baseLight.sun * (1 - 0.52 * dark)
    this.lights.hemi.intensity = this.baseLight.sky * (1 - 0.4 * dark)
    const down = smooth(power, power + 0.55, t)
    this.rig.rotation.z = -0.2 * down
    this.rig.rotation.y = this.rigTurn + 0.16 * down
    this.rig.position.y = (this.look.pc?.y ?? 0.95) + 0.06 * down
    this.screen.show(t > power + 0.12 ? 'lost' : 'normal')
    const socket = [4.45, 0.6, -4.5]
    this.copies.forEach((m, i) => {
      const k = clamp01((t - files - i * 0.38) / 0.85)
      m.visible = k > 0 && k < 1
      const e = smooth(0, 1, k)
      m.position.set(lerp(FILE_X[i], socket[0], e), lerp(0.4, socket[1], e) + Math.sin(e * Math.PI) * 1.5, lerp(TRAY_Z, socket[2], e))
      m.rotation.set(0, e * 0.9, 0)
      m.scale.setScalar(1 - 0.72 * smooth(0.55, 1, k))
    })
    this.smoking = t > power + 0.5
  }

  shot({ attack }) {
    if (!attack || !this.role || ![attack.sourceId, attack.targetId].includes(this.station.id)) return null
    if (attack.phase === 'travel') {
      const p = this.convoy?.position
      return p && { target: [p.x * 0.35, 1.1, p.z * 0.3 - 0.4], w: 11, h: 8, yaw: 0.36, pitch: 0.56, rate: 3 }
    }
    const t = attack.endingT
    if (attack.outcome === 'caught') {
      return t < TIMES.caught.sing + 0.9
        ? { target: [-1.6, 0.95, 0.5], w: 5.6, h: 4.3, yaw: 0.26, pitch: 0.36, rate: 3.4 }
        : { target: [-1.3, 1.2, -0.9], w: 10, h: 7.2, yaw: 0.34, pitch: 0.46, rate: 2.2 }
    }
    return t < TIMES.lost.power ? { target: [1.2, 1.2, -1.2], w: 9.4, h: 6.8, yaw: 0.3, pitch: 0.48, rate: 2.4 }
      : { target: [0.4, 1.35, -2.2], w: 7.4, h: 5.4, yaw: 0.24, pitch: 0.38, rate: 1.6 }
  }

  update({ time, dt, reduced, attack }) {
    // While flying away, this room may still be on screen during the next attack's ending.
    const ending = attack?.targetId === this.station.id && this.role === 'target' && attack.phase !== 'travel'
    if (ending) {
      const t = attack.endingT
      if (attack.outcome === 'caught') {
        const { touch } = TIMES.caught
        // The packet slows as it nears the decoy.
        const k = clamp01(t / touch)
        this.convoy?.move(lerp(this.reach, 1, 1 - (1 - k) ** 1.6))
        this.poseCaught(t)
      } else {
        if (this.convoy) this.convoy.group.visible = t < 0.2
        this.poseLost(t)
      }
    }
    if (this.bird) {
      const t = ending ? attack.endingT : 0
      const frozen = ending && t > TIMES.caught.touch && t < TIMES.caught.sing
      const singing = ending ? t >= TIMES.caught.sing && t < REVEAL.caught + 5 : this.outcome === 'caught' && time % 6 < 1.4
      this.bird.setAlarm(singing ? 1 : 0, singing ? 0.12 : dt)
      if (!frozen) this.bird.update(time, reduced)
    }
    this.smoke(time, dt)
    this.look.animate?.(this, time, reduced)
  }

  // One thin line of smoke from a dead computer.
  smoke(time, dt) {
    if (!this.smoking) {
      if (this.puffs) this.puffs.visible = false
      return
    }
    if (!this.puffs) {
      this.puffs = this.add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.052, 1), new THREE.MeshLambertMaterial({ color: 0x8b9494, transparent: true, opacity: 0.45 }), 22))
      this.puffAge = 0
    }
    this.puffs.visible = true
    this.puffAge = Math.min(3, this.puffAge + dt)
    const m = new THREE.Matrix4()
    for (let i = 0; i < 22; i++) {
      const u = (i / 22 + time * 0.16) % 1
      const s = u * 3 > this.puffAge ? 0 : 0.45 + u * 1.2
      m.makeScale(s, s * 1.3, s)
      m.setPosition(this.pcX + 0.35 + Math.sin(u * 7 + time * 0.7) * 0.1 * u, this.rig.position.y + 1.1 + u * 1.55, this.pcZ + 0.05)
      this.puffs.setMatrixAt(i, m)
    }
    this.puffs.instanceMatrix.needsUpdate = true
  }
}

function floorPattern(k, { floor, pattern }) {
  const shade = (f) => new THREE.Color(floor).multiplyScalar(f).getHex()
  if (pattern === 'planks') {
    for (let i = 0; i < 16; i++) {
      const z = -D / 2 + 0.3 + i * 0.588
      k.box(W - 0.02, 0.006, 0.02, shade(0.8), 0, 0, z + 0.29)
      for (let j = 0; j < 3; j++) k.box(0.02, 0.006, 0.57, shade(0.8), -W / 2 + ((j * 3.7 + (i % 3) * 1.24 + 0.9) % W), 0, z)
    }
  } else if (pattern === 'tiles') {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) k.box(1.17, 0.006, 1.17, shade(0.9), -W / 2 + 0.59 + i * 1.178, 0, -D / 2 + 0.59 + j * 1.175)
  } else if (pattern === 'stone') {
    for (let i = 0; i < 46; i++) k.box(0.7 + ((i * 7) % 5) * 0.12, 0.008, 0.5 + ((i * 3) % 4) * 0.1, shade(i % 2 ? 0.9 : 1.08), -W / 2 + 0.7 + ((i * 2.37) % (W - 1.4)), 0, -D / 2 + 0.5 + ((i * 1.71) % (D - 1)))
  }
}
