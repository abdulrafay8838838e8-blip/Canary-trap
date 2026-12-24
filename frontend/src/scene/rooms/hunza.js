import { BoxGeometry, CylinderGeometry } from 'three'
import { C } from '../kit.js'
import { desk, patternRug, plant, rug, sofa, stool } from './furniture.js'
import { mountains } from './cities.js'

function stones(k, color, wall = 'both') {
  const tint = [0.92, 1.06, 0.98].map((f) => ((color >> 16) * f << 16) | (((color >> 8) & 255) * f << 8) | ((color & 255) * f))
  for (let i = 0; i < 60; i++) {
    const u = ((i * 1.618) % 1) - 0.5
    const y = 0.15 + ((i * 0.37) % 1) * 3.3
    if (wall !== 'left') k.box(0.7 + (i % 3) * 0.16, 0.26, 0.04, tint[i % 3], u * 9.4, y, -4.62)
    if (wall !== 'back') k.box(0.04, 0.26, 0.7 + (i % 3) * 0.16, tint[(i + 1) % 3], -5.21, y, u * 8.2)
  }
}

const inn = {
  walls: [0xb58a5c, 0x9b9384],
  floor: 0x8a5a35,
  pattern: 'planks',
  trim: 0x5a3a24,
  pc: { x: 1.1, w: 1.15, h: 0.74, y: 1.2, towerX: 1.75 },
  build(k, room) {
    // Reception: a long front desk, a key rack, a fire and rugs.
    k.box(4.4, 1.12, 0.85, C.wood, 0.4, 0, -3.65)
    k.box(4.7, 0.09, 1.1, C.woodDark, 0.4, 1.11, -3.62)
    for (let i = 0; i < 7; i++) k.box(0.5, 0.8, 0.04, C.woodLight, -1.45 + i * 0.62, 0.16, -3.21)
    k.dome(0.11, C.brass, -0.6, 1.2, -3.4, 0.9, 14)
    k.box(0.7, 0.05, 0.5, 0x2f5d46, -1.2, 1.2, -3.55, 0.15)
    // Keys
    k.box(2.6, 1.2, 0.07, C.woodDark, 0.4, 2.35, -4.6)
    for (let i = 0; i < 18; i++) {
      const x = -0.66 + (i % 6) * 0.42
      const y = 2.45 + Math.floor(i / 6) * 0.37
      k.box(0.32, 0.28, 0.03, C.wood, x, y, -4.56)
      if (i % 5 !== 2) k.box(0.07, 0.17, 0.03, C.brass, x, y + 0.06, -4.53)
    }
    room.window(k, { at: 3.7, y: 1.35, w: 1.8, h: 1.7, frame: 0x5a3a24, view: mountains })
    // Stone fireplace on the left wall
    stones(k, 0x9b9384, 'left')
    k.at(-4.9, 0, -0.5, Math.PI / 2, () => {
      k.box(2.5, 1.7, 0.6, 0x8a8274, 0, 0, 0)
      k.box(1.5, 2.1, 0.5, 0x9b9384, 0, 1.7, -0.05)
      k.box(2.8, 0.13, 0.8, C.woodDark, 0, 1.7, 0.05)
      k.box(1.4, 1.0, 0.05, 0x1c1714, 0, 0.12, 0.3)
      for (let i = 0; i < 3; i++) k.rod(0.09, 1.0, C.woodDark, 0, 0.24 + i * 0.1, 0.38 - i * 0.05, i * 0.25)
      for (const [x, h, c] of [[-0.25, 0.55, 0xe08a2c], [0.05, 0.75, 0xd9552e], [0.3, 0.5, 0xf0c04a]]) k.cone(0.16, h, c, x, 0.35, 0.36, 6)
      for (let i = 0; i < 3; i++) k.cyl(0.07, 0.05, 0.2 + i * 0.06, C.brass, -0.8 + i * 0.3, 1.83, 0.1, 10)
    })
    patternRug(k, 3.4, 2.3, -2.7, -0.4, 0x8d2f2a, 0x2f2430, 0xe3c58d, Math.PI / 2)
    k.at(-3.4, 0, 2.6, Math.PI, () => sofa(k, 0, 0, 0, 0x7a4a3a, 2.4))
    rug(k, 2.4, 1.2, 3.6, -1.4, 0x2f6b73, 0x1f4a52)
    k.box(0.8, 0.5, 0.45, 0x3f7f93, 4.5, 0.02, 1.2, 0.3)
    k.box(0.6, 0.75, 0.4, 0xb8503f, 4.6, 0.02, 2.0, -0.2)
    plant(k, 4.6, 3.3, 1)
  },
}

const archive = {
  walls: [0xaca392, 0x9b9384],
  floor: 0x9a8b73,
  pattern: 'stone',
  trim: 0x5a3a24,
  pc: { x: 0.5, w: 1.3, h: 0.8 },
  vault: [-3.7, -4.0],
  build(k, room) {
    // Stone and timber, scrolls and record boxes.
    stones(k, 0xaca392)
    for (const y of [1.2, 2.5]) {
      k.box(10.4, 0.16, 0.12, 0x5a3a24, 0, y, -4.58)
      k.box(0.12, 0.16, 9.2, 0x5a3a24, -5.16, y, 0)
    }
    desk(k, 0.5, -3.75, 2.9, 1.2, 0x6b4630, 0x5a3420)
    k.box(0.9, 0.03, 0.6, 0xe9d9ae, -0.6, 0.95, -3.55, 0.12)
    k.at(-0.6, 1.0, -3.3, 0.12, () => k.rod(0.05, 0.9, 0xe9d9ae, 0, 0, 0, 0, 10))
    stool(k, 0.6, -2.5, 0x6b4630)
    room.window(k, { at: 3.5, y: 1.45, w: 1.3, h: 1.6, frame: 0x5a3a24, view: mountains })
    // Scroll rack
    k.at(-4.9, 0, 2.9, Math.PI / 2, () => {
      k.box(2.4, 2.5, 0.06, 0x5a3420, 0, 0, -0.2)
      for (let i = 0; i <= 5; i++) k.box(0.06, 2.5, 0.5, 0x6b4630, -1.17 + i * 0.468, 0, 0)
      for (let i = 0; i <= 5; i++) k.box(2.4, 0.06, 0.5, 0x6b4630, 0, i * 0.488, 0)
      for (let i = 0; i < 25; i++) for (let j = 0; j < (i % 3) + 1; j++) k.add(new CylinderGeometry(0.07, 0.07, 0.56, 9).rotateX(Math.PI / 2), i % 4 ? 0xe9d9ae : 0xd3bd86, -0.98 + (i % 5) * 0.468 + j * 0.12, 0.14 + Math.floor(i / 5) * 0.488, 0.05)
    })
    for (const [x, y, z] of [[4.4, 0, -1.3], [4.5, 0.55, -1.3], [4.4, 0, -0.3]]) {
      k.box(0.95, 0.5, 0.75, 0x7a5233, x, y, z)
      k.box(0.98, 0.07, 0.78, C.brass, x, y + 0.34, z)
    }
    k.cyl(0.05, 0.07, 0.34, C.brass, 1.6, 0.95, -3.9, 8)
    k.ball(0.12, 0xf3dfa0, 1.6, 1.4, -3.9, 1.2, 10)
    rug(k, 2.7, 2.0, -3.2, 0.6, 0x7d2f2a, 0xc99a5c)
  },
}

const boathouse = {
  walls: [0x3f9ba3, 0x35868d],
  floor: 0xc49a66,
  pattern: 'planks',
  trim: C.white,
  pc: { x: 0.9, w: 1.15, h: 0.74, y: 1.12, towerX: 1.5 },
  build(k, room) {
    // The ticket office: oars, life jackets and the lake outside.
    for (let i = 0; i < 17; i++) k.box(0.02, 3.8, 0.02, 0x2f7f86, -4.9 + i * 0.62, 0, -4.61)
    k.box(3.6, 1.05, 0.85, C.white, 0.5, 0, -3.65)
    k.box(3.9, 0.08, 1.05, 0xd9553e, 0.5, 1.04, -3.63)
    k.box(0.5, 0.06, 0.32, C.canary, -0.7, 1.12, -3.5, 0.2)
    k.box(1.6, 0.6, 0.06, C.canary, 0.4, 2.75, -4.6)
    for (const [i, w] of [0.3, 0.22, 0.36, 0.2].entries()) k.box(w, 0.16, 0.02, 0x2a3a3e, -0.05 + i * 0.36, 2.97, -4.56)
    room.window(k, { at: 3.4, y: 1.2, w: 2.5, h: 1.9, view: (kk, w, h, night) => {
      mountains(kk, w, h, night)
      kk.box(w, h * 0.34, 0.012, night ? 0x1f6a70 : 0x35b3b5, 0, 0, 0.11)
      kk.slabWall([[-0.2, 0.2], [0.05, 0.2], [0.02, 0.13], [-0.16, 0.13]], w, h, 0xd9553e, 0.125)
      kk.slabWall([[0.2, 0.14], [0.4, 0.14], [0.37, 0.07], [0.23, 0.07]], w, h, C.canary, 0.125)
    } })
    // Life jackets and oars on the left
    for (let i = 0; i < 4; i++) {
      k.box(0.2, 0.75, 0.6, i % 2 ? C.canary : 0xe0702c, -5.05, 1.5, -3.2 + i * 0.85)
      k.box(0.03, 0.07, 0.62, C.dark, -4.94, 1.75, -3.2 + i * 0.85)
      k.ball(0.04, C.brass, -5.1, 2.33, -3.2 + i * 0.85, 1, 7)
    }
    for (let i = 0; i < 4; i++) k.at(-4.95, 0, 1.2 + i * 0.35, 0, () => {
      k.bar([0.25, 0, 0], [-0.1, 2.6, 0], 0.035, C.woodLight)
      k.box(0.05, 0.7, 0.24, [0xd9553e, 0x2f5fa3, C.canary, C.white][i], 0.2, 0.02, 0)
    })
    // A small boat under repair on trestles
    k.at(-2.9, 0, 3.0, 0.12, () => {
      for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) k.bar([x - 0.15, 0, z], [x + 0.1, 0.55, z * 0.4], 0.04, C.wood)
      k.add(new BoxGeometry(2.4, 0.4, 0.9), 0xd9553e, 0, 0.78, 0)
      k.box(2.2, 0.05, 0.74, 0xf0e4d2, 0, 0.96, 0)
      k.box(0.18, 0.06, 0.84, C.woodLight, -0.4, 1.0, 0)
      k.box(0.18, 0.06, 0.84, C.woodLight, 0.5, 1.0, 0)
      k.box(2.42, 0.09, 0.92, C.white, 0, 0.86, 0)
    })
    k.cyl(0.2, 0.18, 0.34, C.canary, -1.2, 0, 3.4, 14)
    plant(k, 4.6, 2.3, 1, C.white)
  },
}

const cafe = {
  walls: [0xf2dcd6, 0xe9c9c4],
  floor: 0xc49a66,
  pattern: 'planks',
  pc: { x: 0.9, w: 1.25, h: 0.78, y: 1.12, laptop: true, noTower: true },
  build(k, room) {
    // The counter, with an open laptop on public Wi-Fi.
    k.box(4.2, 1.05, 0.9, C.wood, 0.2, 0, -3.6)
    k.box(4.5, 0.08, 1.1, 0xf4ecd6, 0.2, 1.04, -3.58)
    for (let i = 0; i < 6; i++) k.box(0.6, 0.72, 0.04, 0xd98a9c, -1.55 + i * 0.7, 0.16, -3.13)
    // Coffee machine and cakes
    k.box(0.85, 0.65, 0.6, 0xb8503f, -1.4, 1.12, -3.75)
    k.box(0.75, 0.12, 0.62, C.steel, -1.4, 1.3, -3.72)
    for (const x of [-1.6, -1.2]) k.cyl(0.06, 0.05, 0.1, C.white, x, 1.14, -3.38, 10)
    k.cyl(0.3, 0.3, 0.03, C.white, -0.35, 1.22, -3.5, 20)
    k.cyl(0.05, 0.1, 0.1, C.white, -0.35, 1.12, -3.5, 10)
    k.cyl(0.25, 0.25, 0.16, 0xe9a93c, -0.35, 1.25, -3.5, 20)
    k.cyl(0.26, 0.26, 0.04, 0xf4ecd6, -0.35, 1.41, -3.5, 20)
    k.box(2.6, 0.06, 0.34, C.woodLight, -0.6, 2.35, -4.45)
    for (let i = 0; i < 8; i++) k.cyl(0.09, 0.08, 0.2, [C.white, 0xd98a9c, 0x8fc0b4][i % 3], -1.7 + i * 0.31, 2.41, -4.45, 12)
    // Chalkboard and the Wi-Fi card
    k.box(1.3, 0.95, 0.05, 0x2a3a3e, 1.75, 2.2, -4.6)
    for (let i = 0; i < 4; i++) k.box(0.85 - (i % 2) * 0.25, 0.05, 0.02, i ? 0xe9e4d6 : C.canary, 1.68, 2.92 - i * 0.18, -4.56)
    room.window(k, { at: 3.9, y: 1.3, w: 1.7, h: 1.8, view: blossom })
    const set = (x, z, c) => {
      k.cyl(0.55, 0.55, 0.05, C.white, x, 0.74, z, 22)
      k.cyl(0.05, 0.2, 0.74, C.dark, x, 0, z, 12)
      for (const s of [-1, 1]) stool(k, x + s * 0.92, z + 0.1, c, 0.46)
      k.cyl(0.07, 0.05, 0.16, 0x8fc0b4, x, 0.79, z, 10)
      k.ball(0.11, 0xf3c3cf, x, 1.03, z, 0.9, 8)
    }
    set(-3.7, -1.2, 0xd98a9c)
    set(-3.7, 2.9, 0x5f9a8a)
    room.window(k, { wall: 'left', at: 0.7, y: 1.2, w: 2.6, h: 1.8, bars: 3, view: blossom })
    for (let i = 0; i < 10; i++) k.ball(0.07, i % 2 ? 0xf0c04a : 0xf3c3cf, -4.4 + i * 1.02, 3.35 - Math.sin(((i % 5) / 4) * Math.PI) * 0.2, -4.35, 1, 7)
    plant(k, 4.6, 2.3, 1.1, C.white)
  },
}
function blossom(k, w, h, night) {
  mountains(k, w, h, night)
  for (const [x, y, s] of [[-0.42, 0.7, 0.34], [-0.28, 0.84, 0.26], [0.42, 0.78, 0.3], [0.3, 0.92, 0.2]]) k.add(new CylinderGeometry(s, s, 0.012, 9).rotateX(Math.PI / 2), x > 0 ? 0xeba9bb : 0xf3c3cf, x * w, y * h, 0.12)
  k.box(0.06, h * 0.7, 0.012, 0x6b4634, -0.4 * w, 0, 0.11)
}

const basecamp = {
  walls: [0xe08a2c, 0xd07c22],
  floor: 0x8f8468,
  pattern: 'stone',
  trim: 0x4b3a2a,
  pc: { x: 0.3, w: 1.25, h: 0.78, laptop: true, noTower: true },
  build(k, room) {
    // Inside the big tent: a folding table, maps, sleeping bags and a tough laptop.
    for (let i = 0; i < 5; i++) {
      k.box(0.09, 3.8, 0.06, 0xb8691c, -4.6 + i * 2.3, 0, -4.6)
      k.box(0.06, 3.8, 0.09, 0xa85e18, -5.2, 0, -4 + i * 2.1)
    }
    k.at(0.3, 0, -3.75, 0, () => {
      k.box(2.7, 0.06, 1.1, 0xb9c0ac, 0, 0.89, 0)
      for (const s of [-1, 1]) {
        k.bar([s * 1.2, 0, -0.45], [s * 0.7, 0.9, 0.45], 0.03, C.steel)
        k.bar([s * 0.7, 0, 0.45], [s * 1.2, 0.9, -0.45], 0.03, C.steel)
      }
    })
    k.box(1.45, 0.07, 0.86, C.canary, 0.3, 0.92, -3.4)
    k.box(0.36, 0.55, 0.22, 0x2f3b3e, -0.8, 0.95, -3.85)
    k.bar([-0.7, 1.5, -3.85], [-0.62, 2.1, -3.85], 0.014, C.dark)
    k.box(2.2, 1.4, 0.03, 0xe9e4d0, -2.6, 1.75, -4.56)
    k.at(-2.6, 1.8, -4.54, 0, () => {
      for (let i = 0; i < 4; i++) k.slabWall([[-0.4 + i * 0.05, 0.1 + i * 0.1], [0.3 - i * 0.06, 0.08 + i * 0.12], [0.42 - i * 0.1, 0.5], [0.1, 0.92 - i * 0.12], [-0.36 + i * 0.09, 0.7]], 2.1, 1.3, [0xc9d3a4, 0xb9b58a, 0xa99a7a, 0xf4f5f2][i], i * 0.012)
      k.bar([-0.7, 0.2, 0.07], [0.0, 0.85, 0.07], 0.014, C.red)
    })
    room.window(k, { at: 3.2, y: 0.9, w: 2.3, h: 2.2, frame: 0x4b3a2a, bars: 1, view: (kk, w, h, night) => {
      const c = night ? 0x5b5548 : 0x9a8b76
      kk.slabWall([[-0.5, 0], [0.5, 0], [0.5, 0.35], [0.4, 0.62], [0.33, 0.4], [0.2, 0.85], [0.1, 0.5], [0, 0.95], [-0.1, 0.55], [-0.2, 0.78], [-0.3, 0.42], [-0.4, 0.6], [-0.5, 0.3]], w, h, c, 0.07)
      kk.box(w, h * 0.14, 0.012, night ? 0x5f5a4a : 0xb9ab88, 0, 0, 0.09)
    } })
    stool(k, 0.4, -2.6, 0x3f6b73, 0.5)
    ;[[-4.2, -1.6, 0x2f7f93], [-4.2, -0.2, 0xb8503f], [-4.2, 1.2, 0x5f9a6a]].forEach(([x, z, c]) => {
      k.box(1.9, 0.09, 1.0, 0x3b4a4e, x, 0, z)
      k.box(1.8, 0.2, 0.86, c, x, 0.09, z)
      k.box(0.4, 0.14, 0.7, C.white, x - 0.65, 0.29, z)
    })
    k.box(0.7, 0.95, 0.45, 0x2f5fa3, 4.5, 0, -1.2, 0.3)
    k.box(0.6, 0.8, 0.4, 0xb8503f, 4.6, 0, -0.3, -0.2)
    for (const x of [-4.8, -4.6]) k.bar([x, 0, 3.6], [x + 0.2, 1.7, 3.9], 0.025, C.steel)
    k.cyl(0.03, 0.03, 0.6, C.dark, 3.6, 3.3, 1.4, 6)
    k.cyl(0.13, 0.16, 0.3, 0xf3dfa0, 3.6, 3.05, 1.4, 12)
    k.cyl(0.18, 0.18, 0.05, C.dark, 3.6, 3.0, 1.4, 12)
    k.box(0.75, 0.42, 0.5, C.dark, 4.3, 0, 2.4)
    k.cyl(0.17, 0.17, 0.2, C.steel, 4.3, 0.42, 2.4, 14)
  },
}

export default { inn, archive, boathouse, cafe, basecamp }
