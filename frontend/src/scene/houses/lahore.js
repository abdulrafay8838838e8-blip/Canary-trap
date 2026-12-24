import { ExtrudeGeometry, Path, RingGeometry, Shape, Vector2 } from 'three'
import { C } from '../kit.js'
import { balcony, column, dish, hedge, palm, parapet, tree, waterTank, yard } from '../parts.js'

// Each building faces +z on a lot of about 4.4 by 3.9. It returns where a bird would sit on its roof.

function rrta(k) {
  k.box(4.1, 0.08, 3.6, C.pavement, 0, 0, 0)
  k.box(3.2, 2.5, 2.2, 0xdfe0d8, 0, 0.08, -0.4)
  // Glass front behind green fins.
  k.box(2.9, 2.05, 0.08, C.glass, 0, 0.4, 0.72)
  for (let i = 0; i < 12; i++) k.box(0.07, 2.2, 0.26, i % 4 === 1 ? C.canary : C.green, -1.43 + i * 0.26, 0.34, 0.86)
  k.windowsAround(3.2, 2.2, 5, 3, 0.32, 0.42, 0.56, 0.72, C.glass, 0, 0.5, -0.4)
  k.box(1.3, 0.09, 0.85, C.green, 0, 0.78, 1.2)
  for (const x of [-0.55, 0.55]) k.cyl(0.035, 0.035, 0.72, C.steel, x, 0.08, 1.52, 8)
  k.box(0.62, 0.62, 0.05, C.dark, 0, 0.08, 1.0)
  k.box(3.35, 0.14, 2.36, 0xf0eee6, 0, 2.58, -0.4)
  k.box(0.9, 0.42, 0.7, 0xb8bdb9, -0.9, 2.72, -0.9)
  k.box(0.5, 0.26, 0.5, 0xa4aaa7, 0.1, 2.72, -1.0)
  k.bar([1.2, 2.7, -1.1], [1.2, 4.1, -1.1], 0.03, C.steel)
  for (const y of [3.2, 3.6]) k.rod(0.018, 0.5, C.steel, 1.2, y, -1.1)
  hedge(k, 1.1, 0.24, -1.35, 1.5)
  hedge(k, 1.1, 0.24, 1.35, 1.5)
  return [0.75, 2.72, 0.2]
}

function hq(k) {
  // A corner building with a giant chat bubble on its roof.
  k.box(4, 0.07, 3.5, C.pavement)
  k.box(3.1, 1.15, 2.3, 0xd98f5c, 0, 0.07, -0.35)
  k.box(3.3, 0.1, 2.5, C.white, 0, 1.22, -0.35)
  k.box(2.7, 1.0, 2.0, 0xe9d9ba, -0.2, 1.32, -0.45)
  k.box(2.9, 0.1, 2.2, C.white, -0.2, 2.32, -0.45)
  k.box(1.7, 0.8, 0.06, C.glass, -0.5, 0.28, 0.82)
  for (let i = 0; i < 6; i++) k.box(0.3, 0.05, 0.55, i % 2 ? C.white : 0x2f7f86, -1.25 + i * 0.3, 1.0, 1.06, 0, 0.35)
  k.box(0.5, 0.86, 0.06, C.woodDark, 1.0, 0.07, 0.82)
  k.windows(3, 1, 0.5, 0.5, 0.82, 0, C.glass, -0.2, 1.55, 0.56, C.white)
  k.at(-0.2, 2.6, 0.1, 0, () => {
    k.bar([-0.5, -0.2, 0], [-0.5, 0.3, 0], 0.04, C.dark)
    k.bar([0.5, -0.2, 0], [0.5, 0.3, 0], 0.04, C.dark)
    k.box(1.9, 0.95, 0.16, 0x2f7f86, 0, 0.25, 0)
    k.slab([[-0.62, -0.08], [-0.62, 0.08], [-0.2, 0.08], [-0.2, -0.08]], 0.14, 0x2f7f86, 0.12)
    for (const x of [-0.5, 0, 0.5]) k.ball(0.13, C.white, x, 0.73, 0.1, 1, 10)
  })
  dish(k, 0.9, 2.42, -0.9, 1.1)
  waterTank(k, -1.2, 2.42, -1.0)
  k.box(0.5, 0.34, 0.3, 0x2f7f86, 1.5, 0.07, 1.35)
  return [1.0, 2.42, 0.2]
}

function studio(k) {
  // Saw-tooth roof with big north lights.
  k.box(4, 0.07, 3.5, C.pavement)
  k.box(3.3, 1.35, 2.4, 0xc9d4d2, 0, 0.07, -0.3)
  for (let i = 0; i < 3; i++) {
    k.at(-1.1 + i * 1.1, 1.42, -0.3, 0, () => {
      k.add(sawtooth(1.1, 0.78, 2.4), 0x5f7f86)
      k.box(0.05, 0.6, 2.1, 0xd9e6e6, 0.53, 0.06, 0)
    })
  }
  const panels = [0xd9694a, 0xf0c04a, 0x3f7f93, 0xe9e1cd, 0x3f7f93, 0xd9694a, 0xe9e1cd, 0xf0c04a]
  panels.forEach((c, i) => k.box(0.4, 0.58, 0.06, c, -1.42 + (i % 4) * 0.42, 0.2 + Math.floor(i / 4) * 0.6, 0.93))
  k.box(1.15, 1.1, 0.06, C.glass, 0.95, 0.07, 0.93)
  k.box(0.04, 1.1, 0.08, C.white, 0.95, 0.07, 0.95)
  k.box(1.4, 0.07, 0.6, C.dark, 0.95, 1.2, 1.15)
  tree(k, -1.6, 1.4, 0.75)
  return [0, 2.2, 0.4]
}
function sawtooth(w, h, d) {
  const s = new Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, 0.06]].map(([a, b]) => new Vector2(a, b)))
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2)
}

function taha(k) {
  // White cubes, a cantilevered upper floor, a wall of glass and a pool.
  k.box(4.4, 0.06, 3.9, 0xa9bd86)
  k.box(3.1, 0.06, 2.5, 0xe8e6de, -0.5, 0.06, -0.6)
  k.box(2.3, 1.05, 1.9, C.white, -0.8, 0.12, -0.8)
  k.box(2.1, 0.85, 0.06, C.glass, -0.8, 0.2, 0.17)
  for (const x of [-1.45, -0.8, -0.15]) k.box(0.04, 0.9, 0.08, C.dark, x, 0.17, 0.18)
  k.box(3.5, 1.0, 1.75, 0xfaf8f2, 0.15, 1.17, -0.35)
  k.box(2.5, 0.72, 0.06, C.glass, 0.35, 1.31, 0.54)
  for (const x of [-0.5, 0.35, 1.2]) k.box(0.04, 0.76, 0.08, C.dark, x, 1.29, 0.55)
  k.box(0.85, 1.0, 0.07, C.wood, -1.15, 1.17, 0.55)
  k.box(3.66, 0.1, 1.95, 0xdedbd1, 0.15, 2.17, -0.35)
  k.box(1.3, 0.75, 1.1, C.white, -0.7, 2.27, -0.6)
  k.box(1.05, 0.5, 0.05, C.glass, -0.7, 2.38, -0.03)
  k.box(1.45, 0.08, 1.25, 0xdedbd1, -0.7, 3.02, -0.6)
  k.box(0.09, 1.05, 0.09, C.dark, 1.72, 0.12, 0.35)
  k.box(1.7, 0.1, 1.05, 0xefece2, 1.15, 0.06, 1.25)
  k.box(1.5, 0.03, 0.85, 0x3f9bb5, 1.15, 0.155, 1.25)
  for (const x of [-0.4, 0.05]) k.box(0.24, 0.1, 0.62, 0xf4e7c5, x, 0.12, 1.25)
  palm(k, -1.85, 1.35, 0.95)
  palm(k, 1.85, -1.4, 1.05)
  return [1.3, 2.27, 0.1]
}

function rayan(k) {
  // Red brick, white arches, a deep veranda and a round driveway.
  k.box(4.4, 0.06, 3.9, 0x9db177)
  k.add(ring(0.62, 1.08), 0xc9a981, 0, 0.075, 1.12)
  k.cyl(0.6, 0.6, 0.09, C.leaf, 0, 0.06, 1.12, 24)
  tree(k, 0, 1.12, 0.6, 0xb8505a)
  k.box(3.6, 1.45, 1.9, C.brick, 0, 0.06, -0.85)
  k.box(3.76, 0.1, 2.06, C.white, 0, 1.51, -0.85)
  k.box(1.7, 0.95, 1.7, C.brick, 0, 1.61, -0.9)
  k.gable(2.0, 0.6, 2.0, C.brickDark, 0, 2.56, -0.9)
  k.arch(0.44, 0.7, 0.05, C.glass, 0, 1.75, -0.07, 0, 0)
  for (const s of [-1, 1]) {
    k.gable(1.0, 0.42, 2.05, C.brickDark, s * 1.35, 1.61, -0.85, 0)
    k.box(0.22, 1.0, 0.22, C.brickDark, s * 1.35, 1.75, -1.35)
  }
  // Veranda: five arches in front of a shaded wall.
  k.box(3.4, 0.08, 0.75, 0xd9cdb4, 0, 0.06, 0.42)
  k.box(3.5, 0.14, 0.82, C.white, 0, 1.12, 0.42)
  for (let i = 0; i < 6; i++) k.cyl(0.055, 0.065, 0.8, C.white, -1.6 + i * 0.64, 0.14, 0.74, 10)
  for (let i = 0; i < 5; i++) {
    k.add(archTop(0.56, 0.26, 0.1), C.white, -1.28 + i * 0.64, 0.9, 0.69)
    k.arch(0.34, 0.72, 0.04, i === 2 ? C.woodDark : 0x5b3a30, -1.28 + i * 0.64, 0.14, 0.09, 0, 0)
  }
  hedge(k, 0.3, 1.3, -1.95, 1.05)
  hedge(k, 0.3, 1.3, 1.95, 1.05)
  return [0, 3.14, -0.9]
}
const ring = (a, b) => new RingGeometry(a, b, 32).rotateX(-Math.PI / 2)
function archTop(w, h, d) {
  const s = new Shape([[-w / 2 - 0.05, 0], [w / 2 + 0.05, 0], [w / 2 + 0.05, h], [-w / 2 - 0.05, h]].map(([a, b]) => new Vector2(a, b)))
  const hole = new Path()
  hole.absellipse(0, 0.001, w / 2, h * 0.8, 0, Math.PI)
  s.holes.push(hole)
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 })
}

function ali(k) {
  // Tall and narrow, with a roof terrace, pergola and dish.
  k.box(4.2, 0.06, 3.8, C.pavement)
  const w = 2.5
  k.box(w, 3.3, 2.1, 0xe3d2ae, 0, 0.06, -0.5)
  for (let f = 0; f < 3; f++) {
    const y = 0.06 + f * 1.1
    k.box(w + 0.16, 0.09, 2.26, 0xc08e5c, 0, y + 1.03, -0.5)
    k.windows(2, 1, 0.46, 0.56, 1.1, 0, C.glass, 0, y + 0.28, 0.57, C.white)
    if (f) balcony(k, 1.9, 0.46, 0, y - 0.03, 0.78, 0xe9dcc0)
  }
  k.box(0.46, 0.82, 0.06, C.woodDark, 0, 0.06, 0.58)
  for (const x of [-1.27, 1.27]) k.windows(1, 3, 0.05, 0.5, 0, 1.1, C.glass, x, 0.38, -0.4)
  k.at(0, 3.45, -0.5, 0, () => {
    parapet(k, w + 0.1, 2.2, 0.26, 0xe3d2ae, 0)
    k.box(0.75, 0.7, 0.7, 0xd6c096, -0.8, 0, -0.65)
    for (const [x, z] of [[-0.05, -0.75], [1.05, -0.75], [-0.05, 0.65], [1.05, 0.65]]) k.box(0.07, 0.95, 0.07, C.wood, x, 0, z)
    for (let i = 0; i < 7; i++) k.box(1.4, 0.05, 0.07, C.wood, 0.5, 0.95, -0.75 + i * 0.235)
    k.box(0.7, 0.18, 0.3, 0x3f7f93, 0.5, 0, -0.5)
    k.box(0.3, 0.14, 0.3, C.woodLight, 0.5, 0, 0.05)
  })
  dish(k, -0.85, 4.15, -1.15, 1.35)
  tree(k, -1.7, 1.2, 0.95)
  yard(k, 4.1, 3.7, 0.42, 0xd6c096, 1.2, 0.9, C.white)
  return [-0.85, 3.7, 0.5]
}

function abdulrafay(k) {
  // White columns, a dome and a symmetrical garden with a fountain.
  k.box(4.4, 0.06, 3.9, 0x92aa6a)
  k.box(0.72, 0.03, 1.9, 0xe4d9c2, 0, 0.06, 1.0)
  k.box(3.3, 0.16, 2.0, 0xe4dfd2, 0, 0.06, -0.85)
  k.box(2.9, 1.35, 1.6, C.white, 0, 0.22, -0.95)
  for (const s of [-1, 1]) {
    k.box(0.95, 1.1, 1.35, 0xf6f3ea, s * 1.6, 0.22, -0.95)
    k.box(1.07, 0.1, 1.47, C.white, s * 1.6, 1.32, -0.95)
    k.windows(2, 1, 0.24, 0.52, 0.42, 0, C.glass, s * 1.62, 0.5, -0.26, C.white)
  }
  k.box(3.04, 0.12, 1.74, C.white, 0, 1.57, -0.95)
  // Portico
  k.box(1.9, 0.1, 0.8, 0xe4dfd2, 0, 0.12, 0.25)
  k.box(1.5, 0.05, 0.25, 0xe4dfd2, 0, 0.06, 0.72)
  for (const x of [-0.78, -0.28, 0.28, 0.78]) column(k, x, 0.22, 0.48, 1.22, 0.085)
  k.box(1.95, 0.14, 0.75, C.white, 0, 1.44, 0.24)
  k.gable(0.78, 0.36, 1.98, C.white, 0, 1.58, 0.24, Math.PI / 2)
  k.arch(0.42, 0.92, 0.05, C.woodDark, 0, 0.22, -0.13, 0, 0)
  for (const x of [-0.62, 0.62]) k.arch(0.26, 0.72, 0.05, C.glass, x, 0.34, -0.13, 0, 0)
  // Drum and dome
  k.cyl(0.74, 0.78, 0.34, C.white, 0, 1.69, -0.95, 24)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    k.box(0.12, 0.2, 0.05, C.glass, Math.sin(a) * 0.75, 1.76, -0.95 + Math.cos(a) * 0.75, a)
  }
  k.cyl(0.82, 0.82, 0.06, C.white, 0, 2.03, -0.95, 24)
  k.dome(0.74, 0xe9e4d6, 0, 2.09, -0.95, 1.02, 28)
  k.cyl(0.1, 0.12, 0.16, C.white, 0, 2.82, -0.95, 10)
  k.ball(0.07, C.brass, 0, 3.05, -0.95)
  // Garden
  k.cyl(0.4, 0.42, 0.12, C.white, 0, 0.09, 1.28, 24)
  k.cyl(0.34, 0.34, 0.02, 0x5fa4b8, 0, 0.2, 1.28, 24)
  k.cyl(0.05, 0.07, 0.26, C.white, 0, 0.2, 1.28, 8)
  k.cyl(0.17, 0.05, 0.05, C.white, 0, 0.44, 1.28, 14)
  for (const s of [-1, 1]) {
    for (const z of [0.55, 1.05, 1.55]) k.cone(0.16, 0.62, C.leafDark, s * 0.72, 0.06, z, 9)
    hedge(k, 1.05, 0.14, s * 1.42, 0.62, 0.2)
    hedge(k, 1.05, 0.14, s * 1.42, 1.62, 0.2)
    hedge(k, 0.14, 0.9, s * 1.88, 1.12, 0.2)
    k.box(0.75, 0.08, 0.5, s > 0 ? 0xc65a4e : 0xe0a93c, s * 1.4, 0.06, 1.12)
  }
  return [0, 3.05, -0.95]
}

function mateen(k) {
  // Low and wide: stone walls around a courtyard with one big tree.
  k.box(4.4, 0.06, 3.9, 0xb9b08f)
  const stone = [0xb7a88c, 0xa99a7f, 0xc3b598]
  const wing = (w, d, x, z, h = 0.92) => {
    k.box(w, h, d, stone[0], x, 0.06, z)
    for (let i = 0; i < w * d * 2.2; i++) {
      const u = ((i * 0.618) % 1) - 0.5
      const v = ((i * 0.377) % 1) * (h - 0.16)
      k.box(0.24, 0.1, 0.02, stone[1 + (i % 2)], x + u * (w - 0.3), 0.1 + v, z + d / 2 + 0.005)
    }
    k.box(w + 0.18, 0.1, d + 0.18, 0x8a5d3f, x, 0.06 + h, z)
  }
  wing(4.1, 0.95, 0, -1.35)
  wing(0.95, 1.95, -1.58, 0.1)
  wing(0.95, 1.95, 1.58, 0.1)
  wing(1.35, 0.7, -1.38, 1.4)
  wing(1.35, 0.7, 1.38, 1.4)
  k.box(1.1, 0.12, 0.6, 0x8a5d3f, 0, 1.0, 1.4)
  for (const s of [-1, 1]) k.box(0.1, 0.96, 0.1, C.woodDark, s * 0.5, 0.06, 1.62)
  k.box(2.0, 0.03, 1.7, 0xd8c9a4, 0, 0.06, 0.05)
  k.windows(4, 1, 0.34, 0.5, 0.48, 0, C.glass, 0, 0.3, -0.87, C.woodDark)
  for (const s of [-1, 1]) k.windows(2, 1, 0.3, 0.4, 0.5, 0, C.warm, s * 1.38, 0.34, 1.77, C.woodDark)
  // The tree
  k.cyl(0.5, 0.54, 0.16, stone[1], 0, 0.08, 0.05, 12)
  k.tube([[0, 0.1, 0.05], [0.06, 0.8, 0.02], [-0.04, 1.5, 0.08]], 0.13, C.woodDark, 8, 7)
  k.bar([0.04, 1.0, 0.04], [0.55, 1.65, 0.2], 0.06, C.woodDark)
  k.bar([0.02, 1.05, 0.04], [-0.52, 1.6, -0.15], 0.06, C.woodDark)
  for (const [x, y, z, r] of [[0, 2.0, 0.05, 0.66], [0.62, 1.82, 0.24, 0.5], [-0.6, 1.8, -0.14, 0.52], [0.1, 1.9, 0.6, 0.44], [-0.1, 1.95, -0.55, 0.46]]) k.rock(r, y > 1.9 ? C.leafLight : C.leaf, x, y, z, 0.8, x * 5)
  return [1.55, 1.08, 0.2]
}

function butt(k) {
  // The warmest house on the street: balconies, an open gate, a tandoor and a long table.
  k.box(4.4, 0.06, 3.9, 0xd2b48a)
  k.box(3.1, 1.25, 1.8, 0xe8a35c, -0.3, 0.06, -0.95)
  k.box(3.26, 0.1, 1.96, C.white, -0.3, 1.31, -0.95)
  k.box(2.6, 1.1, 1.6, 0xf0c27c, -0.45, 1.41, -1.0)
  k.box(2.76, 0.1, 1.76, C.white, -0.45, 2.51, -1.0)
  k.box(1.1, 1.0, 1.3, 0xe8a35c, 0.8, 1.41, -1.05)
  k.box(1.24, 0.1, 1.44, C.white, 0.8, 2.41, -1.05)
  balcony(k, 2.3, 0.5, -0.45, 1.38, 0.05, C.white, 0x3f7f6a)
  balcony(k, 0.95, 0.42, 0.85, 1.38, -0.2, C.white, 0x3f7f6a)
  k.windows(3, 1, 0.4, 0.56, 0.72, 0, C.warm, -0.45, 1.68, -0.19, 0x3f7f6a)
  k.windows(3, 1, 0.42, 0.5, 0.95, 0, C.warm, -0.3, 0.45, -0.04, 0x3f7f6a)
  k.box(0.48, 0.86, 0.06, 0x3f7f6a, -0.78, 0.06, -0.04)
  // Washing on the roof
  k.bar([-1.6, 2.61, -0.5], [-1.6, 3.15, -0.5], 0.025, C.steel)
  k.bar([0.1, 2.61, -0.5], [0.1, 3.15, -0.5], 0.025, C.steel)
  k.bar([-1.6, 3.12, -0.5], [0.1, 3.12, -0.5], 0.01, C.dark)
  ;[0xd9694a, 0x3f7f93, C.white, 0xf0c04a, 0x7a5c8a].forEach((c, i) => k.box(0.24, 0.34, 0.02, c, -1.4 + i * 0.33, 2.78, -0.5))
  waterTank(k, 0.8, 2.51, -1.2, 0x3f7f93)
  // Tandoor and table
  k.lathe([[0.3, 0], [0.34, 0.16], [0.27, 0.36], [0.16, 0.42], [0.14, 0.4], [0.2, 0.3]], 0xa86a45, 1.6, 0.06, 0.85, 16)
  k.cyl(0.13, 0.13, 0.02, 0xd9552e, 1.6, 0.38, 0.85, 12)
  k.box(2.3, 0.06, 0.5, C.wood, -0.35, 0.4, 0.98)
  for (const [x, z] of [[-1.4, 0.8], [0.7, 0.8], [-1.4, 1.16], [0.7, 1.16]]) k.box(0.06, 0.36, 0.06, C.woodDark, x, 0.06, z)
  k.box(2.3, 0.05, 0.2, C.woodLight, -0.35, 0.25, 0.55)
  k.box(2.3, 0.05, 0.2, C.woodLight, -0.35, 0.25, 1.42)
  for (let i = 0; i < 6; i++) k.cyl(0.09, 0.07, 0.035, [C.white, 0xd9694a, 0xf0c04a][i % 3], -1.25 + i * 0.36, 0.46, 0.98 + (i % 2 ? 0.08 : -0.08), 10)
  yard(k, 4.3, 3.8, 0.36, 0xe8a35c, 1.4, 1.0, C.white)
  k.box(0.04, 0.5, 0.62, 0x3f7f6a, 0.32, 0.06, 2.2, 0.35)
  k.box(0.04, 0.5, 0.62, 0x3f7f6a, 1.68, 0.06, 2.2, -0.35)
  tree(k, -1.85, 1.3, 0.85, C.leafLight)
  return [-0.9, 2.61, -0.2]
}

export default { rrta, hq, studio, taha, rayan, ali, abdulrafay, mateen, butt }
