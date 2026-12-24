import { C } from '../kit.js'
import { loft, oval, poplar } from '../parts.js'

// ---------- Baku ----------
// One curved glass tower shaped like a flame. It leans and closes to a point.
function flameTower(k, x, z, h, turn, lean) {
  k.at(x, 0, z, turn, () => {
    const at = (t) => {
      const width = 0.66 * (0.86 + 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.25)) - 0.2 * t) * (1 - t ** 3.4)
      return { rx: Math.max(0.02, width), rz: Math.max(0.02, width * 0.52), cx: lean * (t * t * 1.05 - Math.sin(t * Math.PI) * 0.24) }
    }
    const rings = Array.from({ length: 19 }, (_, i) => {
      const t = i / 18
      const { rx, rz, cx } = at(t)
      return oval(cx, t * h, 0, rx, rz, 22)
    })
    k.add(loft(rings), 0x6fa3b6)
    for (let i = 1; i < 17; i++) {
      const t = i / 17.5
      const { rx, rz, cx } = at(t)
      k.add(loft([oval(cx, t * h, 0, rx * 1.025, rz * 1.04, 22), oval(cx, t * h + 0.055, 0, rx * 1.02, rz * 1.035, 22)], { capTop: false }), i % 4 === 2 ? 0xe9b96a : 0xbcd3d8)
    }
  })
}
function flame(k) {
  // The hill, then three towers around a podium.
  k.lathe([[3.5, 0], [3.3, 0.3], [2.95, 0.62], [2.65, 0.8], [0, 0.82]], 0x9da56a, 0, 0, 0, 26)
  k.cyl(2.35, 2.45, 0.16, 0xd8cdb4, 0, 0.78, 0, 30)
  k.at(0, 0.9, 0, 0, () => {
    flameTower(k, -1.45, 0.5, 4.7, 0.35, 0.5)
    flameTower(k, 1.4, 0.6, 4.1, -0.35, -0.5)
    flameTower(k, 0.0, -1.1, 5.4, 0.05, -0.45)
  })
  for (const [x, z] of [[-2.6, 1.6], [2.6, 1.7], [-3.0, -0.6], [3.0, -0.5]]) k.at(x, 0.35, z, 0, () => poplar(k, 0, 0, 0.5, 0x4d6b3c))
  return { top: 6.2, reach: 3.5 }
}

function maiden(k) {
  const stone = 0xcdb084
  k.cyl(1.7, 1.8, 0.14, 0xc9b592, 0, 0, 0, 24)
  k.cyl(0.82, 0.9, 3.1, stone, 0, 0.14, 0, 26)
  // The long solid buttress on one side.
  k.box(0.72, 2.95, 1.0, 0xc2a478, 0.98, 0.14, -0.15, 0.25)
  k.cyl(0.36, 0.38, 2.95, 0xc2a478, 1.4, 0.14, -0.25, 14)
  // Bands of ribbed stone on the upper part.
  for (let i = 0; i < 9; i++) k.cyl(0.862 - i * 0.004, 0.868 - i * 0.004, 0.07, 0xb3936a, 0, 1.45 + i * 0.185, 0, 26)
  for (const [a, y] of [[0.2, 0.8], [-0.5, 1.6], [0.35, 2.3]]) k.box(0.12, 0.28, 0.08, C.dark, Math.sin(a) * 0.88, y, Math.cos(a) * 0.88, a)
  k.cyl(0.9, 0.84, 0.09, stone, 0, 3.22, 0, 26)
  k.arch(0.34, 0.6, 0.06, C.dark, 0, 0.14, 0.87)
  // Old city wall with battlements
  for (const s of [-1, 1]) {
    k.box(1.5, 0.75, 0.28, stone, s * 2.35, 0, 1.15)
    for (let i = 0; i < 5; i++) k.box(0.17, 0.16, 0.28, stone, s * 2.35 - 0.62 + i * 0.31, 0.75, 1.15)
    k.cyl(0.36, 0.4, 1.05, 0xc2a478, s * 1.55, 0, 1.15, 14)
    k.cyl(0.4, 0.4, 0.1, stone, s * 1.55, 1.05, 1.15, 14)
  }
  return { top: 3.4, reach: 2.5 }
}

function heydar(k) {
  k.slab([[-3.2, 2.1], [3.3, 2.1], [3.3, -1.9], [-3.2, -1.9]], 0.08, 0xe6e4dc)
  // A single white skin that rises from the plaza, folds over and falls back to it.
  const white = 0xf8f7f2
  const crest = (u) => 0.05 + 2.35 * Math.exp(-(((u - 0.36) / 0.17) ** 2)) + 1.25 * Math.exp(-(((u - 0.72) / 0.15) ** 2)) + 0.2 * Math.sin(u * Math.PI)
  const shell = (depth, lift, back, scale) => {
    const rings = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33
      return Array.from({ length: 13 }, (_, j) => {
        const v = j / 12
        const arch = Math.sin(Math.PI * (0.06 + v * 0.94) ** 0.8)
        return [-2.9 + u * 5.9, 0.08 + lift + crest(u) * scale * Math.max(0, arch) ** 0.62, back + depth * (1 - v) - depth / 2 + 0.35 * Math.sin(u * 5.2)]
      })
    })
    return loft(rings, { closed: false, capTop: false })
  }
  k.add(shell(2.6, 0, -0.1, 1), white)
  k.add(shell(2.6, -0.05, -0.1, 0.985).scale(1, 1, 1).rotateY(0), 0xdedcd4)
  // Glass under the fold
  for (let i = 0; i < 15; i++) {
    const u = 0.2 + i * 0.043
    k.box(0.21, crest(u) * 0.7, 0.05, i % 2 ? 0x3f5f6b : 0x4a6e7b, -2.9 + u * 5.9, 0.08, 0.92 + 0.35 * Math.sin(u * 5.2))
  }
  // Ribbons that run out over the plaza
  k.tube([[-2.7, 0.1, 1.1], [-3.0, 0.13, 1.6], [-1.6, 0.12, 1.95], [0.8, 0.1, 1.8]], 0.09, white, 20, 6)
  k.tube([[2.6, 0.12, 0.9], [3.1, 0.12, 1.4], [1.6, 0.1, 1.9]], 0.09, white, 20, 6)
  return { top: 2.7, reach: 3.3 }
}

export default { flame, maiden, heydar }
