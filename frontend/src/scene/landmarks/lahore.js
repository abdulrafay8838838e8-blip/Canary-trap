import { C } from '../kit.js'

function star(points, outer, inner) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? inner : outer
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
}

function minar(k) {
  k.slab(star(5, 1.95, 1.15), 0.12, 0xcfc8b8)
  k.slab(star(5, 1.6, 0.98), 0.12, 0xe0dacb, 0.12)
  k.cyl(0.92, 0.98, 0.12, C.white, 0, 0.24, 0, 20)
  // Ten petals open around the foot of the tower.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    k.at(Math.sin(a) * 0.52, 0.36, Math.cos(a) * 0.52, a, () => {
      k.box(0.27, 0.72, 0.09, i % 2 ? 0xe9e3d5 : C.white, 0, 0, 0, 0, 0.36)
      k.box(0.18, 0.3, 0.07, C.white, 0, 0.62, 0.3, 0, 0.75)
    })
  }
  k.lathe([[0.46, 0], [0.34, 0.5], [0.27, 1.1], [0.23, 2.0], [0.21, 3.1], [0.27, 3.16], [0.3, 3.24], [0.3, 3.34], [0.2, 3.36], [0.19, 3.62], [0.26, 3.68], [0.26, 3.76], [0.15, 3.78]], C.white, 0, 0.36, 0, 10)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.31
    k.bar([Math.sin(a) * 0.35, 0.9, Math.cos(a) * 0.35], [Math.sin(a) * 0.215, 3.5, Math.cos(a) * 0.215], 0.018, 0xcfc8b8, 4)
  }
  k.dome(0.16, 0xf7f4ec, 0, 4.14, 0, 1.25)
  k.cone(0.025, 0.3, C.brass, 0, 4.32, 0, 6)
  return 4.65
}

const SAND = 0xa9523a
const SAND_DARK = 0x8c4230
function minaret(k, x, z, h, r) {
  k.cyl(r * 0.8, r, h, SAND, x, 0, z, 8)
  for (const t of [0.36, 0.66]) k.cyl(r * 1.12, r * 1.02, 0.06, C.cream, x, h * t, z, 8)
  k.cyl(r * 1.3, r * 1.0, 0.09, C.cream, x, h, z, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    k.box(0.03, 0.24, 0.03, C.white, x + Math.cos(a) * r * 0.86, h + 0.09, z + Math.sin(a) * r * 0.86)
  }
  k.cyl(r * 1.15, r * 1.15, 0.04, C.white, x, h + 0.33, z, 12)
  k.onion(r * 0.9, C.white, x, h + 0.37, z, 0.8)
}

function badshahi(k) {
  k.box(3.7, 0.18, 3.5, 0xc4a58a)
  k.box(3.45, 0.05, 3.25, 0xd9bfa4, 0, 0.18, 0)
  // Courtyard walls and gate
  for (const s of [-1, 1]) k.box(0.12, 0.34, 2.6, SAND, s * 1.6, 0.2, 0.35)
  k.box(3.2, 0.34, 0.12, SAND, 0, 0.2, 1.6)
  k.box(0.72, 0.72, 0.36, SAND, 0, 0.2, 1.62)
  k.arch(0.34, 0.52, 0.03, SAND_DARK, 0, 0.22, 1.8)
  for (const x of [-0.33, 0.33]) k.onion(0.06, C.white, x, 0.94, 1.75)
  k.box(0.62, 0.05, 0.62, 0x7fb0bb, 0, 0.21, 0.55)
  // Prayer hall
  k.box(2.75, 0.85, 1.0, SAND, 0, 0.23, -0.95)
  k.box(2.85, 0.07, 1.1, C.cream, 0, 1.08, -0.95)
  k.box(0.86, 1.18, 0.2, SAND, 0, 0.23, -0.4)
  k.box(0.94, 0.06, 0.26, C.cream, 0, 1.41, -0.4)
  k.arch(0.52, 0.94, 0.03, C.cream, 0, 0.23, -0.3)
  k.arch(0.4, 0.82, 0.04, SAND_DARK, 0, 0.23, -0.29)
  for (const s of [-1, 1]) for (const x of [0.66, 1.08]) k.arch(0.28, 0.58, 0.03, C.cream, s * x, 0.25, -0.45).arch(0.2, 0.49, 0.04, SAND_DARK, s * x, 0.25, -0.44)
  k.cyl(0.38, 0.42, 0.18, C.white, 0, 1.15, -0.98, 16)
  k.onion(0.47, C.white, 0, 1.3, -0.98, 0.95)
  for (const s of [-1, 1]) {
    k.cyl(0.28, 0.31, 0.14, C.white, s * 0.86, 1.15, -0.98, 16)
    k.onion(0.35, C.white, s * 0.86, 1.27, -0.98, 0.95)
  }
  for (const x of [-1.68, 1.68]) for (const z of [-1.55, 1.55]) minaret(k, x, z, 2.15, 0.17)
  return 2.9
}

export default { minar, badshahi }
