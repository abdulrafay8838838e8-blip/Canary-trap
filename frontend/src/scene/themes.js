import * as THREE from 'three'
import { C, Kit, scatter, seeded } from './kit.js'
import { peak } from './landmarks/pakistan.js'
import { boat, palm, poplar } from './parts.js'

// A row of mountains along the back edge of a board.
function range(k, w, d, { count, height, rock, foot, snow = 2, depth = 0.45, back = 1.3, from = -1, to = 1 }) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const x = (from + (to - from) * t) * (w / 2 - 1.7)
    const h = height * (0.68 + 0.32 * Math.sin(i * 2.4 + 1))
    peak(k, x, -d / 2 + back, Math.min(2.7, 1.1 + h * 0.5), h, { seed: i * 3 + 2, rock, foot, snow, thin: depth })
  }
}
// Rows of crops.
function field(k, x, z, w, d, soil, crop, h = 0.1, ry = 0) {
  k.at(x, 0, z, ry, () => {
    k.box(w, 0.04, d, soil)
    const n = Math.floor(d / 0.2)
    for (let i = 0; i < n; i++) k.box(w - 0.1, h, 0.1, crop, 0, 0.03, -d / 2 + 0.12 + i * 0.2)
  })
}
const beyond = (z0) => (x, z, size) => z - size < z0

// ---------- Karachi's harbour ----------
const COAST = [[-11, 7.7], [-7, 7.4], [-3, 7.6], [1, 7.3], [4, 7.5], [7, 6.9], [11, 7.0]]
function karachiSea(level) {
  const k = new Kit()
  k.slab([...COAST, [11, 9], [-11, 9]], 0.03, 0x3f8ca3, 0.01)
  k.slab([...COAST.map(([x, z]) => [x, z - 0.75]), ...[...COAST].reverse().map(([x, z]) => [x, z + 0.12])], 0.05, 0xe3cd9c, 0)
  // Quay with cranes and containers
  k.box(4.4, 0.16, 1.5, C.concrete, -8.2, 0, 7.7)
  for (const x of [-9.4, -7.4]) k.at(x, 0.16, 7.8, 0, () => {
    for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) k.box(0.07, 1.6, 0.07, 0xd9553e, a, 0, b)
    k.box(0.75, 0.1, 0.75, 0xd9553e, 0, 1.6, 0)
    k.box(0.12, 0.12, 2.6, 0xd9553e, 0, 1.85, 0.5)
    k.bar([0, 2.6, 0], [0, 1.95, 1.7], 0.02, C.dark)
    k.box(0.1, 0.8, 0.1, 0xd9553e, 0, 1.85, 0)
    k.bar([0, 1.85, 1.4], [0, 1.0, 1.4], 0.012, C.dark)
  })
  for (let i = 0; i < 9; i++) k.box(0.55, 0.24, 0.26, [0x2f6b73, 0xb8503f, C.canary, 0x5f7f86][i % 4], -9.9 + (i % 5) * 0.62, 0.16 + Math.floor(i / 5) * 0.24, 7.25)
  for (let i = 0; i < 8; i++) palm(k, -4.6 + i * 1.95, 6.95, 0.6)
  level.add(k.mesh())
  level.boats = [[-8.4, 8.6, 0, 0xa9523a, C.white, 1.5], [0.6, 8.3, 0.2, 0x2f6b73, C.canary, 0.8], [5.6, 8.2, -0.3, 0xf1eee6, 0xb8503f, 0.8]].map(([x, z, ry, hull, stripe, s]) => {
    const b = new Kit()
    boat(b, 0, 0, 0, 0, hull, stripe, s < 1 ? C.white : null)
    const m = level.add(b.mesh())
    m.position.set(x, 0.05, z)
    m.rotation.y = ry
    m.scale.setScalar(s)
    return m
  })
}

// ---------- Hunza ----------
function hunzaValley(level) {
  const k = new Kit()
  const r = seeded('terraces')
  // Terraced fields step down towards the river on the left.
  const greens = [0x8fb04e, 0xa8bd58, 0x7a9f49, 0xc9c25e, 0x9cb553]
  const terrace = (x, z, steps, w, turn) => k.at(x, 0, z, turn, () => {
    for (let i = 0; i < steps; i++) {
      const h = (steps - i) * 0.2
      const wide = w - i * 0.12
      k.box(wide, h, 0.86, 0x9b8a72, 0, 0, -steps * 0.42 + i * 0.86)
      k.box(wide - 0.08, 0.05, 0.78, greens[(i + steps) % 5], 0, h, -steps * 0.42 + i * 0.86)
      for (let j = 0; j < 4; j++) k.box(wide - 0.3, 0.04, 0.06, greens[(i + 2) % 5], 0, h + 0.04, -steps * 0.42 + i * 0.86 - 0.28 + j * 0.18)
    }
  })
  terrace(-12.9, 1.2, 5, 3.4, 0.08)
  terrace(-13.0, -5.0, 6, 3.2, -0.05)
  terrace(-5.6, 10.2, 3, 5.4, 0.03)
  terrace(-1.4, -4.8, 4, 3.8, 0.04)
  // The Hunza river
  const river = [[14.9, 8.0], [10.6, 9.0], [6, 9.3], [2.4, 9.4], [1.8, 11.9]]
  const curve = new THREE.CatmullRomCurve3(river.map(([x, z]) => new THREE.Vector3(x, 0, z)))
  const edge = (side) => Array.from({ length: 26 }, (_, i) => {
    const p = curve.getPointAt(i / 25)
    const t = curve.getTangentAt(i / 25)
    return [p.x - t.z * side, Math.min(12, p.z + t.x * side)]
  })
  k.slab([...edge(1.15), ...edge(-1.15).reverse()], 0.025, 0xc7bca0, 0.0)
  k.slab([...edge(0.85), ...edge(-0.85).reverse()], 0.03, 0x5aa0a8, 0.01)
  for (let i = 0; i < 20; i++) k.rock(0.12 + r() * 0.2, 0xa39a88, 3 + r() * 11, 0.05, 8.0 + r() * 0.4 + (i % 2) * 2.2, 0.7, i)
  // Poplars in lines along the road
  for (let i = 0; i < 13; i++) poplar(k, -14.4 + i * 1.2, 3.05, 0.72 + r() * 0.25, i % 3 ? 0x7d9a44 : 0x93a94e)
  range(k, 30, 24, { count: 3, height: 3.4, rock: 0x8d8b88, foot: 0x8f9a68, snow: 0.6, from: 0.62, to: 1.0, back: 1.4 })
  level.add(k.mesh({ ground: null }))
}

// ---------- Haroonabad ----------
function haroonabadLand(level, w, d) {
  const k = new Kit()
  // Canal
  k.box(w, 0.03, 1.3, 0xc9b27e, 0, 0, 7.6)
  k.box(w, 0.035, 0.8, 0x5d9aa0, 0, 0.005, 7.6)
  k.box(1.35, 0.09, 1.5, C.concrete, 0.4, 0.01, 7.6)
  field(k, -8.6, -5.4, 4.2, 4.4, 0xb08d52, 0xe0bd58, 0.17)
  field(k, 2.6, -6.6, 5.0, 2.9, 0x8f6f4a, 0x6f9a4a, 0.15)
  field(k, -8.6, -1.9, 4.0, 1.6, 0x8f6f4a, 0x6f9a4a, 0.15)
  const r = seeded('cotton')
  const cotton = Array.from({ length: 150 }, () => [0.25 + r() * 4.7, 0.2, -7.9 + r() * 2.7, 0.5 + r() * 0.7])
  const puff = new Kit()
  puff.rock(0.075, 0xffffff)
  level.add(scatter(puff, cotton))
  // Dunes of the Cholistan
  for (const [x, z, rx, rz, h] of [[9.0, -5.6, 2.2, 2.6, 0.95], [7.4, -7.2, 2.0, 1.1, 0.62], [9.6, -1.6, 1.3, 1.8, 0.62], [9.4, 1.6, 1.4, 1.5, 0.42]]) k.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xe5c78f, x, 0, z, 0, 0.4, 0, rx, h, rz)
  level.add(k.mesh())
}

// ---------- Kuala Lumpur ----------
function klExtras(level) {
  const k = new Kit()
  // Monorail on a curved beam
  const line = [[-14.9, 1.35, 9.2], [-8, 1.35, 8.9], [-2, 1.35, 8.3], [4, 1.35, 8.7], [10, 1.35, 8.4], [14.9, 1.35, 7.2]]
  k.tube(line, 0.15, 0xc9ccc2, 60, 4)
  level.rail = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p)))
  for (let i = 0; i < 11; i++) {
    const p = level.rail.getPointAt((i + 0.5) / 11)
    k.cyl(0.11, 0.15, 1.3, 0xb5b9ae, p.x, 0, p.z, 10)
  }
  level.add(k.mesh())
  level.train = Array.from({ length: 4 }, (_, i) => {
    const t = new Kit()
    t.box(0.44, 0.42, 0.95, i % 3 ? C.white : 0xd9553e, 0, 0.05, 0)
    t.box(0.46, 0.15, 0.8, C.glass, 0, 0.24, 0)
    const m = level.add(t.mesh())
    m.visible = false
    return m
  })
  const drop = new Kit()
  drop.box(0.018, 0.5, 0.018, 0xbfd8de)
  const r = seeded('rain')
  level.rain = level.add(scatter(drop, Array.from({ length: 260 }, () => [(r() - 0.5) * 29, r() * 9, (r() - 0.5) * 23]), { cast: false }))
  level.rain.receiveShadow = false
  level.rain.visible = false
}
const ahead = new THREE.Vector3()
function klMoves(level, time, dt, still) {
  if (still) return
  const at = (time * 0.035) % 1.25
  level.train.forEach((m, i) => {
    const u = at - i * 0.034
    m.visible = u > 0 && u < 0.99
    if (!m.visible) return
    level.rail.getPointAt(u, m.position)
    level.rail.getPointAt(Math.min(1, u + 0.01), ahead)
    m.position.y += 0.12
    ahead.y += 0.12
    m.lookAt(ahead)
  })
  // A warm shower for ten seconds in every forty.
  level.rain.visible = time % 40 > 14 && time % 40 < 24
  level.rain.position.y = -((time * 9) % 4.5)
}

// ---------- Baku's bay ----------
const BAY = [[-15, 10.4], [-11, 9.3], [-6, 8.7], [0, 8.6], [5, 7.9], [9, 6.3], [12, 4.0], [15, 0.9]]
const bayEdge = (x) => {
  const i = Math.max(1, BAY.findIndex(([bx]) => bx >= x))
  const [a, b] = [BAY[i - 1], BAY[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}
function bakuSea(level) {
  const k = new Kit()
  k.slab([...BAY, [15, 12], [-15, 12]], 0.03, 0x3f8ca3, 0.01)
  const along = (off) => BAY.map(([x, z]) => [x, z - off])
  const strip = (near, far, color, y) => k.slab([...along(far), ...along(near).reverse()], 0.05, color, y)
  strip(-0.12, 1.25, 0xe4d6b6, 0.0)
  strip(-0.16, 0.02, 0xb39c74, 0.03)
  for (let i = 0; i < 14; i++) {
    const x = -14 + i * 2.05
    if (x < 14.4) palm(k, x, bayEdge(x) - 0.62, 0.62)
  }
  for (let i = 0; i < 9; i++) {
    const x = -13 + i * 3.05
    k.box(0.5, 0.05, 0.16, C.wood, x, 0.14, bayEdge(x) - 0.3)
    k.box(0.4, 0.09, 0.05, C.woodDark, x, 0.05, bayEdge(x) - 0.3)
  }
  // The pier
  k.box(0.7, 0.07, 2.5, C.wood, 3.2, 0.1, 9.5)
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.12, C.woodDark, 3.2 + s * 0.3, 0, 8.7 + i * 0.6, 6)
  level.add(k.mesh())
  level.boats = [[-7, 10.9, 0.2, 0xf1eee6, 0x3f7f93], [8.2, 9.4, -0.5, 0x2f6b73, C.canary], [12.6, 7.4, -0.8, 0xf1eee6, 0xb8503f]].map(([x, z, ry, hull, stripe]) => {
    const b = new Kit()
    boat(b, 0, 0, 0, 0, hull, stripe, C.white)
    const m = level.add(b.mesh())
    m.position.set(x, 0.05, z)
    m.rotation.y = ry
    return m
  })
}
const rockBoats = (level, time, dt, still) => level.boats.forEach((b, i) => {
  if (still) return
  b.rotation.z = Math.sin(time * 1.2 + i * 2) * 0.05
  b.position.y = 0.05 + Math.sin(time * 0.9 + i) * 0.02
})

// What makes each city's board feel like that city.
export const THEMES = {
  lahore: {
    ground: 0x9db274,
    lanes: [0.65, 6.0],
    crossRoads: [-8.25, 8.25],
    blocks: 40,
    walls: [0xe6cfa9, 0xd9a981, 0xf0e4cc, 0xc98f6c, 0xe9ddc6],
    trees: [['tree', 170, [0xffffff, 0xe6ffd0, 0xd6eac2, 0xf4ffd8]]],
    leaf: C.leaf,
    cars: 16,
  },
  baku: {
    ground: 0xcbb98d,
    warm: 0xffdfae,
    strength: 2.7,
    sun: [-15, 15, 12],
    crossSpan: [0.65, 7.4],
    lanes: [0.65, 6.0],
    spans: [[-15, 14.6], [-15, 8.8]],
    blocks: 34,
    walls: [0xdcc191, 0xe6d2a8, 0xcdb084, 0xd9bd8c, 0xeadfc4],
    height: [0.7, 1.9],
    trees: [['poplar', 60, [0x9fb58a, 0x8aa578, 0xb3c49a], [0.45, 0.75]]],
    keep: (x, z, size) => z + size > bayEdge(x) - 1.3,
    cars: 12,
    extra: bakuSea,
    animate: rockBoats,
  },
  islamabad: {
    ground: 0x98b06c,
    blocks: 26,
    walls: [0xf0eadc, 0xe6e4da, 0xdfe5e0, 0xe9ddc6],
    height: [0.6, 1.1],
    trees: [['tree', 150, [0xffffff, 0xd9f0c4, 0xc4dcae]]],
    keep: beyond(-6.6),
    extra: (level, w, d) => {
      const k = new Kit()
      range(k, w, d, { count: 8, height: 2.6, rock: 0x5f8450, foot: 0x74995a, depth: 0.5, back: 1.35 })
      level.add(k.mesh())
    },
  },
  karachi: {
    ground: 0xcdbb90,
    lanes: [0.65, 6.0],
    crossSpan: [0.65, 6.4],
    blocks: 38,
    walls: [0xe9e2d0, 0xd9d3c4, 0xcfd6d6, 0xe3cfa8, 0xc4cdcf],
    height: [0.9, 2.6],
    trees: [['palm', 34, [0xffffff, 0xe6ffd0], [0.45, 0.7]]],
    keep: (x, z, size) => z + size > 6.5,
    cars: 16,
    extra: karachiSea,
    animate: rockBoats,
  },
  peshawar: {
    ground: 0xbcb083,
    blocks: 34,
    walls: [0xc99a74, 0xd9b48c, 0xb5846a, 0xe3cfa8],
    trees: [['tree', 60, [0xffffff, 0xe0e8b8]]],
    leaf: 0x7d9150,
    keep: beyond(-6.3),
    extra: (level, w, d) => {
      const k = new Kit()
      range(k, w, d, { count: 7, height: 2.5, rock: 0xa58a66, foot: 0xb39b72 })
      level.add(k.mesh())
    },
  },
  quetta: {
    ground: 0xcdb58a,
    blocks: 24,
    walls: [0xd9c3a0, 0xc9b492, 0xe3d3b4, 0xbfa582],
    height: [0.5, 0.95],
    trees: [['tree', 34, [0xffffff, 0xe8d9a8], [0.5, 0.8]]],
    leaf: 0x8f9a55,
    warm: 0xffe9c4,
    keep: (x, z, size) => z - size < -5.9 || Math.abs(x) + size > 8.7,
    extra: (level, w, d) => {
      const k = new Kit()
      range(k, w, d, { count: 7, height: 4.0, rock: 0xa67f5c, foot: 0xbb9a70, depth: 0.55, back: 1.5 })
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) peak(k, s * (w / 2 - 1.0), -3.2 + i * 2.6, 1.0, 2.2 - i * 0.35, { seed: i * 4 + s, rock: 0xb18a64, foot: 0xc2a478, snow: 2, thin: 1.7 })
      level.add(k.mesh())
    },
  },
  multan: {
    ground: 0xd1b98a,
    blocks: 36,
    walls: [0xd9a981, 0xe3c290, 0xc98f6c, 0xeed9b0],
    trees: [['palm', 22, [0xffffff, 0xf0ffd8], [0.5, 0.85]], ['tree', 44, [0xffffff, 0xe6ffd0]]],
    leaf: 0x6f8f42,
    warm: 0xffe8c0,
  },
  faisalabad: {
    ground: 0xb7b385,
    blocks: 38,
    walls: [0xc98f6c, 0xdcb48a, 0xe9ddc6, 0xb5694c],
    trees: [['tree', 74, [0xffffff, 0xe6ffd0]]],
    extra: (level) => {
      const k = new Kit()
      for (const [x, z] of [[-8.8, -5.8], [7.6, -6.2], [8.8, 5.6]]) {
        k.box(1.7, 0.75, 1.1, 0xa5533a, x, 0, z)
        k.cyl(0.13, 0.2, 2.5, 0xa5533a, x + 0.6, 0, z - 0.2, 12)
        k.cyl(0.16, 0.16, 0.08, C.white, x + 0.6, 2.2, z - 0.2, 12)
      }
      level.add(k.mesh())
      level.blocked.push([-8.8, -5.8, 1.5], [7.6, -6.2, 1.5], [8.8, 5.6, 1.5])
    },
  },
  gilgit: {
    ground: 0xa8a87c,
    crossSpan: [0.65, 6.6],
    blocks: 18,
    walls: [0xc9b9a0, 0xb8a78c, 0xd9ccb4],
    height: [0.5, 0.85],
    trees: [['poplar', 60, [0xffffff, 0xe6f0b8], [0.55, 0.9], 0x7d9a44], ['tree', 22, [0xffffff]]],
    keep: (x, z, size) => (z - size < -5.7 && x > 0) || (z - size < -6.2) || (z > 6.6 - size),
    extra: (level, w, d) => {
      const k = new Kit()
      range(k, w, d, { count: 5, height: 5.2, rock: 0x86868a, foot: 0x98967c, snow: 0.5, from: -0.1, to: 1, back: 1.3 })
      range(k, w, d, { count: 2, height: 3.6, rock: 0x8d8b88, foot: 0x98967c, snow: 0.55, from: -1, to: -0.66, back: 1.3 })
      k.box(w, 0.03, 1.1, 0x6fa3a6, 0, 0.005, d / 2 - 0.75)
      for (let i = 0; i < 16; i++) k.rock(0.14 + (i % 4) * 0.05, 0xa39a88, -9.8 + i * 1.3, 0.05, d / 2 - 1.3 + (i % 3) * 0.45, 0.7, i)
      level.add(k.mesh())
    },
  },
  hunza: {
    ground: 0x93ad60,
    lanes: [2.05],
    spans: [[-15, 3.8]],
    crossSpan: [2.05, 8.4],
    look: -0.6,
    pitch: 0.66,
    blocks: 13,
    walls: [0xd9ccb4, 0xc9b9a0, 0xe6dcc8],
    height: [0.45, 0.8],
    trees: [
      ['tree', 74, [0xffffff, 0xffeef2, 0xffd9e2], [0.6, 1.05], 0xefb3c3],
      ['poplar', 34, [0xffffff, 0xe6f0b8], [0.6, 1.0], 0x7d9a44],
      ['tree', 24, [0xffffff, 0xe6ffd0]],
    ],
    cars: 3,
    keep: (x, z, size) => z - size < -8.6 || (x < -10.8 && z < 4 && z > -8.4) || (z > 7.2 && x > 0.6) || (Math.abs(x + 5.6) < 3.1 && z > 8.2)
      || (Math.abs(x + 1.4) < 2.2 && z < -2.6 && z > -7) || (x > 4 && z > 0.6 && z < 7.4),
    extra: hunzaValley,
  },
  haroonabad: {
    ground: 0xc9b377,
    blocks: 15,
    walls: [0xc98f6c, 0xb8704f, 0xe0c79c, 0xd9b48c],
    height: [0.45, 0.8],
    trees: [['tree', 34, [0xffffff, 0xf0f0b8]]],
    leaf: 0x7d9a4a,
    warm: 0xffe9c0,
    cars: 5,
    keep: (x, z, size) => z + size > 6.7 || (x < -5.6 && z < -0.7) || (x > -0.4 && x < 5.4 && z < -4.7) || x + size > 7.0,
    extra: haroonabadLand,
  },
  'kuala-lumpur': {
    ground: 0x7fa65a,
    blocks: 30,
    walls: [0xe6e9e2, 0xcfd9da, 0xdfe0d0, 0xb9c8cb],
    height: [0.9, 3.0],
    trees: [['palm', 46, [0xffffff, 0xd9ffd0], [0.55, 0.95]], ['tree', 120, [0xffffff, 0xc9f0c0, 0xb0e0b0]]],
    leaf: 0x4f8a45,
    sky: 1.7,
    pitch: 0.72,
    look: 0.2,
    cars: 14,
    keep: (x, z, size) => z + size > 7.2 && z - size < 9.6,
    extra: klExtras,
    animate: klMoves,
  },
}
