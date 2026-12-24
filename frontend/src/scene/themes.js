import { C, Kit } from './kit.js'
import { boat, palm } from './parts.js'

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
  default: { ground: 0xb5b98a, blocks: 26 },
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
}
