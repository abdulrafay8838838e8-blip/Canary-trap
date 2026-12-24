import { CylinderGeometry, SphereGeometry } from 'three'
import { C } from '../kit.js'
import { balcony, car, charpai, dish, hedge, palm, profile, tree, waterTank, yard } from '../parts.js'

const roof = (k, w, d, y, color = C.white, x = 0, z = 0) => k.box(w + 0.16, 0.1, d + 0.16, color, x, y, z)

// ---------- Islamabad ----------
function bungalow(k) {
  // A tidy F-10 house with a sloping tiled roof and a carport.
  k.box(4.2, 0.06, 3.8, 0x9db177)
  k.box(2.5, 1.05, 1.9, 0xf0e7d3, -0.6, 0.06, -0.6)
  k.hip(3.1, 0.85, 2.5, 0xa5583f, -0.6, 1.11, -0.6)
  k.box(0.32, 0.9, 0.32, 0xc9a98a, -1.4, 1.2, -0.9)
  k.box(1.3, 0.08, 1.6, C.white, 1.35, 1.0, -0.3)
  for (const x of [0.8, 1.9]) k.cyl(0.05, 0.05, 0.95, C.white, x, 0.06, 0.4, 8)
  car(k, 1.35, -0.2, Math.PI / 2, 0x3f7f93)
  k.box(0.42, 0.78, 0.06, C.woodDark, -0.6, 0.06, 0.36)
  for (const x of [-1.35, 0.15]) k.windows(1, 1, 0.5, 0.46, 0, 0, C.glass, x, 0.42, 0.36, C.white)
  yard(k, 4.1, 3.7, 0.34, 0xe3d8c0, 1.2, 1.3, C.white)
  hedge(k, 1.6, 0.18, -1.1, 1.45, 0.26)
  tree(k, -1.7, 1.0, 0.8)
  return [0, 1.9, 0]
}
function hostel(k) {
  // Long, plain and full of students: corridors, laundry and water tanks.
  k.box(4.4, 0.06, 3.5, C.pavement)
  k.box(3.9, 2.3, 1.6, 0xe7d5b0, 0, 0.06, -0.6)
  roof(k, 3.9, 1.6, 2.36, 0xb8894f, 0, -0.6)
  for (let f = 0; f < 3; f++) {
    const y = 0.06 + f * 0.77
    k.box(3.94, 0.07, 0.42, 0xb8894f, 0, y + 0.7, 0.36)
    for (let i = 0; i < 7; i++) {
      k.box(0.3, 0.5, 0.05, i % 2 ? 0x5b7f86 : C.woodDark, -1.62 + i * 0.54, y + 0.05, 0.2)
      if (i < 6) k.box(0.06, 0.7, 0.06, 0xd9c394, -1.35 + i * 0.54, y, 0.54)
    }
    if (f) k.box(3.9, 0.2, 0.03, 0xd9c394, 0, y, 0.56)
  }
  ;[0xd9694a, C.white, 0x3f7f93, C.canary].forEach((c, i) => k.box(0.2, 0.28, 0.02, c, -1.2 + i * 0.8, 0.98 + (i % 2) * 0.77, 0.59))
  waterTank(k, -1.2, 2.46, -0.7)
  waterTank(k, -0.6, 2.46, -0.7)
  dish(k, 1.2, 2.46, -0.6, 1)
  for (let i = 0; i < 5; i++) k.box(0.05, 0.22, 0.4, [0xb8503f, 0x3f7f93, 0x4f5b5e][i % 3], 0.9 + i * 0.2, 0.06, 1.15, 0.15)
  return [0.3, 2.46, -0.3]
}
function cell(k) {
  // Low, dark and careful: angled walls, a radar dish, a fence.
  k.box(4.3, 0.07, 3.7, C.pavement)
  k.add(profile([[-1.75, 0], [1.75, 0], [1.45, 1.5], [-1.45, 1.5]], 1.9), 0x5f7276, 0, 0.07, -0.5)
  k.box(3.06, 0.12, 2.05, 0xdfe3dc, 0, 1.57, -0.5)
  k.box(2.4, 0.26, 0.05, C.glass, 0, 0.9, 0.46)
  k.box(2.6, 0.12, 0.09, C.green, 0, 1.25, 0.47)
  k.box(0.6, 0.72, 0.06, C.dark, 0, 0.07, 0.47)
  k.box(1.3, 0.6, 1.0, 0x71858a, -0.7, 1.69, -0.7)
  dish(k, -0.7, 2.29, -0.7, 1.9, 0.9)
  for (let i = 0; i < 9; i++) k.box(0.05, 0.62, 0.05, C.steel, -2 + i * 0.5, 0.07, 1.65)
  for (const y of [0.3, 0.6]) k.box(4.05, 0.03, 0.03, C.steel, 0, y, 1.65)
  return [0.9, 1.69, -0.1]
}

// ---------- Karachi ----------
function trading(k) {
  // A curved glass corner by the sea.
  k.box(4.2, 0.07, 3.7, C.pavement)
  k.cyl(1.25, 1.25, 3.3, 0x5f97a8, -0.4, 0.07, -0.3, 28)
  k.box(1.9, 2.7, 1.7, 0xe9e4d6, 0.85, 0.07, -0.6)
  for (let i = 0; i < 9; i++) k.cyl(1.29, 1.29, 0.07, C.white, -0.4, 0.3 + i * 0.36, -0.3, 28)
  roof(k, 1.9, 1.7, 2.77, C.white, 0.85, -0.6)
  k.windows(3, 4, 0.34, 0.36, 0.52, 0.62, C.glass, 0.95, 0.42, 0.26)
  k.cyl(1.35, 1.35, 0.12, C.white, -0.4, 3.37, -0.3, 28)
  k.box(1.6, 0.42, 0.08, 0x1f5f70, -0.4, 3.49, 0.5)
  for (let i = 0; i < 5; i++) k.box(0.1, 0.1 + ((i * 3) % 4) * 0.06, 0.03, C.canary, -0.95 + i * 0.27, 3.56, 0.56)
  palm(k, -1.8, 1.3, 0.9)
  palm(k, 1.7, 1.3, 0.8)
  return [1.0, 2.87, -0.2]
}
function landing(k) {
  // The landing station: solid, few windows, with the big cable coming in.
  k.box(4.4, 0.07, 3.8, C.pavement)
  k.box(3.2, 1.35, 2.0, 0xdfe0d8, 0, 0.07, -0.6)
  roof(k, 3.2, 2.0, 1.42, C.green, 0, -0.6)
  k.box(1.25, 2.1, 1.25, 0xcfd3ca, -0.9, 0.07, -0.8)
  roof(k, 1.25, 1.25, 2.17, C.green, -0.9, -0.8)
  k.windows(3, 1, 0.4, 0.4, 0.62, 0, C.glass, 0.65, 0.7, 0.42, C.white)
  k.box(0.7, 0.86, 0.06, C.dark, -0.85, 0.07, 0.42)
  k.tube([[2.2, 0.16, 1.55], [1.5, 0.16, 1.5], [1.1, 0.2, 1.0], [0.95, 0.35, 0.4]], 0.13, C.dark, 20, 9)
  for (const [x, z] of [[2.0, 1.55], [1.55, 1.5]]) k.ball(0.17, C.canary, x, 0.17, z, 1, 9)
  k.cyl(0.55, 0.55, 0.36, C.wood, -1.55, 0.35, 1.3, 20)
  k.cyl(0.7, 0.7, 0.06, C.woodDark, -1.55, 0.07, 1.3, 20)
  k.cyl(0.6, 0.6, 0.24, C.dark, -1.55, 0.13, 1.3, 20)
  k.bar([1.2, 1.5, -1.2], [1.2, 2.9, -1.2], 0.035, C.steel)
  k.rod(0.02, 0.6, C.steel, 1.2, 2.6, -1.2)
  return [0.4, 1.52, 0]
}

// ---------- Peshawar and Quetta ----------
function bungalow2(k) {
  // An old brick bungalow with a deep arched veranda.
  k.box(4.2, 0.06, 3.7, 0xa8a878)
  k.box(3.3, 1.25, 1.7, 0xb5694c, 0, 0.06, -0.7)
  roof(k, 3.3, 1.7, 1.31, 0xe3d6bb, 0, -0.7)
  k.box(3.5, 0.1, 0.9, 0xe3d6bb, 0, 1.08, 0.55)
  for (let i = 0; i < 6; i++) k.box(0.14, 1.0, 0.14, 0xe3d6bb, -1.62 + i * 0.648, 0.06, 0.9)
  for (let i = 0; i < 5; i++) k.arch(0.36, 0.78, 0.05, i === 2 ? C.woodDark : C.glass, -1.3 + i * 0.65, 0.08, 0.15, 0, 0)
  k.box(1.3, 0.7, 1.1, 0xb5694c, 0.7, 1.41, -0.8)
  roof(k, 1.3, 1.1, 2.11, 0xe3d6bb, 0.7, -0.8)
  k.windows(2, 1, 0.26, 0.36, 0.5, 0, C.glass, 0.7, 1.58, -0.24, C.white)
  tree(k, -1.6, 1.3, 1.05, C.leafDark)
  yard(k, 4.1, 3.6, 0.3, 0xb5694c, 1.1, 0.4, 0xe3d6bb)
  return [-0.8, 1.41, -0.5]
}
function noc(k) {
  // A network centre: blank concrete, cooling units and a lattice mast.
  k.box(4.3, 0.07, 3.7, C.pavement)
  k.box(2.9, 1.7, 2.0, 0xc3c4b6, -0.4, 0.07, -0.5)
  roof(k, 2.9, 2.0, 1.77, C.green, -0.4, -0.5)
  for (let i = 0; i < 6; i++) k.box(0.1, 1.45, 0.08, 0xa9ab9d, -1.65 + i * 0.5, 0.18, 0.54)
  k.box(0.7, 0.85, 0.06, C.dark, 0.3, 0.07, 0.56)
  for (let i = 0; i < 3; i++) {
    k.box(0.56, 0.36, 0.56, 0xdfe3dc, -1.3 + i * 0.75, 1.87, -0.9)
    k.cyl(0.2, 0.2, 0.05, C.dark, -1.3 + i * 0.75, 2.23, -0.9, 14)
  }
  k.at(1.65, 0.07, -0.6, 0, () => {
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.bar([x * 0.36, 0, z * 0.36], [x * 0.06, 3.6, z * 0.06], 0.03, 0xb8503f)
    for (let i = 1; i < 7; i++) {
      const r = 0.36 - i * 0.045
      const y = i * 0.52
      k.bar([-r, y, r], [r, y + 0.4, r], 0.015, C.white)
      k.bar([r, y, r], [r, y + 0.4, -r], 0.015, C.white)
      k.box(r * 2, 0.03, r * 2, i % 2 ? C.white : 0xb8503f, 0, y, 0)
    }
    k.add(profile([[-0.16, 0], [0.16, 0], [0.16, 0.3], [-0.16, 0.3]], 0.1), C.white, 0, 2.9, 0.2)
  })
  return [-0.2, 1.87, 0.1]
}
function stonehouse(k) {
  // Thick stone walls and a stove chimney, built for cold winters.
  k.box(4.1, 0.06, 3.6, 0xc4b291)
  k.box(3.0, 1.0, 2.0, 0xa89a84, -0.2, 0.06, -0.4)
  for (let i = 0; i < 26; i++) k.box(0.3, 0.13, 0.03, [0xb9ab93, 0x978a75, 0xc3b69d][i % 3], -1.5 + ((i * 0.37) % 2.7), 0.12 + ((i * 0.23) % 0.8), 0.61)
  k.gable(3.3, 0.7, 2.4, 0x6f8790, -0.2, 1.06, -0.4)
  k.cyl(0.08, 0.08, 0.7, C.dark, -1.0, 1.4, -0.7, 10)
  k.cone(0.14, 0.12, C.dark, -1.0, 2.1, -0.7, 10)
  k.box(0.44, 0.76, 0.06, 0x3f6b73, -0.2, 0.06, 0.62)
  for (const x of [-1.1, 0.7]) k.windows(1, 1, 0.42, 0.42, 0, 0, C.warm, x, 0.42, 0.62, 0x3f6b73)
  yard(k, 4.0, 3.5, 0.36, 0xa89a84, 1.0, 0, 0x978a75)
  for (let i = 0; i < 8; i++) k.rod(0.07, 0.6, C.wood, 1.65, 0.13 + (i % 3) * 0.13, -0.6 + Math.floor(i / 3) * 0.15, Math.PI / 2)
  tree(k, 1.6, 0.9, 0.75, 0x8f9a55)
  return [0.4, 1.76, -0.4]
}

// ---------- Multan and Faisalabad ----------
function depot(k) {
  // Loading bays and painted trucks.
  k.box(4.4, 0.06, 3.8, C.pavement)
  k.box(3.5, 1.2, 1.7, 0xd9b98a, 0, 0.06, -0.95)
  k.add(profile([[-0.95, 0], [0.95, 0], [0.95, 0.12], [0, 0.55], [-0.95, 0.12]], 3.7).rotateY(Math.PI / 2), 0x7f9296, 0, 1.26, -0.95)
  for (let i = 0; i < 3; i++) {
    k.box(0.8, 0.8, 0.05, 0x5f7276, -1.1 + i * 1.1, 0.08, -0.09)
    for (let j = 0; j < 5; j++) k.box(0.8, 0.02, 0.07, 0x4b5b5e, -1.1 + i * 1.1, 0.16 + j * 0.15, -0.09)
  }
  const truck = (x, z, a, b) => k.at(x, 0.06, z, Math.PI / 2, () => {
    k.box(1.15, 0.6, 0.52, a, -0.15, 0.16, 0)
    for (let i = 0; i < 5; i++) k.box(0.12, 0.12, 0.54, [C.canary, 0x3f7f93, C.white][i % 3], -0.62 + i * 0.23, 0.38, 0)
    k.box(0.36, 0.5, 0.5, b, 0.62, 0.16, 0)
    k.box(0.4, 0.26, 0.54, a, 0.58, 0.66, 0)
    k.box(0.02, 0.2, 0.4, C.glass, 0.81, 0.4, 0)
    for (const wx of [-0.5, 0.0, 0.6]) for (const wz of [-0.24, 0.24]) k.cyl(0.1, 0.1, 0.06, C.dark, wx, 0.02, wz, 10)
  })
  truck(-1.1, 0.95, 0xc2492f, 0x2f6b73)
  truck(0.05, 1.0, 0x2f7f86, 0xd9a13c)
  k.box(0.5, 0.36, 0.5, C.woodLight, 1.4, 0.06, 0.8)
  k.box(0.42, 0.32, 0.42, C.wood, 1.38, 0.42, 0.78)
  return [0, 1.8, -0.95]
}
function haveli(k) {
  // Blue Multani tiles, carved doors and a jharokha over the street.
  const wall = 0xe5cba0
  const blue = 0x2f7fb0
  k.box(4.4, 0.06, 3.9, 0xd6bd92)
  k.box(3.8, 1.75, 1.3, wall, 0, 0.06, -1.15)
  for (const s of [-1, 1]) k.box(0.9, 1.45, 1.7, wall, s * 1.45, 0.06, 0.3)
  k.box(2.0, 1.45, 0.4, wall, 0, 0.06, 1.0)
  for (const [w, d, x, y, z] of [[3.94, 1.44, 0, 1.81, -1.15], [1.04, 1.84, -1.45, 1.51, 0.3], [1.04, 1.84, 1.45, 1.51, 0.3], [2.06, 0.52, 0, 1.51, 1.0]]) k.box(w, 0.1, d, blue, x, y, z)
  // Tile band
  for (let i = 0; i < 19; i++) k.box(0.13, 0.13, 0.03, i % 2 ? blue : C.white, -1.8 + i * 0.2, 1.32, i > 3 && i < 15 ? 1.21 : 1.16, 0, 0, Math.PI / 4)
  k.arch(0.98, 1.18, 0.05, blue, 0, 0.06, 1.2)
  k.arch(0.8, 1.04, 0.08, C.woodDark, 0, 0.06, 1.2)
  for (const x of [-0.2, 0.2]) for (let i = 0; i < 3; i++) k.box(0.22, 0.2, 0.03, C.wood, x, 0.14 + i * 0.26, 1.28)
  for (const s of [-1, 1]) {
    k.arch(0.42, 0.7, 0.05, blue, s * 1.45, 0.3, 1.15)
    k.arch(0.3, 0.56, 0.07, C.glass, s * 1.45, 0.34, 1.15)
  }
  // Jharokha
  k.at(0, 1.61, 1.05, 0, () => {
    k.box(1.0, 0.1, 0.62, C.wood, 0, 0, 0.05)
    for (const x of [-0.44, -0.15, 0.15, 0.44]) k.cyl(0.03, 0.035, 0.56, C.woodDark, x, 0.1, 0.3, 8)
    k.box(0.92, 0.18, 0.04, C.wood, 0, 0.1, 0.32)
    k.box(0.9, 0.56, 0.3, C.wood, 0, 0.1, -0.12)
    k.box(1.14, 0.06, 0.76, blue, 0, 0.66, 0.05)
    k.onion(0.3, blue, 0, 0.72, 0.05, 0.8)
  })
  k.cyl(0.26, 0.3, 0.1, blue, 0, 0.08, 0.1, 8)
  tree(k, 0.55, -0.1, 0.72, C.leafDark)
  k.onion(0.24, blue, -1.6, 1.91, -1.2)
  k.onion(0.24, blue, 1.6, 1.91, -1.2)
  return [0.75, 1.91, -1.0]
}
function mill(k) {
  // Weaving sheds, a tall chimney, and cloth drying in every colour.
  k.box(4.4, 0.06, 3.8, C.pavement)
  k.box(2.9, 1.0, 1.9, 0xb0634a, -0.5, 0.06, -0.8)
  for (let i = 0; i < 4; i++) k.add(profile([[-0.36, 0], [0.36, 0], [-0.36, 0.5]], 1.96), 0x8fa0a1, -1.58 + i * 0.725, 1.06, -0.8)
  k.windows(5, 1, 0.32, 0.4, 0.54, 0, C.glass, -0.5, 0.42, 0.16, C.white)
  k.cyl(0.17, 0.26, 3.4, 0xa5533a, 1.5, 0.06, -1.1, 14)
  for (const y of [2.7, 3.1]) k.cyl(0.21, 0.21, 0.08, C.white, 1.5, y, -1.1, 14)
  k.box(1.1, 0.85, 1.0, C.green, 1.4, 0.06, 0.2)
  roof(k, 1.1, 1.0, 0.91, C.white, 1.4, 0.2)
  k.box(0.4, 0.6, 0.05, C.dark, 1.4, 0.06, 0.71)
  ;[0xd9694a, C.canary, 0x3f7f93, 0x9c4f7a, 0x5f9a6a].forEach((c, i) => {
    const x = -1.75 + i * 0.52
    k.box(0.4, 0.62, 0.02, c, x, 0.28, 1.25, 0, 0.06)
    k.bar([x - 0.24, 0.06, 1.25], [x - 0.24, 0.98, 1.25], 0.015, C.woodDark)
  })
  k.bar([-2.0, 0.92, 1.25], [0.58, 0.92, 1.25], 0.012, C.dark)
  return [1.4, 1.01, 0.2]
}

// ---------- Gilgit and Haroonabad ----------
function lodge(k) {
  // A steep-roofed timber lodge on a stone base.
  k.box(4.2, 0.06, 3.7, 0x9da07a)
  k.box(3.0, 0.5, 2.0, 0x8f877a, 0, 0.06, -0.5)
  k.box(2.9, 0.8, 1.9, C.wood, 0, 0.56, -0.5)
  k.gable(2.5, 1.5, 3.3, 0x5b3a28, 0, 1.3, -0.5, Math.PI / 2)
  k.gable(2.0, 1.2, 0.04, C.woodLight, 0, 1.34, 0.72, 0)
  k.windows(3, 1, 0.42, 0.42, 0.85, 0, C.warm, 0, 0.72, 0.47, C.woodDark)
  k.box(0.46, 0.5, 0.05, C.warm, 0, 1.6, 0.76)
  balcony(k, 2.2, 0.5, 0, 1.3, 0.85, C.wood, C.woodDark)
  k.box(0.34, 1.6, 0.34, 0x8f877a, 1.0, 1.4, -1.0)
  k.bar([-1.7, 0.06, 1.2], [-1.7, 1.5, 1.2], 0.03, C.woodDark)
  for (let i = 0; i < 6; i++) k.box(0.18, 0.13, 0.01, [0xd9694a, C.canary, 0x3f7f93][i % 3], -1.45 + i * 0.5, 1.32 - Math.sin((i + 0.5) * 0.5) * 0.12, 1.2)
  return [0, 2.8, 0.1]
}
function village(k) {
  // The old family house: brick rooms around a big open courtyard.
  const brick = 0xb8704f
  k.box(4.4, 0.05, 3.9, 0xd3b283)
  k.box(3.6, 0.95, 0.95, brick, -0.3, 0.05, -1.4)
  roof(k, 3.6, 0.95, 1.0, 0xe0c79c, -0.3, -1.4)
  k.box(0.9, 0.85, 1.4, brick, -1.7, 0.05, -0.25)
  roof(k, 0.9, 1.4, 0.9, 0xe0c79c, -1.7, -0.25)
  for (let i = 0; i < 4; i++) k.box(0.34, 0.62, 0.05, i % 2 ? 0x3f7f93 : C.woodDark, -0.85 + i * 0.72, 0.05, -0.92)
  k.box(2.6, 0.05, 0.6, 0xc9a96e, 0.15, 0.92, -0.68)
  for (let i = 0; i < 4; i++) k.cyl(0.035, 0.045, 0.88, C.woodDark, -1.05 + i * 0.8, 0.05, -0.42, 7)
  yard(k, 4.3, 3.8, 0.42, brick, 1.1, 0.6, 0xe0c79c)
  charpai(k, -0.55, 0.35, 0.15)
  charpai(k, 0.4, 0.05, -0.4)
  // Neem tree, hand pump and tractor
  k.at(-1.45, 0, 1.15, 0, () => {
    k.tube([[0, 0, 0], [0.05, 0.6, 0], [0, 1.2, 0.03]], 0.1, C.woodDark, 6, 7)
    for (const [x, y, z, r] of [[0, 1.6, 0, 0.55], [0.42, 1.42, 0.12, 0.4], [-0.4, 1.4, -0.1, 0.42], [0, 1.45, 0.42, 0.36]]) k.rock(r, 0x6f8f42, x, y, z, 0.8, x * 4)
  })
  k.cyl(0.06, 0.07, 0.5, 0x3f7f6a, 0.1, 0.05, 1.05, 10)
  k.bar([0.1, 0.52, 1.05], [-0.22, 0.72, 1.05], 0.02, C.dark)
  k.bar([0.1, 0.42, 1.05], [0.3, 0.4, 1.05], 0.025, 0x3f7f6a)
  k.box(0.4, 0.05, 0.3, 0xb9b5a8, 0.36, 0.05, 1.05)
  k.at(1.45, 0.05, 0.35, Math.PI / 2 + 0.3, () => {
    k.box(0.62, 0.26, 0.3, 0xb8362a, 0.16, 0.2, 0)
    k.box(0.32, 0.12, 0.36, 0xb8362a, -0.26, 0.3, 0)
    k.box(0.2, 0.2, 0.22, C.dark, -0.26, 0.42, 0)
    k.cyl(0.02, 0.02, 0.3, C.dark, 0.3, 0.46, 0.08, 6)
    for (const z of [-0.24, 0.24]) {
      k.add(wheel(0.26, 0.12), C.dark, -0.26, 0.26, z)
      k.add(wheel(0.12, 0.13), C.canary, -0.26, 0.26, z)
      k.add(wheel(0.15, 0.08), C.dark, 0.36, 0.15, z * 0.85)
    }
  })
  return [0.6, 1.1, -1.4]
}
const wheel = (r, w) => new CylinderGeometry(r, r, w, 16).rotateX(Math.PI / 2)
function grain(k) {
  // A trader's office behind a hill of wheat sacks.
  k.box(4.3, 0.06, 3.7, 0xd8c49a)
  k.box(2.7, 1.2, 1.5, 0xe9d3a4, -0.3, 0.06, -0.9)
  roof(k, 2.7, 1.5, 1.26, 0xb5653f, -0.3, -0.9)
  k.box(2.5, 0.4, 0.07, 0x3f7f6a, -0.3, 1.36, -0.2)
  for (let i = 0; i < 4; i++) k.box(0.36, 0.07, 0.03, 0xf4ecd6, -1.05 + i * 0.5, 1.53, -0.15)
  k.box(1.0, 0.85, 0.05, C.dark, -0.8, 0.06, -0.13)
  k.windows(1, 1, 0.6, 0.45, 0, 0, C.glass, 0.45, 0.45, -0.14, 0x3f7f6a)
  for (let i = 0; i < 6; i++) k.box(0.28, 0.05, 0.6, i % 2 ? C.white : 0x3f7f6a, -1.0 + i * 0.28, 1.06, 0.12, 0, 0.3)
  const sack = (x, y, z, r) => k.add(new SphereGeometry(0.24, 9, 7), [0xd9bd87, 0xcfae77, 0xe3cc9c][Math.round(Math.abs(x * 7)) % 3], x, y, z, 0, r, 0, 1.25, 0.62, 0.8)
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 4 - layer; i++) for (let j = 0; j < 2; j++) sack(0.6 + layer * 0.24 + i * 0.44, 0.2 + layer * 0.25, 0.75 + j * 0.42, i)
  k.cone(0.62, 0.5, 0xe3b34f, -1.35, 0.06, 0.95, 18)
  k.bar([-0.55, 0.06, 0.95], [-0.55, 0.95, 0.95], 0.03, C.woodDark)
  k.box(0.7, 0.03, 0.04, C.steel, -0.55, 0.92, 0.95)
  for (const s of [-1, 1]) k.cyl(0.13, 0.1, 0.03, C.steel, -0.55 + s * 0.3, 0.55, 0.95, 12)
  return [0.4, 1.36, -0.8]
}

export default { bungalow, hostel, cell, trading, landing, bungalow2, noc, stonehouse, depot, haveli, mill, lodge, village, grain }
