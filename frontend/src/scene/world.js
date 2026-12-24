import * as THREE from 'three'
import { CITIES } from '../data/network.js'
import { CABLE_PAIRS, cableRoute } from '../data/routes.js'
import { Canary } from './bird.js'
import { GLOBE_R, onGlobe } from './frames.js'
import { C, Kit } from './kit.js'
import { Level } from './level.js'

const RAD = Math.PI / 180
const CABLE_R = GLOBE_R + 0.16

// Land, cut into boards by altitude. See tools/build_geo.py for the file format.
const LAYERS = [
  { from: 0, to: 0.1, top: 0x8fa39a, side: 0x5f746f },
  { from: 0.1, to: 0.17, top: 0xa3b1a5, side: 0x74867e },
  { from: 0.17, to: 0.25, top: 0xc3cbc2, side: 0x8c9a92 },
  { from: 0, to: 0.14, top: 0xa4cb62, side: 0x3d5a2a },
  { from: 0.14, to: 0.22, top: 0xd6a55f, side: 0x6b4a2c },
  { from: 0.22, to: 0.31, top: 0xffffff, side: 0x8a7a68 },
]
const buffer = await fetch(`${import.meta.env.BASE_URL}geo/globe.bin`).then((r) => r.arrayBuffer())

function readLayers() {
  const view = new DataView(buffer)
  const count = view.getUint32(0, true)
  let at = 4 + count * 12
  return Array.from({ length: count }, (_, i) => {
    const [verts, tris, walls] = [0, 4, 8].map((o) => view.getUint32(4 + i * 12 + o, true))
    const read = (n, size, get) => {
      const out = Array.from({ length: n }, (_, j) => get(at + j * size))
      at += n * size
      return out
    }
    const u32 = (o) => view.getUint32(o, true)
    const i16 = (o) => view.getInt16(o, true) / 100
    return { tris: read(tris, 4, u32), walls: read(walls, 4, u32), coords: read(verts * 2, 2, i16) }
  })
}

function landMesh() {
  const position = []
  const normal = []
  const color = []
  const p = new THREE.Vector3()
  const q = new THREE.Vector3()
  const tint = new THREE.Color()
  readLayers().forEach(({ tris, walls, coords }, i) => {
    const { from, to, top, side } = LAYERS[i]
    const point = (v, r, out) => onGlobe(coords[v * 2], coords[v * 2 + 1], GLOBE_R + r, out)
    tint.set(top)
    for (const v of tris) {
      point(v, to, p)
      position.push(p.x, p.y, p.z)
      p.normalize()
      normal.push(p.x, p.y, p.z)
      color.push(tint.r, tint.g, tint.b)
    }
    tint.set(side)
    const n = new THREE.Vector3()
    for (let j = 0; j < walls.length; j += 2) {
      const [a, b] = [walls[j], walls[j + 1]]
      const corners = [[a, from], [b, from], [b, to], [a, from], [b, to], [a, to]].map(([v, r]) => point(v, r, new THREE.Vector3()))
      n.subVectors(corners[1], corners[0]).cross(q.subVectors(corners[2], corners[0])).normalize()
      for (const c of corners) {
        position.push(c.x, c.y, c.z)
        normal.push(n.x, n.y, n.z)
        color.push(tint.r, tint.g, tint.b)
      }
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
}

// A cable that follows the curve of the Earth through its waypoints.
function globeCurve(route) {
  const points = []
  for (let i = 0; i < route.length - 1; i++) {
    const a = onGlobe(route[i][0], route[i][1], 1)
    const b = onGlobe(route[i + 1][0], route[i + 1][1], 1)
    const steps = Math.max(1, Math.ceil(a.angleTo(b) / 0.05))
    for (let j = 0; j < steps; j++) points.push(a.clone().lerp(b, j / steps).setLength(CABLE_R))
  }
  points.push(onGlobe(...route.at(-1).slice(0, 2), CABLE_R))
  return new THREE.CatmullRomCurve3(points, false, 'centripetal')
}

// The point on Earth where the sun is overhead right now.
function sunDirection() {
  const now = new Date()
  const day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5
  const lat = -23.44 * Math.cos(((day + 10) / 365.25) * Math.PI * 2)
  const lon = 180 - (now.getUTCHours() + now.getUTCMinutes() / 60) * 15
  return onGlobe(lon, lat, 40)
}

export default class WorldLevel extends Level {
  constructor() {
    super()
    this.scene.background = new THREE.Color(C.table)
    this.home = { target: [0, -1.1, 0], yaw: 74 * RAD, pitch: 24 * RAD, w: 25, h: 26.5 }
    this.limits = { yaw: [-Infinity, Infinity], pitch: [-0.5, 1.35], zoom: [0.36, 1.2] }

    const sun = new THREE.DirectionalLight(0xfff0d8, 2.0)
    sun.position.copy(sunDirection())
    this.fill = new THREE.DirectionalLight(0xe6eef0, 1.05)
    this.add(sun, this.fill, new THREE.HemisphereLight(0xdfeaf0, 0x93a2a4, 1.6))

    const sea = new THREE.Mesh(new THREE.IcosahedronGeometry(GLOBE_R, 40), new THREE.MeshLambertMaterial({ color: 0x1c5a6e }))
    this.add(sea, landMesh())

    const cables = new Kit()
    for (const [a, b] of CABLE_PAIRS) cables.add(new THREE.TubeGeometry(globeCurve(cableRoute(a, b)), 260, 0.032, 5, false), 0xf0e7d0)
    this.add(cables.mesh({ cast: false }))

    this.pins()
    this.stand()
  }

  pins() {
    const baku = CITIES.find((c) => c.id === 'baku')
    const kl = CITIES.find((c) => c.id === 'kuala-lumpur')
    const up = new THREE.Vector3(0, 1, 0)
    const make = (lon, lat, color, withBird, birdSize = 0.85) => {
      const g = new THREE.Group()
      const k = new Kit()
      k.cyl(0.2, 0.22, 0.07, C.white, 0, 0, 0, 18)
      k.cyl(0.11, 0.11, 0.14, color, 0, 0.07, 0, 16)
      if (withBird) {
        k.cyl(0.022, 0.026, 0.62, C.woodDark, 0.32, 0, 0, 6)
        k.box(0.2, 0.03, 0.05, C.woodDark, 0.32, 0.6, 0)
      }
      g.add(k.mesh())
      const normal = onGlobe(lon, lat, 1)
      g.position.copy(normal).multiplyScalar(GLOBE_R + 0.14)
      g.quaternion.setFromUnitVectors(up, normal)
      if (withBird) {
        // Birds sit upright rather than straight out from the globe.
        const bird = new Canary(birdSize, lon)
        bird.root.position.set(0.32, 0.62, 0).applyMatrix4(g.updateMatrix() ?? g.matrix)
        bird.root.quaternion.setFromUnitVectors(up, normal.clone().multiplyScalar(0.35).add(up).normalize())
        bird.root.rotateY(lon * RAD)
        this.add(bird.root)
        this.birds.push(bird)
      }
      this.add(g)
      return { pos: g.position.clone(), top: g.position.clone().addScaledVector(normal, withBird ? 0.9 : 0.3).add(new THREE.Vector3(0, withBird ? 0.75 : 0, 0)), normal }
    }
    this.marks = [
      { id: 'pakistan', kind: 'protected', name: 'Pakistan', local: 'پاکستان', lang: 'ur', sub: '10 cities', target: { level: 'pakistan' }, order: 1, ...make(66.2, 33.4, C.green, true, 0.95) },
      { id: 'baku', station: 'shariqs-dorm', name: 'Baku', local: baku.local, lang: 'az', target: { level: 'city', cityId: 'baku' }, order: 2, ...make(baku.lon, baku.lat, 0xa9b0ae, false) },
      { id: 'kl', station: 'hussains-dorm', name: 'Kuala Lumpur', lang: 'ms', target: { level: 'city', cityId: 'kuala-lumpur' }, order: 2, ...make(kl.lon, kl.lat, C.green, true) },
      { id: 'note', kind: 'info', name: 'Simplified cable route', order: 6, pos: onGlobe(83.5, 5.2, CABLE_R), top: onGlobe(83.5, 5.2, CABLE_R), normal: onGlobe(83.5, 5.2, 1) },
    ]
  }

  // A brass stand. It turns with the camera, so the globe appears to spin inside it.
  stand() {
    const k = new Kit()
    const r = GLOBE_R + 0.95
    k.add(new THREE.TorusGeometry(r, 0.2, 10, 90, Math.PI * 1.12).rotateZ(-Math.PI * 0.62), C.brass)
    for (const s of [-1, 1]) k.cyl(0.24, 0.24, 1.3, C.brass, 0, s > 0 ? GLOBE_R - 0.1 : -GLOBE_R - 1.2, 0, 12)
    k.cyl(0.42, 0.42, 0.2, C.brass, 0, r - 0.12, 0, 14)
    k.lathe([[0, 0], [4.6, 0], [4.6, 0.3], [4.2, 0.5], [1.7, 0.75], [0.7, 1.15], [0.5, 1.9], [0, 1.9]], C.woodDark, 0, -13.05, 0, 48)
    k.add(new THREE.TorusGeometry(4.35, 0.09, 6, 60).rotateX(Math.PI / 2), C.brass, 0, -12.65, 0)
    this.standMesh = this.add(k.mesh({ cast: false }))
  }

  signs({ results }) {
    return this.marks.map((m) => {
      if (!m.station) return m
      const safe = m.id === 'kl'
      const kind = results[m.station] ?? (safe ? 'protected' : 'open')
      return { ...m, kind, sub: { protected: 'Hussain’s Dorm, protected', open: 'Shariq’s Dorm, no protection', caught: 'Intruder caught', lost: 'Lost, no alert' }[kind] }
    })
  }

  startStage(stage) {
    this.startConvoy(globeCurve(stage.route), 0.5, { thickness: 0.062, segments: 420 })
  }

  // Turns the globe to keep the packet in view.
  shot({ attack }) {
    if (!attack || !this.convoy) return null
    const p = this.convoy.position
    const lon = Math.atan2(p.x, p.z)
    const lat = Math.asin(p.y / p.length())
    return { target: [p.x * 0.32, p.y * 0.32, p.z * 0.32], yaw: lon - 0.05, pitch: lat * 0.72 + 0.16, w: 19, h: 18, rate: 3.2 }
  }

  update({ time, dt, reduced, results, engine }) {
    const yaw = engine.rig?.yaw ?? this.home.yaw
    this.standMesh.rotation.y = yaw
    this.fill.position.set(Math.sin(yaw - 0.5) * 20, 14, Math.cos(yaw - 0.5) * 20)
    this.birds.forEach((b, i) => {
      b.setAlarm(i === 1 && results['hussains-dorm'] === 'caught' && time % 5 < 1.2 ? 0.8 : 0, dt)
      b.update(time, reduced)
    })
  }
}
