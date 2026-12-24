import * as THREE from 'three'
import { getCity, getStation, GATEWAY_STATION_ID } from '../data/network.js'
import { Canary } from './bird.js'
import { C, Kit, clamp01, daylight, lerp, scatter, seeded, settle } from './kit.js'
import { Level, cableCurve, cableMesh } from './level.js'
import { car, poplar, palm, tree } from './parts.js'
import lahoreHouses from './houses/lahore.js'
import abroadHouses from './houses/abroad.js'
import pakistanHouses from './houses/pakistan.js'
import hunzaHouses from './houses/hunza.js'
import lahoreLandmarks from './landmarks/lahore.js'
import abroadLandmarks from './landmarks/abroad.js'
import pakistanLandmarks from './landmarks/pakistan.js'
import hunzaLandmarks from './landmarks/hunza.js'
import { THEMES } from './themes.js'

const LANGUAGE = { pakistan: 'ur', azerbaijan: 'az', malaysia: 'ms' }
const TREES = { tree, palm, poplar }
const dimmed = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x7f8785 })

const HOUSES = { ...lahoreHouses, ...pakistanHouses, ...hunzaHouses, ...abroadHouses }
const LANDMARKS = { ...lahoreLandmarks, ...pakistanLandmarks, ...hunzaLandmarks, ...abroadLandmarks }

function exchange(kit) {
  kit.box(2.3, 0.08, 1.95, C.pavement)
  for (const s of [-1, 1]) {
    kit.box(2, 1, 0.1, 0xc9bfa8, 0, 0.08, s * 0.8)
    kit.box(0.1, 1, 1.6, 0xb7ac94, s * 0.95, 0.08, 0)
  }
  kit.box(1.8, 0.05, 1.5, C.dark, 0, 0.09, 0)
  for (let i = 0; i < 5; i++) kit.box(0.2, 0.55, 0.05, 0x7d8a86, -0.64 + i * 0.32, 0.3, 0.86)
  kit.box(0.6, 0.12, 0.05, C.canary, 0, 0.94, 0.86)
}

export default class CityLevel extends Level {
  constructor(view, state) {
    super()
    this.city = getCity(view.cityId)
    const theme = THEMES[this.city.id]
    this.theme = theme
    const [w, d] = this.city.board
    this.home = { target: [0, 0.6, theme.look ?? 0.4], yaw: 0.0, pitch: theme.pitch ?? 0.84, w: w * 1.26, h: d * 0.92 }
    this.limits = { yaw: [-1.1, 1.1], pitch: [0.28, 1.3], zoom: [0.28, 1.15] }
    daylight(this.scene, { size: Math.max(w, d) * 0.72, sun: theme.sun ?? [-13, 21, 15], strength: theme.strength ?? 2.5, sky: theme.sky ?? 1.55, warm: theme.warm ?? 0xfff0d6 })
    this.lanes = theme.lanes ?? [0.65, 6.0]
    this.random = seeded(this.city.id)

    this.ground(w, d, theme)
    this.places(state)
    this.filler(w, d, theme)
    theme.extra?.(this, w, d)
    this.dropAt = 0
  }

  ground(w, d, theme) {
    const [ix] = this.city.ixpPos
    const k = new Kit()
    k.box(w + 0.5, 0.2, d + 0.5, C.woodDark, 0, -0.75, 0)
    k.box(w + 0.2, 0.3, d + 0.2, C.woodLight, 0, -0.55, 0)
    k.box(w, 0.25, d, theme.ground, 0, -0.25, 0)
    const lane = (len, width, x, z, turn) => {
      k.box(turn ? width : len, 0.02, turn ? len : width, C.road, x, 0, z)
      const n = Math.floor(len / 1.2)
      for (let i = 0; i < n; i++) {
        const at = -len / 2 + 0.6 + i * 1.2
        k.box(turn ? 0.05 : 0.45, 0.006, turn ? 0.45 : 0.05, 0xd9d6ca, x + (turn ? 0 : at), 0.02, z + (turn ? at : 0))
      }
    }
    this.spans = theme.spans ?? this.lanes.map(() => [-w / 2, w / 2])
    this.lanes.forEach((z, i) => lane(this.spans[i][1] - this.spans[i][0], i ? 1.05 : 1.25, (this.spans[i][0] + this.spans[i][1]) / 2, z, false))
    const [near, far] = theme.crossSpan ?? [this.lanes[0], d / 2]
    lane(far - near, 1.15, ix, (near + far) / 2, true)
    for (const x of theme.crossRoads ?? []) lane(d, 1.0, x, 0, true)
    this.add(k.mesh({ cast: false }))
  }

  places(state) {
    this.anchors = []
    this.blocked = []
    this.buildings = []
    for (const lm of this.city.landmarks) {
      const k = new Kit()
      const built = LANDMARKS[lm.type](k)
      const { top, reach = 2.2 } = typeof built === 'number' ? { top: built } : built
      const mesh = k.mesh({ ground: 0 })
      mesh.position.set(lm.pos[0], 0, lm.pos[1])
      this.add(mesh)
      this.blocked.push([lm.pos[0], lm.pos[1], reach])
      this.anchors.push({ id: lm.id, kind: 'landmark', name: lm.name, local: lm.local, pos: new THREE.Vector3(lm.pos[0], top * 0.62, lm.pos[1]), top: new THREE.Vector3(lm.pos[0], top, lm.pos[1]), order: 6 })
    }

    const [ix, iz] = this.city.ixpPos
    const box = new Kit()
    exchange(box)
    const hub = this.add(box.mesh({ ground: 0 }))
    hub.position.set(ix, 0, iz)
    const lidKit = new Kit()
    lidKit.box(2.15, 0.12, 1.85, 0x7d8a86, 0, 0, 0.92)
    lidKit.box(1.7, 0.05, 1.4, 0x94a09b, 0, 0.12, 0.92)
    this.lid = this.add(lidKit.mesh())
    this.lid.position.set(ix, 1.08, iz - 0.92)
    this.blocked.push([ix, iz, 1.7])
    this.anchors.push({ id: 'exchange', kind: 'info', name: `${this.city.name} exchange`, pos: new THREE.Vector3(ix, 1.1, iz), top: new THREE.Vector3(ix, 1.3, iz), order: 8 })

    const birdScale = 0.92
    for (const s of this.city.stations) {
      const k = new Kit()
      const perch = HOUSES[s.house](k)
      const group = new THREE.Group()
      const mesh = k.mesh({ ground: 0 })
      const box3 = mesh.geometry.boundingBox ?? (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox)
      group.add(mesh)
      group.position.set(s.cityPos[0], 0, s.cityPos[1])
      this.add(group)
      this.pick(group, { level: 'room', stationId: s.id }, 0.22)
      const b = { station: s, group, mesh, high: s.isCanary ? new THREE.Vector3(perch[0], Math.max(box3.max.y, perch[1] + birdScale * 1.05), perch[2]) : new THREE.Vector3(0, box3.max.y, -0.4) }
      if (s.isCanary) {
        b.bird = new Canary(birdScale, s.cityPos[0])
        b.bird.root.position.set(...perch)
        b.bird.root.rotation.y = 0.2
        group.add(b.bird.root)
        this.birds.push(b.bird)
      }
      this.buildings.push(b)
      this.blocked.push([s.cityPos[0], s.cityPos[1], 2.7])
      this.add(cableMesh(cableCurve(this.street(s), 0.02), 0.075, 0x2f3b3e, 60))
    }
    this.applyResults(state.results)
  }

  // The street cable from a building to the front of the exchange.
  street(station) {
    const [cx, z] = station.cityPos
    const [ix, iz] = this.city.ixpPos
    const x = cx - 1.35 * Math.sign(cx - ix || 1)
    const between = this.lanes.filter((l) => (l - z) * (l - iz) < 0)
    const lane = (between.length ? between : this.lanes).reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a))
    const y = 0.09
    const near = lane + 0.42 * Math.sign(z - lane)
    const pts = [[x, y, z], [x, y, (z + near) / 2], [x, y, near], [(x + ix) / 2, y, near], [ix + 0.35, y, near]]
    if (near > iz + 2.2) pts.push([ix + 0.35, y, (near + iz + 1) / 2])
    pts.push([ix + 0.35, y, iz + 0.95])
    return pts
  }

  filler(w, d, theme) {
    const r = this.random
    const [ix] = this.city.ixpPos
    const clear = (x, z, size) => {
      if (Math.abs(x) > w / 2 - size - 0.1 || Math.abs(z) > d / 2 - size - 0.1) return false
      if (this.lanes.some((l, i) => Math.abs(z - l) < 0.62 + size && x > this.spans[i][0] - size && x < this.spans[i][1] + size)) return false
      if ((theme.crossRoads ?? []).some((c) => Math.abs(x - c) < 0.55 + size)) return false
      const [near] = theme.crossSpan ?? [this.lanes[0]]
      if (Math.abs(x - ix) < 0.65 + size && z > near - 0.6) return false
      if (theme.keep?.(x, z, size)) return false
      return this.blocked.every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br + size)
    }
    const blocks = []
    const spots = []
    for (let i = 0; i < 900 && blocks.length < (theme.blocks ?? 34); i++) {
      const x = (r() - 0.5) * w
      const z = (r() - 0.5) * d
      if (!clear(x, z, 0.72) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 1.55)) continue
      spots.push([x, z])
      const [low, high] = theme.height ?? [0.6, 1.5]
      const colors = theme.walls ?? [0xe9ddc6, 0xdccaa9, 0xf0eadc, 0xd9c3a8, 0xcfd5cf]
      blocks.push([x, 0, z, [0.95 + r() * 0.35, low + (high - low) * r() ** 1.6, 0.9 + r() * 0.3], (Math.floor(r() * 4) * Math.PI) / 2, colors[Math.floor(r() * colors.length)]])
    }
    if (blocks.length) {
      const k = new Kit()
      theme.block ? theme.block(k) : plainBlock(k)
      this.add(scatter(k, blocks))
    }

    for (const [name, count, tints, scale = [0.7, 1.15], leaf = theme.leaf ?? C.leaf] of theme.trees ?? [['tree', 70, [0xffffff, 0xe6ffd0, 0xd6eac2]]]) {
      const items = []
      for (let i = 0; i < 1600 && items.length < count; i++) {
        const x = (r() - 0.5) * w
        const z = (r() - 0.5) * d
        if (!clear(x, z, 0.3) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.98)) continue
        items.push([x, 0, z, lerp(scale[0], scale[1], r()), r() * 6, tints[Math.floor(r() * tints.length)]])
      }
      const k = new Kit()
      TREES[name](k, 0, 0, 1, name === 'palm' ? undefined : leaf)
      if (items.length) this.add(scatter(k, items))
    }

    const cars = new Kit()
    const paints = [0xf1eee6, 0x3f7f93, 0x4f5b5e, 0xd9b04a, 0xe9ddc6]
    for (let i = 0; i < (theme.cars ?? 12); i++) {
      const lane = this.lanes[i % this.lanes.length]
      const [a, b] = this.spans[i % this.lanes.length]
      const side = i % 4 < 2 ? 1 : -1
      const x = lerp(a + 1, b - 1, r())
      if (Math.abs(x - ix) > 1.6) car(cars, x, lane - side * 0.24, side > 0 ? 0 : Math.PI, paints[i % paints.length])
    }
    if (cars.parts.length) this.add(cars.mesh())
  }

  applyResults(results) {
    for (const b of this.buildings) b.mesh.material = results[b.station.id] === 'lost' ? dimmed : b.normal ??= b.mesh.material
  }

  signs({ results }) {
    this.applyResults(results)
    const lang = LANGUAGE[this.city.country]
    return [
      ...this.buildings.map(({ station: s, high }) => {
        const kind = results[s.id] ?? (s.isCanary ? 'protected' : 'open')
        return {
          id: s.id, kind, name: s.name, order: s.isCanary ? 1 : 2,
          sub: { protected: 'Protected', open: 'No protection', caught: 'Intruder caught', lost: 'Lost, no alert' }[kind],
          pos: high.clone().multiplyScalar(0.7).add(new THREE.Vector3(s.cityPos[0], 0, s.cityPos[1])), top: high.clone().add(new THREE.Vector3(s.cityPos[0], 0, s.cityPos[1])),
          target: { level: 'room', stationId: s.id },
        }
      }),
      ...this.anchors.map((a) => (a.kind === 'landmark' ? { ...a, lang, local: a.local === a.name ? '' : a.local } : a)),
    ]
  }

  startStage(stage, attack) {
    const [ix, iz] = this.city.ixpPos
    const up = (pts) => pts.map(([x, y, z]) => [x, y + 0.13, z])
    const into = [[ix + 0.35, 0.5, iz + 1.12], [ix + 0.25, 1.75, iz + 0.75], [ix, 1.7, iz + 0.1], [ix, 0.35, iz]]
    const out = [...into].reverse()
    const from = (id) => up(this.street(getStation(id)))
    const to = (id) => [...from(id)].reverse()
    let pts
    if (stage.kind === 'city-through') pts = [...from(attack.sourceId), ...into, ...out, ...to(attack.targetId)]
    else if (stage.kind === 'city-out') pts = [...from(attack.sourceId), ...into, ...(stage.gateway ? [...out, ...to(GATEWAY_STATION_ID)] : [])]
    else pts = [...(stage.gateway ? [...from(GATEWAY_STATION_ID), ...into] : []), ...out, ...to(attack.targetId)]
    this.startConvoy(cableCurve(pts, 0.03), 0.62, { thickness: 0.075, segments: 320 })
  }

  shot({ attack }) {
    if (!attack || !this.convoy) return null
    const p = this.convoy.position
    const { w, h, target } = this.home
    return { target: [lerp(target[0], p.x, 0.6), 0.8, lerp(target[2], p.z, 0.6)], w: w * 0.56, h: h * 0.56, yaw: p.x * -0.012, pitch: 0.68, rate: 3 }
  }

  update({ time, dt, reduced, results }) {
    this.dropAt += dt
    const [ix, iz] = this.city.ixpPos
    const near = this.convoy ? clamp01(1.6 - Math.hypot(this.convoy.position.x - ix, this.convoy.position.z - iz) / 1.8) : 0
    this.lid.rotation.x += (-near * 1.25 - this.lid.rotation.x) * Math.min(1, dt * 9)
    // Buildings settle onto the board one after another.
    this.buildings.forEach((b, i) => {
      const k = reduced ? 1 : clamp01((this.dropAt - 0.35 - i * 0.05) / 0.6)
      b.group.userData.pick.busy = k < 1
      if (k < 1) b.group.position.y = (1 - settle(k)) * 2.2
      if (!b.bird) return
      b.bird.setAlarm(results[b.station.id] === 'caught' && time % 5 < 1.3 ? 0.9 : 0, dt)
      b.bird.update(time, reduced)
    })
    this.theme.animate?.(this, time, dt, reduced)
  }
}

function plainBlock(k) {
  k.box(1, 1, 1, 0xffffff)
  k.box(1.06, 0.05, 1.06, 0xf4f4f4, 0, 1, 0)
  k.windowsAround(1, 1, 2, 2, 0.22, 0.2, 0.44, 0.42, 0x7f959c, 0, 0.2, 0)
}

