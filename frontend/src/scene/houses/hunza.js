import { C } from '../kit.js'
import { balcony, poplar, profile } from '../parts.js'

const STONES = [0x9b9384, 0x8a8274, 0xaca392]
function stoneBase(k, w, h, d, x, y, z) {
  k.box(w, h, d, STONES[0], x, y, z)
  const n = Math.round(w * h * 9)
  for (let i = 0; i < n; i++) k.box(0.2, 0.1, 0.02, STONES[1 + (i % 2)], x - w / 2 + 0.14 + ((i * 0.383) % (w - 0.28)), y + 0.05 + ((i * 0.227) % (h - 0.12)), z + d / 2 + 0.006)
}

function inn(k) {
  // A big timber and stone hotel with balconies, warm windows and its name on the roof.
  k.box(4.5, 0.07, 3.9, 0xb3a98f)
  stoneBase(k, 3.7, 0.85, 1.9, 0, 0.07, -0.6)
  k.box(3.6, 1.6, 1.8, C.wood, 0, 0.92, -0.6)
  for (let i = 0; i < 5; i++) k.box(3.64, 0.03, 1.84, C.woodDark, 0, 1.1 + i * 0.3, -0.6)
  k.gable(4.1, 0.95, 2.5, 0x6b3f2c, 0, 2.52, -0.6)
  k.gable(1.35, 0.8, 1.2, 0x6b3f2c, 0, 2.5, 0.4, Math.PI / 2)
  k.box(1.1, 1.6, 0.4, C.woodLight, 0, 0.92, 0.42)
  for (const f of [0, 1]) {
    for (const s of [-1, 1]) {
      balcony(k, 1.15, 0.46, s * 1.2, 0.95 + f * 0.8, 0.5, C.woodLight, C.woodDark)
      k.windows(2, 1, 0.34, 0.46, 0.52, 0, C.warm, s * 1.2, 1.1 + f * 0.8, 0.31, C.white)
    }
    k.windows(2, 1, 0.3, 0.46, 0.46, 0, C.warm, 0, 1.1 + f * 0.8, 0.63, C.white)
  }
  k.box(0.7, 0.72, 0.06, C.warm, 0, 0.07, 0.4)
  k.box(1.2, 0.08, 0.7, 0x6b3f2c, 0, 0.84, 0.68)
  // The sign on the ridge
  for (const x of [-1.1, 1.1]) k.box(0.06, 0.8, 0.06, C.woodDark, x, 3.1, -0.45)
  k.box(2.7, 0.52, 0.09, 0x2f7f86, 0, 3.4, -0.4)
  for (const [i, w] of [0.42, 0.3, 0.5, 0.28, 0.36].entries()) k.box(w, 0.16, 0.03, C.white, -1.0 + i * 0.5, 3.58, -0.34)
  k.box(0.36, 1.4, 0.36, STONES[1], -1.5, 2.4, -1.0)
  poplar(k, -2.0, 1.3, 1.0)
  poplar(k, 2.0, 1.4, 0.9)
  for (let i = 0; i < 3; i++) k.box(0.5, 0.05, 0.24, [0xd9694a, C.canary, 0x3f7f93][i], -1.2 + i * 1.2, 0.2, 1.3)
  return [1.3, 3.3, -0.6]
}

function archive(k) {
  // A squat stone and timber record house at the foot of the fort.
  k.box(4.1, 0.06, 3.6, 0xa9a27c)
  stoneBase(k, 2.9, 1.25, 2.0, 0, 0.06, -0.5)
  for (const y of [0.42, 0.84, 1.26]) k.box(2.98, 0.08, 2.08, C.woodDark, 0, y, -0.5)
  k.box(2.2, 0.75, 1.5, 0xefe7d6, 0, 1.34, -0.6)
  k.box(3.2, 0.1, 2.3, C.wood, 0, 1.3, -0.5)
  k.box(2.5, 0.12, 1.8, C.wood, 0, 2.09, -0.6)
  k.windows(3, 1, 0.24, 0.32, 0.6, 0, C.dark, 0, 1.52, 0.16, C.woodDark)
  k.arch(0.6, 0.98, 0.07, C.woodDark, 0, 0.06, 0.5)
  k.arch(0.44, 0.82, 0.09, C.wood, 0, 0.06, 0.5)
  for (const s of [-1, 1]) k.box(0.26, 0.32, 0.05, C.warm, s * 0.95, 0.5, 0.51)
  k.box(0.5, 0.34, 0.5, C.wood, 0, 2.21, -0.6)
  k.hip(0.7, 0.26, 0.7, C.woodLight, 0, 2.55, -0.6)
  return [0.85, 2.21, -0.4]
}

function boathouse(k) {
  // A jetty with bright boats and a tiny ticket office on stilts.
  k.box(3.9, 0.06, 3.5, 0xcfc4a4)
  k.box(1.9, 0.1, 1.6, C.wood, -0.6, 0.35, -0.6)
  for (const x of [-1.4, 0.2]) for (const z of [-1.2, 0]) k.cyl(0.06, 0.06, 0.36, C.woodDark, x, 0.04, z, 7)
  k.box(1.5, 0.95, 1.2, 0x3f9ba3, -0.6, 0.45, -0.7)
  k.gable(1.8, 0.55, 1.6, 0xd9553e, -0.6, 1.4, -0.7)
  k.box(0.7, 0.42, 0.05, C.dark, -0.75, 0.8, -0.08)
  k.box(0.9, 0.06, 0.26, C.woodLight, -0.75, 0.76, 0.05)
  k.box(1.0, 0.2, 0.04, C.canary, -0.6, 1.24, -0.06)
  k.box(0.62, 0.08, 2.6, C.woodLight, 1.0, 0.18, 0.5)
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.cyl(0.045, 0.045, 0.42, C.woodDark, 1.0 + s * 0.3, 0, -0.6 + i * 0.55, 6)
  ;[[0.25, 1.0, 0xd9553e, C.white], [0.2, 1.55, C.canary, 0x2f5fa3], [1.75, 0.3, 0x2f5fa3, C.canary]].forEach(([x, z, a, b]) => k.at(x, 0.12, z, Math.PI / 2 * (x > 1 ? 1 : 0), () => {
    k.add(profile([[-0.55, 0.2], [-0.38, 0], [0.36, 0], [0.62, 0.24], [-0.55, 0.22]], 0.34), a)
    k.box(0.86, 0.04, 0.36, b, -0.04, 0.15, 0)
  }))
  k.cyl(0.02, 0.02, 1.3, C.steel, -1.6, 0.06, 0.8, 6)
  k.box(0.4, 0.22, 0.02, 0xd9553e, -1.4, 1.1, 0.8)
  return [-0.6, 1.95, -0.7]
}

function cafe(k) {
  // A terrace café underneath blossom trees.
  k.box(4.3, 0.06, 3.8, 0xc9b892)
  k.box(2.2, 1.05, 1.4, 0xf0e4d2, -0.7, 0.06, -0.95)
  k.gable(2.6, 0.6, 1.9, 0x8a4f3a, -0.7, 1.11, -0.95)
  k.box(1.1, 0.5, 0.05, C.dark, -0.95, 0.45, -0.23)
  k.box(1.25, 0.07, 0.3, C.woodLight, -0.95, 0.42, -0.12)
  for (let i = 0; i < 7; i++) k.box(0.18, 0.05, 0.55, i % 2 ? C.white : 0xd98a9c, -1.5 + i * 0.18, 1.0, 0.02, 0, 0.32)
  k.box(0.4, 0.78, 0.05, C.wood, 0.1, 0.06, -0.23)
  const table = (x, z, c) => {
    k.cyl(0.24, 0.24, 0.04, C.white, x, 0.34, z, 16)
    k.cyl(0.025, 0.025, 0.3, C.dark, x, 0.06, z, 6)
    for (const s of [-1, 1]) k.box(0.18, 0.2, 0.18, c, x + s * 0.38, 0.06, z)
  }
  table(-1.2, 0.75, 0xd98a9c)
  table(0.0, 1.05, 0x5f9a8a)
  table(1.15, 0.45, 0xd98a9c)
  for (const [x, z, s] of [[1.4, -0.9, 1.5], [-1.75, 1.35, 1.15], [1.6, 1.35, 1.2]]) {
    k.at(x, 0.05, z, x, () => {
      k.tube([[0, 0, 0], [0.05, 0.45, 0], [0, 0.85, 0.03]], 0.06, 0x6b4634, 5, 6)
      for (const [a, b, c, r] of [[0, 1.12, 0, 0.4], [0.32, 0.98, 0.1, 0.29], [-0.3, 0.98, -0.08, 0.3], [0.02, 1.0, 0.32, 0.26]]) k.rock(r, a ? 0xf3c3cf : 0xeba9bb, a, b, c, 0.85, a * 6)
    }, s)
  }
  // Fallen petals
  for (let i = 0; i < 26; i++) k.box(0.06, 0.008, 0.06, i % 2 ? 0xf3c3cf : 0xfbe3e8, -1.9 + ((i * 0.93) % 3.9), 0.062, -0.1 + ((i * 0.57) % 1.9), i)
  return [-0.7, 1.71, -0.95]
}

function basecamp(k) {
  // Tents, a weather station and prayer-flag bunting.
  k.box(4.1, 0.05, 3.7, 0xa99c80)
  const tent = (x, z, s, a, b, ry) => k.at(x, 0.05, z, ry, () => {
    k.gable(1.5, 0.95, 1.35, a, 0, 0, 0, Math.PI / 2)
    k.gable(0.04, 0.72, 0.9, b, 0, 0, 0.76, Math.PI / 2)
    for (const e of [-1, 1]) k.bar([e * 0.6, 0.1, 0.7], [e * 1.0, 0, 1.0], 0.01, C.white)
  }, s)
  tent(-0.75, -0.4, 1.35, 0xe08a2c, 0x4b3a2a, 0.25)
  tent(1.2, 0.55, 0.85, 0x2f7f93, 0x243b42, -0.35)
  tent(0.75, -1.25, 0.85, C.canary, 0x5b4a1a, -0.1)
  k.at(1.65, 0.05, -0.55, 0, () => {
    k.cyl(0.03, 0.03, 2.1, C.white, 0, 0, 0, 7)
    k.box(0.3, 0.28, 0.24, C.white, 0, 0.7, 0)
    k.box(0.36, 0.24, 0.03, 0x2f4a63, 0, 1.15, 0.12, 0, -0.5)
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09
      k.bar([0, 2.1, 0], [Math.cos(a) * 0.22, 2.1, Math.sin(a) * 0.22], 0.01, C.dark)
      k.ball(0.05, C.dark, Math.cos(a) * 0.22, 2.1, Math.sin(a) * 0.22, 1, 6)
    }
  })
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    k.box(0.15, 0.12, 0.01, [0xd9553e, C.canary, 0x2f5fa3, C.white, 0x5f9a6a][i % 5], -1.75 + t * 3.3, 1.75 - Math.sin(t * Math.PI) * 0.4, 1.35)
  }
  for (const x of [-1.85, 1.65]) k.cyl(0.025, 0.03, 1.9, C.woodDark, x, 0.05, 1.35, 6)
  for (let i = 0; i < 7; i++) k.rock(0.1, 0x6f675a, -0.5 + Math.cos(i * 0.9) * 0.26, 0.09, 1.0 + Math.sin(i * 0.9) * 0.26)
  k.cone(0.13, 0.26, 0xd9713a, -0.5, 0.06, 1.0, 6)
  return [-0.75, 1.35, -0.4]
}

export default { inn, archive, boathouse, cafe, basecamp }
