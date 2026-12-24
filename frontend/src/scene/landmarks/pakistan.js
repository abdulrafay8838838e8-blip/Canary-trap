import * as THREE from 'three'
import { C } from '../kit.js'
import { loft } from '../parts.js'

const MARBLE = 0xf4f1e8

function faisal(k) {
  // An eight-sided concrete tent with four pencil minarets.
  k.box(4.4, 0.14, 4.2, 0xe4dfd0, 0, 0, 0.3)
  k.box(3.5, 0.1, 3.3, MARBLE, 0, 0.14, -0.1)
  const h = 2.5
  const eave = [[-0.75, 1.45], [0.75, 1.45], [1.45, 0.75], [1.45, -0.75], [0.75, -1.45], [-0.75, -1.45], [-1.45, -0.75], [-1.45, 0.75]]
  const tent = eave.map(([x, z], i) => {
    const [x2, z2] = eave[(i + 1) % 8]
    const low = 0.35
    const mid = 1.05
    return i % 2 === 0
      ? [[x, mid, z], [x2, mid, z2], [0, h, 0]]
      : [[x, mid, z], [(x + x2) / 2 * 1.12, low, (z + z2) / 2 * 1.12], [0, h, 0], [(x + x2) / 2 * 1.12, low, (z + z2) / 2 * 1.12], [x2, mid, z2], [0, h, 0]]
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(tent.flat(2), 3))
  g.computeVertexNormals()
  k.at(0, 0.22, -0.3, 0, () => {
    k.add(g, 0xfaf8f1)
    k.add(flipped(tent), 0xd6d2c4)
    k.box(2.6, 0.72, 2.6, 0x6f8f98, 0, 0, 0)
    for (let i = 0; i < 7; i++) k.box(0.05, 0.75, 2.64, C.white, -1.2 + i * 0.4, 0, 0)
    k.ball(0.07, C.brass, 0, h + 0.05, 0)
    k.cone(0.025, 0.24, C.brass, 0, h + 0.1, 0, 6)
  })
  for (const x of [-1.85, 1.85]) for (const z of [-2.0, 1.45]) {
    k.box(0.26, 3.3, 0.26, 0xfaf8f1, x, 0.14, z)
    k.box(0.34, 0.07, 0.34, 0xe4dfd0, x, 2.7, z)
    k.add(new THREE.ConeGeometry(0.18, 1.1, 4).rotateY(Math.PI / 4), 0xfaf8f1, x, 3.98, z)
    k.cone(0.03, 0.3, C.brass, x, 4.5, z, 6)
  }
  k.box(1.5, 0.05, 0.6, 0x7fb0bb, 0, 0.13, 1.95)
  return { top: 4.6, reach: 2.9 }
}
function flipped(tent) {
  const g = new THREE.BufferGeometry()
  const pts = tent.flatMap((t) => Array.from({ length: t.length / 3 }, (_, i) => [t[i * 3], t[i * 3 + 2], t[i * 3 + 1]]).flat())
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3))
  g.computeVertexNormals()
  return g
}

function monument(k) {
  // Granite petals: four large and three small, opening around a star.
  k.cyl(2.2, 2.3, 0.18, 0xb8a698, 0, 0, 0, 32)
  k.cyl(1.7, 1.75, 0.12, 0xd9cdbd, 0, 0.18, 0, 32)
  const petal = (a, h, w, color) => k.at(Math.sin(a) * 1.05, 0.28, Math.cos(a) * 1.05, a, () => {
    const rings = Array.from({ length: 8 }, (_, i) => {
      const t = i / 7
      const half = w * (0.55 + 0.6 * Math.sin(t * 2.3)) * (1 - 0.55 * t * t)
      const out = 0.62 * Math.sin(t * 1.35) - 0.95 * t * t
      return [[-half, t * h, out], [0, t * h + 0.05, out + 0.16 * (1 - t)], [half, t * h, out], [half, t * h, out - 0.09], [0, t * h + 0.05, out - 0.04], [-half, t * h, out - 0.09]]
    })
    k.add(loft(rings), color)
  })
  for (let i = 0; i < 4; i++) petal((i * Math.PI) / 2 + Math.PI / 4, 2.35, 0.62, 0xa67868)
  for (let i = 0; i < 4; i++) petal((i * Math.PI) / 2, 1.5, 0.42, 0xc39a86)
  k.cyl(0.34, 0.4, 0.14, C.dark, 0, 0.3, 0, 5)
  k.cone(0.12, 0.6, C.brass, 0, 0.44, 0, 5)
  return { top: 2.7, reach: 2.6 }
}

function mazar(k) {
  // White marble cube with sloping walls and pointed copper-screened arches.
  k.box(4.2, 0.2, 4.0, 0xd9d2bf)
  k.box(3.4, 0.2, 3.3, 0xe9e4d6, 0, 0.2, 0)
  for (let i = 0; i < 4; i++) k.box(1.3, 0.05, 0.16, C.white, 0, 0.35 - i * 0.09, 1.7 + i * 0.16)
  k.add(new THREE.CylinderGeometry(1.42, 1.7, 1.75, 4).rotateY(Math.PI / 4), MARBLE, 0, 1.27, 0)
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    k.add(archShape(0.98, 1.5, 0.05), 0xd9d2bf, 0, 0.42, 1.12, -0.11)
    k.add(archShape(0.82, 1.38, 0.06), 0x8a6a4a, 0, 0.42, 1.125, -0.11)
  })
  k.box(2.1, 0.08, 2.1, C.white, 0, 2.13, 0)
  k.cyl(0.98, 1.02, 0.12, MARBLE, 0, 2.2, 0, 30)
  k.dome(1.0, 0xfaf8f2, 0, 2.3, 0, 0.98, 32)
  k.cone(0.03, 0.34, C.brass, 0, 3.26, 0, 6)
  for (const x of [-1.8, 1.8]) for (const z of [1.7, 0.6]) k.cone(0.15, 0.7, C.leafDark, x, 0.2, z, 8)
  return { top: 3.6, reach: 2.8 }
}
function archShape(w, h, d) {
  const s = new THREE.Shape()
  const spring = h - w * 0.72
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, spring)
  s.quadraticCurveTo(w / 2, spring + w * 0.4, 0, h)
  s.quadraticCurveTo(-w / 2, spring + w * 0.4, -w / 2, spring)
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 })
}

function talwar(k) {
  // Three marble swords in the middle of a roundabout.
  k.cyl(1.75, 1.8, 0.1, C.road, 0, 0, 0, 34)
  k.cyl(1.25, 1.3, 0.16, C.grass, 0, 0.08, 0, 30)
  k.cyl(0.95, 1.0, 0.16, C.white, 0, 0.2, 0, 26)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3
    const rings = [[0.34, 0], [0.3, 0.5], [0.33, 1.6], [0.36, 2.6], [0.28, 3.3], [0.02, 3.9]].map(([w, y]) => [[-w / 2, y, -0.07], [w / 2, y, -0.07], [w / 2, y, 0.07], [-w / 2, y, 0.07]].reverse())
    k.at(Math.sin(a) * 0.46, 0.34, Math.cos(a) * 0.46, a, () => k.add(loft(rings), MARBLE))
  }
  return { top: 4.3, reach: 2.2 }
}

function khyber(k) {
  // Twin turreted towers joined by a gate over the road to the pass.
  const stone = 0xb99b74
  const dark = 0x96795a
  k.box(4.4, 0.05, 1.6, C.road, 0, 0, 0, Math.PI / 2)
  for (const s of [-1, 1]) {
    k.cyl(0.62, 0.72, 2.1, stone, s * 1.35, 0, 0, 16)
    for (const y of [0.5, 1.1, 1.7]) k.cyl(0.7, 0.7, 0.07, dark, s * 1.35, y, 0, 16)
    k.cyl(0.74, 0.66, 0.16, stone, s * 1.35, 2.1, 0, 16)
    for (let i = 0; i < 8; i++) k.box(0.16, 0.2, 0.12, stone, s * 1.35 + Math.sin(i * 0.785) * 0.66, 2.26, Math.cos(i * 0.785) * 0.66, i * 0.785)
    k.box(1.5, 0.9, 0.5, stone, s * 2.7, 0, 0)
    for (let i = 0; i < 5; i++) k.box(0.18, 0.16, 0.5, stone, s * 2.7 - 0.6 + i * 0.3, 0.9, 0)
    k.cyl(0.42, 0.48, 1.3, stone, s * 3.45, 0, 0, 12)
  }
  k.box(1.6, 0.62, 0.6, stone, 0, 1.4, 0)
  k.box(1.7, 0.08, 0.7, dark, 0, 1.96, 0)
  for (let i = 0; i < 5; i++) k.box(0.18, 0.16, 0.6, stone, -0.6 + i * 0.3, 2.04, 0)
  k.arch(1.2, 1.55, 0.62, C.dark, 0, 0, -0.31)
  return { top: 2.6, reach: 3.0 }
}

function clockTower(k, { base, body, trim, roof }) {
  k.cyl(1.7, 1.75, 0.12, C.pavement, 0, 0, 0, 26)
  k.box(1.7, 0.5, 1.7, base, 0, 0.12, 0)
  k.box(1.2, 2.0, 1.2, body, 0, 0.62, 0)
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    k.arch(0.62, 0.9, 0.04, trim, 0, 0.66, 0.6)
    k.arch(0.46, 0.76, 0.06, C.dark, 0, 0.66, 0.6)
    k.windows(2, 1, 0.16, 0.42, 0.4, 0, C.dark, 0, 1.78, 0.6, trim)
    k.box(1.0, 0.92, 0.05, trim, 0, 2.86, 0.52)
    k.add(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24).rotateX(Math.PI / 2), C.dark, 0, 3.32, 0.57)
    k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24).rotateX(Math.PI / 2), 0xfaf8f0, 0, 3.32, 0.58)
    k.box(0.03, 0.22, 0.02, C.dark, 0, 3.32, 0.61)
    k.box(0.16, 0.03, 0.02, C.dark, 0.07, 3.31, 0.61)
  })
  k.box(1.4, 0.12, 1.4, trim, 0, 2.62, 0)
  k.box(1.02, 1.04, 1.02, body, 0, 2.74, 0)
  k.box(1.3, 0.12, 1.3, trim, 0, 3.78, 0)
  roof()
}
function clock(k) {
  clockTower(k, {
    base: 0xb09a7c, body: 0xc9b492, trim: C.white,
    roof: () => {
      k.hip(1.2, 0.95, 1.2, 0x5f7f86, 0, 3.9, 0)
      k.cone(0.03, 0.4, C.brass, 0, 4.8, 0, 6)
    },
  })
  return { top: 5.1, reach: 2.2 }
}
function ghanta(k) {
  // Faisalabad's red sandstone clock tower, with eight bazaars leading away from it.
  for (let i = 0; i < 8; i++) k.at(0, 0, 0, (i * Math.PI) / 4 + Math.PI / 8, () => {
    k.box(0.5, 0.03, 1.4, C.road, 0, 0, 1.9)
    if (i % 2) return
    k.box(0.5, 0.05, 0.3, [0xd9694a, C.canary, 0x3f7f93, 0x7da05a][i / 2], 0.52, 0.55, 2.2)
    k.box(0.44, 0.5, 0.3, C.cream, 0.52, 0, 2.2)
  })
  clockTower(k, {
    base: 0x9c4a34, body: 0xb25a40, trim: 0xe9d3b0,
    roof: () => {
      for (const x of [-0.52, 0.52]) for (const z of [-0.52, 0.52]) {
        k.cyl(0.07, 0.07, 0.4, 0xb25a40, x, 3.9, z, 8)
        k.onion(0.1, 0xe9d3b0, x, 4.3, z)
      }
      k.cyl(0.42, 0.44, 0.3, 0xb25a40, 0, 3.9, 0, 12)
      k.onion(0.46, 0xe9d3b0, 0, 4.2, 0, 0.9)
    },
  })
  return { top: 5.0, reach: 2.6 }
}

function rukn(k) {
  // An octagonal brick base with leaning corner towers, a second octagon, then a white dome.
  const brick = 0xb0664a
  const blue = 0x2f7fa6
  k.cyl(2.35, 2.4, 0.14, 0xcbb89a, 0, 0, 0, 8, Math.PI / 8)
  const oct = (r, h, y, taper, color) => k.cyl(r * taper, r, h, color, 0, y, 0, 8, Math.PI / 8)
  oct(1.5, 1.6, 0.14, 0.93, brick)
  for (const y of [0.5, 0.95, 1.4]) oct(1.5 - y * 0.055, 0.07, y, 0.995, y === 0.95 ? C.white : blue)
  oct(1.46, 0.1, 1.74, 1, C.white)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    k.at(0, 0, 0, a, () => {
      k.arch(0.52, 0.95, 0.06, i % 2 ? blue : C.white, 0, 0.16, 1.33)
      k.arch(0.38, 0.8, 0.08, C.woodDark, 0, 0.16, 1.33)
      k.arch(0.3, 0.42, 0.05, C.dark, 0, 1.98, 0.96)
    })
    const b = a + Math.PI / 8
    k.cyl(0.13, 0.2, 2.0, brick, Math.sin(b) * 1.44, 0.14, Math.cos(b) * 1.44, 10)
    k.dome(0.15, C.white, Math.sin(b) * 1.44, 2.14, Math.cos(b) * 1.44, 1.3, 10)
  }
  oct(1.08, 0.72, 1.84, 0.96, brick)
  oct(1.1, 0.07, 2.52, 1, blue)
  k.dome(0.98, 0xf8f6ee, 0, 2.58, 0, 1.05, 32)
  k.cyl(0.06, 0.09, 0.14, C.white, 0, 3.6, 0, 10)
  k.cone(0.035, 0.36, C.brass, 0, 3.74, 0, 6)
  return { top: 4.1, reach: 2.7 }
}

// A mountain with ridges and a snow line. Colour is chosen by height.
export function peak(k, x, z, r, h, { seed = 1, rock = 0x8b8882, snow = 0.55, sharp = 1.25, sides = 13, foot = 0x9a8f7c, thin = 1 } = {}) {
  const wob = (a, t) => 1 + 0.2 * Math.sin(a * 3 + seed) * (1 - t) + 0.14 * Math.sin(a * 5 + seed * 2.3) + 0.08 * Math.sin(a * 9 + seed * 4 + t * 5)
  const levels = 9
  const ring = (t) => Array.from({ length: sides }, (_, i) => {
    const a = -(i / sides) * Math.PI * 2
    const rr = r * (1 - t) ** sharp * wob(a, t)
    return [x + Math.cos(a) * rr + 0.05 * r * Math.sin(seed) * t, t * h + (t > 0 && t < 1 ? 0.05 * h * Math.sin(a * 4 + seed) * (1 - t) : 0), z + Math.sin(a) * rr * thin]
  })
  for (let i = 0; i < levels; i++) {
    const t = i / levels
    const g = loft([ring(t), ring((i + 1) / levels)], { capTop: false }).toNonIndexed()
    g.computeVertexNormals()
    k.add(g, t >= snow ? (i % 2 ? 0xf4f5f2 : 0xe9edec) : t > 0.22 ? (i % 2 ? rock : new THREE.Color(rock).multiplyScalar(0.9).getHex()) : foot)
  }
}

function ridge(k) {
  peak(k, -0.6, -0.9, 2.0, 3.7, { seed: 2, snow: 0.5 })
  peak(k, 1.5, -0.7, 1.7, 2.9, { seed: 5, snow: 0.55 })
  peak(k, -2.2, -0.2, 1.4, 2.3, { seed: 8, snow: 0.6 })
  peak(k, 0.5, 0.6, 1.2, 1.5, { seed: 3, snow: 0.9 })
  return { top: 3.7, reach: 3.3 }
}

function smallmosque(k) {
  // A bazaar mosque with a row of shops in front.
  k.box(3.2, 0.12, 2.8, 0xd9cdb4)
  k.box(2.3, 0.95, 1.2, C.white, 0, 0.12, -0.6)
  k.box(2.4, 0.08, 1.3, 0x3f8f6a, 0, 1.07, -0.6)
  for (const x of [-0.72, 0, 0.72]) {
    k.arch(0.44, 0.78, 0.05, 0x3f8f6a, x, 0.14, 0)
    k.arch(0.32, 0.64, 0.07, C.woodDark, x, 0.14, 0)
  }
  k.onion(0.42, 0x3f8f6a, 0, 1.15, -0.6, 0.95)
  for (const s of [-1, 1]) {
    k.onion(0.2, C.white, s * 0.8, 1.15, -0.6)
    k.cyl(0.13, 0.15, 2.3, C.white, s * 1.38, 0.12, -0.1, 10)
    k.cyl(0.2, 0.15, 0.08, 0x3f8f6a, s * 1.38, 2.0, -0.1, 10)
    k.onion(0.14, 0x3f8f6a, s * 1.38, 2.42, -0.1)
  }
  for (let i = 0; i < 5; i++) {
    const x = -1.3 + i * 0.65
    k.box(0.58, 0.55, 0.4, [0xe9d9ba, 0xdcb48a][i % 2], x, 0.12, 1.1)
    k.box(0.6, 0.04, 0.34, [0xd9694a, C.canary, 0x3f7f93, 0x7da05a, 0xb5653f][i], x, 0.6, 1.42, 0, 0.3)
    k.box(0.36, 0.2, 0.1, [0xe08a3c, 0xb8503f, 0x7da05a][i % 3], x, 0.12, 1.36)
  }
  return { top: 2.8, reach: 2.5 }
}

export default { faisal, monument, mazar, talwar, khyber, clock, ghanta, rukn, ridge, smallmosque }
