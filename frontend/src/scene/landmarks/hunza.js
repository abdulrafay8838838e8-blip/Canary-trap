import { C } from '../kit.js'
import { boat } from '../parts.js'
import { peak } from './pakistan.js'

function baltit(k) {
  // A white Tibetan-style fort on a stone spur, with timber bands and balconies.
  peak(k, 0, -0.3, 2.5, 2.0, { seed: 4, snow: 2, sharp: 0.7, rock: 0x9b8a72, foot: 0xa3a16e })
  const w = 0xefe7d6
  const wood = 0x7a4a2c
  k.at(0, 1.25, 0.1, 0, () => {
    k.box(2.6, 1.0, 1.7, 0xc4b196, 0, -0.35, 0)
    k.box(2.3, 0.95, 1.5, w, 0, 0.62, -0.05)
    k.box(1.5, 0.72, 1.2, w, 0.2, 1.57, -0.12)
    k.box(0.72, 0.6, 0.8, w, -0.75, 1.57, -0.2)
    for (const [bw, y, x, d] of [[2.36, 0.95, 0, 1.56], [2.36, 1.5, 0, 1.56], [1.56, 2.22, 0.2, 1.26], [0.78, 2.1, -0.75, 0.86]]) k.box(bw, 0.08, d, wood, x, y, -0.1)
    k.windows(5, 1, 0.17, 0.26, 0.42, 0, C.dark, 0, 1.12, 0.7, wood)
    k.windows(4, 1, 0.15, 0.24, 0.42, 0, C.dark, 0, 0.72, 0.7, wood)
    k.windows(3, 1, 0.17, 0.26, 0.42, 0, C.dark, 0.2, 1.78, 0.48, wood)
    k.box(0.7, 0.5, 0.34, wood, 0.55, 1.62, 0.6)
    k.windows(3, 1, 0.14, 0.26, 0.2, 0, C.warm, 0.55, 1.75, 0.77)
    k.box(0.8, 0.06, 0.42, C.woodLight, 0.55, 2.12, 0.6)
    k.box(0.5, 0.36, 0.5, wood, -0.75, 2.17, -0.2)
    k.hip(0.66, 0.24, 0.66, C.woodLight, -0.75, 2.53, -0.2)
    k.bar([0.8, 2.29, -0.4], [0.8, 3.1, -0.4], 0.02, C.steel)
    k.box(0.36, 0.22, 0.02, 0x01411c, 0.99, 2.86, -0.4)
  })
  return { top: 4.2, reach: 2.6 }
}

function rakaposhi(k) {
  // The huge snowy wall at the back of the valley.
  peak(k, 0, 0, 5.0, 8.2, { seed: 6, snow: 0.33, sharp: 1.12, sides: 19, thin: 0.4, rock: 0x7f8084 })
  peak(k, -4.6, 0.1, 3.2, 5.2, { seed: 9, snow: 0.42, sides: 15, thin: 0.4, rock: 0x86868a })
  peak(k, 4.4, -0.1, 3.0, 5.6, { seed: 12, snow: 0.4, sides: 15, thin: 0.4, rock: 0x86868a })
  peak(k, -8.2, 0.0, 2.8, 4.2, { seed: 15, snow: 0.5, sides: 13, thin: 0.4, rock: 0x8d8b88 })
  peak(k, -12.2, 0.2, 2.6, 3.6, { seed: 18, snow: 0.55, sides: 13, thin: 0.4, rock: 0x8d8b88 })
  return { top: 8.2, reach: 3.4 }
}

function attabad(k) {
  // Turquoise water held between bare cliffs, with painted boats.
  const shore = [[-2.6, -1.8], [-1.1, -2.5], [1.0, -2.3], [2.7, -1.5], [4.6, -1.9], [5.0, 1.0], [4.4, 2.9], [2.0, 2.4], [0.2, 2.9], [-1.8, 2.1], [-2.9, 0.5]]
  k.slab(shore.map(([x, z]) => [x * 1.07, z * 1.07]), 0.05, 0xcfc4a4)
  k.slab(shore, 0.04, 0x35b3b5, 0.03)
  k.slab(shore.map(([x, z]) => [x * 0.72 + 0.4, z * 0.72]), 0.02, 0x2598a3, 0.07)
  peak(k, 3.4, -2.7, 1.5, 2.3, { seed: 3, snow: 2, rock: 0xa08d74 })
  peak(k, 0.8, -3.2, 1.2, 1.7, { seed: 7, snow: 2, rock: 0xa9977e })
  for (const [x, z, ry, hull, stripe] of [[0.8, 0.4, 0.3, 0xd9553e, C.canary], [2.6, 1.3, -0.4, 0x2f5fa3, C.white], [2.9, -0.6, 0.9, C.canary, 0xd9553e]]) k.at(x, 0.1, z, ry, () => boat(k, 0, 0, 0, 0, hull, stripe), 0.72)
  return { top: 1.0, reach: 4.2 }
}

function passu(k) {
  // The Cathedral: a crowd of needle-sharp spires.
  const spires = [[0, 0, 5.4, 0.95], [-1.0, 0.2, 4.5, 0.8], [1.05, 0.1, 4.7, 0.85], [-1.9, 0.0, 3.6, 0.75], [2.0, 0.2, 3.7, 0.75], [0.5, 0.75, 3.5, 0.62], [-0.55, 0.8, 3.2, 0.6], [1.6, 0.85, 2.6, 0.55], [-1.5, 0.85, 2.5, 0.55], [2.9, 0.1, 2.6, 0.7], [-2.8, 0.2, 2.4, 0.65], [0.0, 1.35, 2.0, 0.5], [0.95, 1.35, 1.7, 0.45], [-1.0, 1.4, 1.6, 0.45]]
  k.slab([[-3.6, 1.6], [-2, 2.1], [0, 2.2], [2.1, 2.0], [3.6, 1.5], [3.7, -1.2], [-3.7, -1.2]], 0.16, 0xa89a80)
  spires.forEach(([x, z, h, r], i) => {
    k.cone(r, h, [0x9a8b76, 0x8a7c6a, 0xa8977f][i % 3], x, 0, z, 5, i * 1.3)
    k.cone(r * 0.62, h * 0.78, [0x8a7c6a, 0x9a8b76][i % 2], x + r * 0.5, 0, z + 0.14, 4, i * 0.7)
    if (h > 3.4) k.cone(r * 0.27, h * 0.27, 0xeef0ee, x, h * 0.742, z, 5, i * 1.3)
  })
  return { top: 5.4, reach: 3.3 }
}

function hussaini(k) {
  // A sagging rope bridge with gaps between its planks, over the river.
  const half = 3.0
  const y = (t) => 1.15 - 0.62 * Math.sin(t * Math.PI)
  k.slab([[-1.9, -2.3], [1.6, -2.3], [2.0, 0], [1.5, 2.4], [-1.5, 2.4], [-2.1, 0]], 0.05, 0x5aa0a8, 0.02)
  for (const s of [-1, 1]) {
    k.rock(0.95, 0x9b8a72, s * half, 0.3, 0, 0.9, s)
    k.rock(0.7, 0xa9977e, s * (half - 0.1), 0.35, 0.7, 0.8, s * 2)
    for (const z of [-0.3, 0.3]) k.cyl(0.06, 0.08, 1.35, C.woodDark, s * (half - 0.35), 0.75, z, 7)
  }
  for (const z of [-0.26, 0.26]) {
    k.tube(Array.from({ length: 13 }, (_, i) => [-half + 0.35 + (i / 12) * (half * 2 - 0.7), y(i / 12), z]), 0.022, 0xd9cfb8, 40, 5)
    k.tube(Array.from({ length: 13 }, (_, i) => [-half + 0.35 + (i / 12) * (half * 2 - 0.7), y(i / 12) + 0.62, z]), 0.022, 0xd9cfb8, 40, 5)
  }
  for (let i = 0; i < 34; i++) {
    if (i % 7 === 4) continue
    const t = i / 33
    k.box(0.075, 0.03, 0.56, i % 3 ? C.wood : C.woodLight, -half + 0.4 + t * (half * 2 - 0.8), y(t) - 0.01, 0, (i % 5 - 2) * 0.03)
    if (i % 4 === 0) for (const z of [-0.26, 0.26]) k.bar([-half + 0.4 + t * (half * 2 - 0.8), y(t), z], [-half + 0.4 + t * (half * 2 - 0.8), y(t) + 0.62, z], 0.009, 0xd9cfb8, 4)
  }
  return { top: 2.0, reach: 3.4 }
}

export default { baltit, rakaposhi, attabad, passu, hussaini }
