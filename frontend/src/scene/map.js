import * as THREE from 'three'
import geo from '../data/geo/pakistan.json'
import { CITIES, NATIONAL_LINKS, getCity } from '../data/network.js'
import { Canary } from './bird.js'
import { C, Kit, clamp01, daylight, lerp, settle, smooth } from './kit.js'
import { Level, cableCurve } from './level.js'

const THICK = 0.34
const GREEN = [0x86a35a, 0x94a25c, 0xa8935c, 0x99764c, 0x7f624a, 0x8b8882, 0xb9b8b3, 0xf0f0ec]
const SAND = [0xdcc491, 0xcfae77, 0xbd9460, 0xa47a4f]
const EDGE = 0x4b382a
const HOMES = CITIES.filter((c) => c.country === 'pakistan')

const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]])

function inside(rings, x, z) {
  let hit = false
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) hit = !hit
    }
  }
  return hit
}

// Height of the top board at a point on the map.
export function groundAt(x, z) {
  for (let i = geo.boards.length - 1; i >= 0; i--) {
    if ([...geo.boards[i].green, ...geo.boards[i].sand].some((p) => inside(p, x, z))) return (i + 1) * THICK
  }
  return 0
}

const linkCache = new Map()
// The cable between two cities: a low arc that always clears the mountains.
export function linkPoints(a, b) {
  const key = [a, b].sort().join('>')
  if (!linkCache.has(key)) {
    const [p, q] = key.split('>').map((id) => getCity(id).mapPos)
    const n = 26
    const ground = Array.from({ length: n + 1 }, (_, i) => groundAt(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)))
    const lift = 0.3 + Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.09
    const pts = ground.map((_, i) => {
      const t = i / n
      let y = lerp(ground[0], ground[n], t) + Math.sin(Math.PI * t) * lift + 0.12
      for (let j = -2; j <= 2; j++) y = Math.max(y, (ground[i + j] ?? 0) + 0.2)
      return [lerp(p[0], q[0], t), y, lerp(p[1], q[1], t)]
    })
    linkCache.set(key, pts)
  }
  const pts = linkCache.get(key)
  return key.startsWith(`${a}>`) ? pts : [...pts].reverse()
}

function extrude(kit, rings, y, h, top, side) {
  const shape = new THREE.Shape(pairs(rings[0]).map(([x, z]) => new THREE.Vector2(x, -z)))
  for (const hole of rings.slice(1)) shape.holes.push(new THREE.Path(pairs(hole).map(([x, z]) => new THREE.Vector2(x, -z))))
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2)
  const flat = g.index ? g.toNonIndexed() : g
  const n = flat.attributes.position.count
  const colors = new Float32Array(n * 3)
  const t = new THREE.Color(top)
  const s = new THREE.Color(side)
  for (let i = 0; i < n; i++) (flat.attributes.normal.getY(i) > 0.5 ? t : s).toArray(colors, i * 3)
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  kit.add(flat, null, 0, y, 0)
}

function buildBoard({ level, green, sand }) {
  const kit = new Kit()
  const y = level * THICK
  green.forEach((p) => extrude(kit, p, y, THICK, GREEN[level], EDGE))
  sand.forEach((p) => extrude(kit, p, y, THICK, SAND[level], EDGE))
  return kit.mesh()
}

// A flat blue ribbon that steps down with the boards.
function riverMesh({ points, width }) {
  const curve = new THREE.CatmullRomCurve3(pairs(points).map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.3)
  const n = Math.ceil(curve.getLength() * 9)
  const pos = []
  const p = new THREE.Vector3()
  const d = new THREE.Vector3()
  let height = null
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, p)
    curve.getTangentAt(i / n, d)
    const g = groundAt(p.x, p.z) + 0.022
    height = height === null ? g : lerp(height, g, 0.55)
    const w = width * 0.075 * (0.7 + 0.5 * (i / n))
    pos.push(p.x - d.z * w, Math.max(height, g), p.z + d.x * w, p.x + d.z * w, Math.max(height, g), p.z - d.x * w)
  }
  const index = []
  for (let i = 0; i < n; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x3f7f9b, side: THREE.DoubleSide }))
  m.receiveShadow = true
  m.userData.count = index.length
  return m
}

// Things that make it a model on a desk: a scale bar, a compass and a pencil.
function deskThings() {
  const k = new Kit()
  k.at(-12.4, 0, 14.4, 0.05, () => {
    k.box(7.2, 0.1, 0.9, C.woodLight)
    for (let i = 0; i <= 14; i++) k.box(0.035, 0.012, i % 2 ? 0.2 : 0.36, C.dark, -3.36 + i * 0.48, 0.1, -0.24 + (i % 2 ? -0.08 : 0))
  })
  k.at(15.8, 0, 9.4, -0.95, () => {
    k.rod(0.17, 6.2, C.canary, 0, 0.17, 0, 0, 6)
    k.add(new THREE.ConeGeometry(0.17, 0.6, 6).rotateZ(-Math.PI / 2), C.woodLight, 3.4, 0.17, 0)
    k.add(new THREE.ConeGeometry(0.06, 0.2, 6).rotateZ(-Math.PI / 2), C.dark, 3.62, 0.17, 0)
    k.rod(0.18, 0.4, C.steel, -3.2, 0.17, 0, 0, 10)
    k.rod(0.17, 0.35, 0xb7685e, -3.55, 0.17, 0, 0, 10)
  })
  k.at(-15.4, 0, -11.2, 0, () => {
    k.cyl(1.5, 1.55, 0.18, C.brass, 0, 0, 0, 36)
    k.cyl(1.32, 1.32, 0.03, 0xf0e9d8, 0, 0.18, 0, 36)
    for (let i = 0; i < 4; i++) k.at(0, 0.21, 0, (i * Math.PI) / 2, () => k.slab([[0, -1.05], [0.17, 0], [-0.17, 0]], 0.02, i ? 0x5f7277 : C.red))
    for (let i = 0; i < 4; i++) k.at(0, 0.21, 0, (i * Math.PI) / 2 + Math.PI / 4, () => k.slab([[0, -0.68], [0.1, 0], [-0.1, 0]], 0.012, 0xb3aa95))
    k.cyl(0.09, 0.09, 0.08, C.brass, 0, 0.21, 0, 12)
  })
  return k.mesh()
}

function cityMarker(city) {
  const k = new Kit()
  const safe = city.stations.some((s) => s.isCanary)
  k.cyl(0.36, 0.4, 0.1, C.white, 0, 0, 0, 20)
  k.cyl(0.24, 0.24, 0.14, safe ? C.green : 0xa9b0ae, 0, 0.1, 0, 20)
  const random = [[-0.1, 0.08, 0.3], [0.08, 0.02, 0.42], [0.0, -0.12, 0.24]]
  random.forEach(([x, z, h]) => k.box(0.13, h, 0.13, C.white, x, 0.2, z))
  if (safe) {
    k.cyl(0.035, 0.045, 1.15, C.woodDark, 0.52, 0, 0.12, 6)
    k.box(0.34, 0.05, 0.07, C.woodDark, 0.52, 1.1, 0.12)
  }
  return k.mesh()
}

export default class PakistanLevel extends Level {
  constructor(view, state) {
    super()
    this.home = { target: [1.6, 0.6, -0.9], yaw: 0, pitch: 1.0, w: 39, h: 31.5 }
    this.limits = { yaw: [-0.9, 0.9], pitch: [0.5, 1.4], zoom: [0.3, 1.1] }
    daylight(this.scene, { sun: [-16, 24, 6], size: 27 })
    this.intro = state?.intro && !state.reduced ? 0 : 9
    this.boards = geo.boards.map((b) => this.add(buildBoard(b)))
    this.rivers = geo.rivers.map((r) => this.add(riverMesh(r)))
    this.desk = this.add(deskThings())

    const links = new Kit()
    for (const [a, b] of NATIONAL_LINKS) links.tube(linkPoints(a, b), 0.045, 0xe9dfc7, 40, 5)
    this.links = this.add(links.mesh())

    this.cities = HOMES.map((city) => {
      const [x, z] = city.mapPos
      const y = groundAt(x, z)
      const group = new THREE.Group()
      group.add(cityMarker(city))
      group.position.set(x, y, z)
      this.add(group)
      this.pick(group, { level: 'city', cityId: city.id }, 0.18)
      let bird = null
      if (city.stations.some((s) => s.isCanary)) {
        bird = new Canary(1.25, x + z)
        bird.root.position.set(0.52, 1.14, 0.12)
        bird.root.rotation.y = -0.35
        group.add(bird.root)
        this.birds.push(bird)
      }
      return { city, group, bird, y, sign: new THREE.Vector3(x, y + 0.42, z), top: bird && new THREE.Vector3(x + 0.5, y + 2.4, z) }
    })
    this.pose(this.intro)
  }

  // The boards stack up from the plains to the peaks, then the cities drop in.
  pose(t) {
    this.boards.forEach((m, i) => {
      const k = clamp01((t - i * 0.13) / 0.75)
      m.visible = k > 0
      m.position.y = (1 - settle(k)) * (5 + i)
    })
    const flow = smooth(1.0, 2.0, t)
    this.rivers.forEach((m) => {
      m.visible = flow > 0
      m.geometry.setDrawRange(0, Math.floor((m.userData.count * flow) / 6) * 6)
    })
    this.links.visible = t > 1.5
    this.cities.forEach(({ group, y }, i) => {
      const k = clamp01((t - 1.3 - i * 0.06) / 0.55)
      group.visible = k > 0
      group.userData.pick.busy = k < 1
      if (k < 1) group.position.y = y + (1 - settle(k)) * 4
    })
  }

  signs({ results }) {
    return this.cities.map(({ city, sign, top }) => {
      const safe = city.stations.filter((s) => s.isCanary).length
      const total = city.stations.length
      const lost = city.stations.filter((s) => results[s.id] === 'lost').length
      const caught = city.stations.some((s) => results[s.id] === 'caught')
      const kind = caught ? 'caught' : lost === total ? 'lost' : safe ? 'protected' : 'open'
      const sub = caught ? 'Intruder caught' : lost ? `${lost} lost, no alert` : safe ? `${safe} of ${total} protected` : 'No protection'
      return {
        id: city.id, kind, name: city.name, local: city.local, lang: 'ur', sub, pos: sign, top,
        target: { level: 'city', cityId: city.id }, order: safe ? 1 : 2,
      }
    })
  }

  startStage(stage) {
    const pts = []
    stage.path.slice(1).forEach((id, i) => pts.push(...linkPoints(stage.path[i], id).slice(i ? 1 : 0)))
    this.startConvoy(cableCurve(pts, 0.4), 0.62, { thickness: 0.065, segments: 300 })
  }

  shot({ attack }) {
    if (!attack || !this.convoy) return null
    const p = this.convoy.position
    return { target: [lerp(1.6, p.x, 0.62), 0.8, lerp(-0.9, p.z, 0.62)], w: 24, h: 21, yaw: p.x * 0.008, rate: 3 }
  }

  update({ time, dt, reduced, results }) {
    if (this.intro < 4) {
      this.intro += dt
      this.pose(this.intro)
    }
    for (const c of this.cities) {
      if (!c.bird) continue
      c.bird.setAlarm(c.city.stations.some((s) => results[s.id] === 'caught') && time % 5 < 1.2 ? 0.8 : 0, dt)
      c.bird.update(time, reduced)
    }
  }
}
