import { BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Vector2 } from 'three'
import { C } from './kit.js'

// Small things that many places share. All stand on y = 0 and face +z.
export function tree(k, x, z, s = 1, color = C.leaf) {
  k.at(x, 0, z, x * 3 + z, () => {
    k.cyl(0.06, 0.09, 0.5, C.woodDark, 0, 0, 0, 6)
    k.rock(0.42, color, 0, 0.82, 0, 0.95)
    k.rock(0.3, color, 0.2, 1.1, 0.08, 0.9, 1)
  }, s)
}
export function palm(k, x, z, s = 1) {
  k.at(x, 0, z, x + z, () => {
    k.tube([[0, 0, 0], [0.05, 0.9, 0], [0.16, 1.75, 0]], 0.055, 0x9a7d57, 6, 6)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      k.tube([[0.16, 1.75, 0], [0.16 + Math.cos(a) * 0.42, 1.95, Math.sin(a) * 0.42], [0.16 + Math.cos(a) * 0.8, 1.6, Math.sin(a) * 0.8]], 0.055, i % 2 ? C.leaf : C.leafDark, 5, 4)
    }
  }, s)
}
export function poplar(k, x, z, s = 1, color = 0x6d8a3f) {
  k.at(x, 0, z, x, () => {
    k.cyl(0.04, 0.05, 0.4, C.wood, 0, 0, 0, 5)
    k.cone(0.24, 1.9, color, 0, 0.3, 0, 7)
  }, s)
}
export function hedge(k, w, d, x, z, h = 0.28, color = C.leafDark) {
  k.box(w, h, d, color, x, 0, z)
}
export function car(k, x, z, ry, color) {
  k.at(x, 0, z, ry, () => {
    k.box(0.92, 0.17, 0.42, color, 0, 0.07, 0)
    k.box(0.5, 0.15, 0.36, C.glass, -0.04, 0.24, 0)
    k.box(0.44, 0.03, 0.37, color, -0.04, 0.39, 0)
    for (const [a, b] of [[-0.28, 0.2], [0.28, 0.2], [-0.28, -0.2], [0.28, -0.2]]) k.add(wheel(), C.dark, a, 0.08, b)
  })
}
const wheel = () => new CylinderGeometry(0.08, 0.08, 0.05, 8).rotateX(Math.PI / 2)

export function dish(k, x, y, z, s = 1, ry = 0.6) {
  k.at(x, y, z, ry, () => {
    k.cyl(0.03, 0.03, 0.3, C.steel, 0, 0, 0, 6)
    k.lathe([[0, 0], [0.14, 0.02], [0.26, 0.09], [0.32, 0.17], [0.3, 0.17], [0.13, 0.05], [0, 0.03]], 0xdfe3e2, 0, 0.3, 0, 14)
    k.bar([0, 0.32, 0], [0, 0.56, 0], 0.012, C.steel)
  }, s)
}
export function waterTank(k, x, y, z, color = 0x6f8fa0) {
  k.cyl(0.24, 0.24, 0.38, color, x, y + 0.1, z, 12)
  k.cyl(0.1, 0.22, 0.07, color, x, y + 0.48, z, 12)
}
export function parapet(k, w, d, h, color, y, t = 0.08) {
  k.box(w, h, t, color, 0, y, d / 2 - t / 2)
  k.box(w, h, t, color, 0, y, -d / 2 + t / 2)
  k.box(t, h, d - t * 2, color, w / 2 - t / 2, y, 0)
  k.box(t, h, d - t * 2, color, -w / 2 + t / 2, y, 0)
}
export function column(k, x, y, z, h, r = 0.09, color = C.white) {
  k.box(r * 2.9, 0.06, r * 2.9, color, x, y, z)
  k.cyl(r * 0.86, r, h - 0.14, color, x, y + 0.06, z, 14)
  k.box(r * 3, 0.08, r * 3, color, x, y + h - 0.08, z)
}
export function balcony(k, w, d, x, y, z, color = C.white, rail = C.dark) {
  k.box(w, 0.07, d, color, x, y, z)
  const n = Math.max(3, Math.round(w / 0.16))
  for (let i = 0; i <= n; i++) k.box(0.018, 0.26, 0.018, rail, x - w / 2 + 0.03 + ((w - 0.06) * i) / n, y + 0.07, z + d / 2 - 0.03)
  k.box(w, 0.03, 0.04, rail, x, y + 0.32, z + d / 2 - 0.03)
  for (const s of [-1, 1]) k.box(0.03, 0.03, d, rail, x + s * (w / 2 - 0.02), y + 0.32, z)
}
// A compound wall with a gap for the gate at the front.
export function yard(k, w, d, h, color, gate = 1.1, gateX = 0, cap = null) {
  const t = 0.1
  const parts = [
    [w, t, 0, -d / 2], [t, d, -w / 2, 0], [t, d, w / 2, 0],
    [w / 2 + gateX - gate / 2, t, -w / 2 + (w / 2 + gateX - gate / 2) / 2, d / 2],
    [w / 2 - gateX - gate / 2, t, w / 2 - (w / 2 - gateX - gate / 2) / 2, d / 2],
  ]
  for (const [a, b, x, z] of parts) {
    if (a <= 0) continue
    k.box(a, h, b, color, x, 0, z)
    if (cap !== null) k.box(a + 0.04, 0.05, b + 0.06, cap, x, h, z)
  }
  for (const s of [-1, 1]) k.box(0.18, h + 0.16, 0.18, cap ?? color, gateX + (s * gate) / 2, 0, d / 2)
}
export function charpai(k, x, z, ry = 0) {
  k.at(x, 0, z, ry, () => {
    k.box(0.72, 0.035, 0.38, 0xe2cfa4, 0, 0.17, 0)
    for (const [a, b] of [[-0.34, 0.17], [0.34, 0.17], [-0.34, -0.17], [0.34, -0.17]]) k.box(0.045, 0.23, 0.045, C.woodDark, a, 0, b)
  })
}

// A skin stretched over rings of points. Each ring is a list of [x, y, z],
// running clockwise when seen from above. Used for curved towers and shells.
export function loft(rings, { closed = true, capTop = true } = {}) {
  const n = rings[0].length
  const pos = rings.flat(2)
  const index = []
  const across = closed ? n : n - 1
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * n + j
      const b = i * n + ((j + 1) % n)
      index.push(a, b, a + n, b, b + n, a + n)
    }
  }
  if (capTop) for (let j = 1; j < n - 1; j++) index.push((rings.length - 1) * n, (rings.length - 1) * n + j, (rings.length - 1) * n + j + 1)
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  g.setAttribute('uv', new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  return g
}
export const oval = (cx, y, cz, rx, rz, n = 20, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = -(i / n) * Math.PI * 2
  const x = Math.cos(a) * rx
  const z = Math.sin(a) * rz
  return [cx + x * Math.cos(turn) - z * Math.sin(turn), y, cz + x * Math.sin(turn) + z * Math.cos(turn)]
})

// Extrudes a side view along z. Points are [x, y].
export function profile(points, depth) {
  return new ExtrudeGeometry(new Shape(points.map(([x, y]) => new Vector2(x, y))), { depth, bevelEnabled: false }).translate(0, 0, -depth / 2)
}
export function boat(k, x, y, z, ry, hull, stripe, sail = null) {
  k.at(x, y, z, ry, () => {
    k.add(profile([[-0.75, 0.22], [-0.52, -0.06], [0.45, -0.06], [0.85, 0.3], [0.72, 0.3], [-0.75, 0.26]], 0.4), hull)
    k.box(1.2, 0.05, 0.42, stripe, -0.08, 0.16, 0)
    k.box(0.3, 0.2, 0.28, C.white, -0.35, 0.22, 0)
    if (sail !== null) {
      k.cyl(0.02, 0.025, 1.1, C.woodDark, 0.12, 0.2, 0, 6)
      k.add(profile([[0, 0], [0.62, 0.1], [0, 0.85]], 0.015), sail, 0.14, 0.38, 0)
    }
  })
}
