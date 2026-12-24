import { CircleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { C } from '../kit.js'
import { bed, bookshelf, chair, desk, deskLamp, lamp, patternRug, picture, plant, rack, rug, sofa, stool, table, wallScreen } from './furniture.js'
import { skyline } from './lahore.js'

const home = {
  walls: [0xe6d8bd, 0xdccaa8],
  floor: 0xb98a5c,
  pattern: 'planks',
  pc: { x: 0.2 },
  build(k, room) {
    desk(k, 0.2, -3.85, 2.9, 1.2, C.wood)
    chair(k, 0.3, -2.45, Math.PI + 0.2, 0x7a4a3a)
    deskLamp(k, -0.95, 0.95, -3.9)
    room.window(k, { at: 3.3, w: 2, view: skyline([0x7c9a72, 0x688a63, 0x93ab84], [[0.2, 0.5, 0.34], [0.55, 0.5, 0.44], [0.85, 0.4, 0.3]]) })
    bookshelf(k, -3.4, -4.35, 0, 2.4, 2.7)
    sofa(k, -4.45, 0.2, Math.PI / 2, 0x55786f, 2.6)
    patternRug(k, 2.6, 1.9, -3.1, 0.4, 0x9c4a3a, 0x3b2a2a, 0xe3c58d, Math.PI / 2)
    picture(k, 0.2, 1.75, 1.5, 1.0, [0xdfe8e2, 0x7fa08a, 0xc99a3f], 'left')
    picture(k, -1.0, 2.3, 0.7, 0.9, [0xf0e6d0, 0x8a5a4a])
    k.box(0.9, 0.5, 2.0, C.wood, -4.7, 0, 3.0)
    k.box(0.5, 0.85, 1.3, C.dark, -4.75, 0.55, 3.0)
    plant(k, 4.6, 2.2, 1.1)
  },
}

const hostel = {
  walls: [0xcfd8c9, 0xbfcab9],
  floor: 0xb3aea0,
  pattern: 'tiles',
  pc: { x: 0.3, w: 1.25, h: 0.78 },
  build(k, room) {
    // One bed, one desk, one kettle, and far too many extension leads.
    desk(k, 0.3, -3.85, 2.3, 1.1, C.woodLight)
    chair(k, 0.35, -2.6, Math.PI + 0.3, 0x4f6f8a)
    bed(k, -4.2, -0.7, 0, 0x3f6f93, 1.6, 3.1)
    k.box(1.3, 2.7, 0.7, 0x8a6a48, -2.4, 0, -4.25)
    k.box(0.02, 2.5, 0.02, C.woodDark, -2.4, 0.1, -3.88)
    room.window(k, { at: 3.2, w: 1.8, h: 1.5, view: skyline([0x7c9a72, 0x688a63, 0x93ab84], [[0.2, 0.5, 0.4], [0.6, 0.6, 0.55], [0.9, 0.3, 0.34]]) })
    // Shared Wi-Fi router, high on the wall
    k.box(0.7, 0.06, 0.32, C.wood, 1.75, 2.6, -4.45)
    k.box(0.42, 0.1, 0.24, C.white, 1.75, 2.66, -4.45)
    for (const s of [-1, 1]) k.box(0.03, 0.3, 0.03, C.dark, 1.75 + s * 0.16, 2.72, -4.5)
    // Posters, timetable, washing line
    k.box(0.7, 0.95, 0.03, 0xd9694a, -0.9, 1.9, -4.6)
    k.box(0.4, 0.4, 0.02, C.canary, -0.9, 2.25, -4.58, 0, 0, 0.78)
    k.box(0.04, 0.7, 1.0, C.white, -5.18, 1.7, 1.7)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.box(0.02, 0.1, 0.18, (i + j) % 3 ? 0xcfe0dc : 0xf0c04a, -5.15, 1.78 + i * 0.15, 1.32 + j * 0.25)
    k.bar([-5.1, 3.1, 0.2], [-1.0, 3.1, -4.5], 0.012, C.dark)
    ;[0xb8503f, C.white, 0x3f7f93].forEach((c, i) => k.box(0.42, 0.56, 0.03, c, -4.2 + i * 0.95, 2.54, -0.9 - i * 1.08, 0.82))
    k.box(0.5, 0.5, 0.5, 0x8a6a48, -4.6, 0, 1.4)
    k.cyl(0.13, 0.16, 0.26, C.steel, -4.65, 0.5, 1.4, 14)
    k.cyl(0.06, 0.05, 0.1, C.white, -4.42, 0.5, 1.55, 10)
    rug(k, 2.2, 1.4, -2.4, -1.2, 0x4f6f8a, 0x35505f)
    for (let i = 0; i < 4; i++) k.box(0.5, 0.09, 0.36, [0x9c4a3a, 0x2f6b73, 0xc99a3f, 0x4d5f4a][i], 4.5, i * 0.09, -0.9, i * 0.3)
  },
}

const trading = {
  walls: [0xe6e9e6, 0xd3d9d7],
  floor: 0x7f8f93,
  trim: 0x1f5f70,
  pc: { x: 0.1, w: 1.7, h: 1.0 },
  build(k, room) {
    // Four screens of prices and a view of the sea.
    desk(k, 0.1, -3.85, 4, 1.25, C.white, 0x1f5f70)
    for (const s of [-1, 1]) k.at(0.1 + s * 1.5, 0.95, -3.72, -s * 0.36, () => {
      k.box(0.4, 0.04, 0.3, C.dark)
      k.box(1.1, 0.75, 0.07, C.dark, 0, 0.28, 0)
      k.box(1.0, 0.65, 0.02, 0x17333b, 0, 0.33, 0.04)
      for (let i = 0; i < 8; i++) k.box(0.06, 0.12 + ((i * 5) % 7) * 0.05, 0.012, i % 3 ? 0x8fc0b4 : 0xe58b78, -0.42 + i * 0.12, 0.42 + ((i * 3) % 4) * 0.05, 0.055)
    })
    chair(k, 0.2, -2.35, Math.PI, 0x1f5f70)
    room.window(k, { at: 3.35, y: 0.9, w: 2.8, h: 2.3, frame: C.white, bars: 3, view: (kk, w, h, night) => {
      kk.box(w, h * 0.45, 0.012, night ? 0x24505f : 0x4d9db3, 0, 0, 0.07)
      kk.box(w, h * 0.12, 0.012, night ? 0x6b6450 : 0xe3cd9c, 0, 0, 0.085)
      kk.slabWall([[-0.05, 0.4], [0.2, 0.4], [0.17, 0.34], [-0.02, 0.34]], w, h, 0xb8503f, 0.09)
      kk.slabWall([[0.06, 0.42], [0.16, 0.44], [0.06, 0.62]], w, h, C.white, 0.095)
    } })
    // Ticker board
    k.box(3.4, 0.5, 0.08, C.dark, -2.6, 2.9, -4.58)
    for (let i = 0; i < 6; i++) k.box(0.36, 0.14, 0.02, i % 2 ? 0x8fc0b4 : C.canary, -4.0 + i * 0.56, 3.08, -4.53)
    wallScreen(k, -2.6, 1.7, 1.7, 1.0, 'lines')
    // Meeting table
    k.cyl(0.95, 0.95, 0.07, C.white, -3.6, 0.72, 1.0, 28)
    k.cyl(0.1, 0.3, 0.72, C.steel, -3.6, 0, 1.0, 14)
    for (let i = 0; i < 4; i++) chair(k, -3.6 + Math.sin(i * 1.57 + 0.5) * 1.45, 1.0 + Math.cos(i * 1.57 + 0.5) * 1.45, i * 1.57 + 0.5, 0x4f6f78)
    k.box(0.5, 0.35, 0.03, 0xf4f2ea, -3.6, 0.79, 1.0, 0.3, -1.57)
    rug(k, 3.6, 3.4, -3.5, 1.0, 0x6d7d82, 0x5b6b70)
    plant(k, 4.6, 2.2, 1.25, C.white)
  },
}

const landing = {
  walls: [0xc9d0c6, 0xb9c1b7],
  floor: 0x8b9290,
  pattern: 'tiles',
  trim: C.green,
  pc: { x: 0.4, w: 1.6, h: 0.95 },
  build(k, room) {
    // Where the undersea cable comes up through the floor.
    desk(k, 0.4, -3.85, 3, 1.2, 0xe9e4d6, C.green)
    chair(k, 0.5, -2.4, Math.PI - 0.2, C.green)
    k.cyl(0.62, 0.62, 0.12, C.canary, -4.35, 0, 2.6, 24)
    k.cyl(0.5, 0.5, 0.14, C.dark, -4.35, 0, 2.6, 24)
    k.tube([[-4.35, 0, 2.6], [-4.35, 1.4, 2.6], [-4.6, 2.5, 1.9], [-4.75, 2.9, 0.6], [-4.7, 2.75, -0.7]], 0.17, 0x2f3b3e, 30, 10)
    for (const [x, y, z] of [[-4.35, 0.9, 2.6], [-4.55, 2.3, 2.1], [-4.76, 2.9, 0.9]]) k.ball(0.22, C.canary, x, y, z, 1, 10)
    rack(k, -4.65, -1.0, Math.PI / 2, 2.6)
    // Map of the cables
    k.box(2.6, 1.4, 0.06, 0x1c5a6e, 1.0, 2.1, -4.61)
    k.at(1.0, 2.12, -4.58, 0, () => {
      k.slabWall([[-0.48, 0.1], [-0.26, 0.04], [-0.2, 0.5], [-0.34, 0.95], [-0.48, 0.95]], 2.5, 1.35, 0x8fa39a, 0)
      k.slabWall([[-0.12, 0.62], [0.06, 0.56], [0.1, 0.95], [-0.2, 0.95]], 2.5, 1.35, 0xa4cb62, 0)
      k.slabWall([[0.1, 0.55], [0.2, 0.2], [0.3, 0.55], [0.46, 0.7], [0.46, 0.95], [0.12, 0.95]], 2.5, 1.35, 0x8fa39a, 0)
      k.bar([-0.1, 0.8, 0.03], [-0.4, 0.4, 0.03], 0.018, C.canary)
      k.bar([-0.1, 0.8, 0.03], [0.25, 0.2, 0.03], 0.018, C.canary)
      k.bar([0.25, 0.2, 0.03], [1.1, 0.35, 0.03], 0.018, C.canary)
    })
    room.window(k, { at: 3.8, y: 1.5, w: 1.5, h: 1.2, view: (kk, w, h) => {
      kk.box(w, h * 0.45, 0.012, 0x4d9db3, 0, 0, 0.07)
      kk.box(w, h * 0.14, 0.012, 0xe3cd9c, 0, 0, 0.085)
    } })
    // Cable samples and hard hats
    k.box(0.45, 0.06, 1.7, C.wood, -4.95, 1.7, 3.6)
    for (let i = 0; i < 3; i++) k.dome(0.18, [C.canary, C.white, 0xd9694a][i], -4.95, 1.76, 3.05 + i * 0.5, 0.9, 14)
    k.cyl(0.55, 0.55, 0.08, C.wood, 4.4, 0, -1.2, 22)
    k.cyl(0.36, 0.36, 0.5, 0x2f3b3e, 4.4, 0.08, -1.2, 22)
    k.cyl(0.55, 0.55, 0.08, C.wood, 4.4, 0.58, -1.2, 22)
    plant(k, 4.6, 2.3, 1)
  },
}

const office = {
  walls: [0xe3cfa8, 0xd3bd94],
  floor: 0xa89a84,
  pattern: 'tiles',
  pc: { x: 0.2, w: 1.35, h: 0.82 },
  build(k, room) {
    // Dispatch: a route map, a wall of keys and boxes to go.
    desk(k, 0.2, -3.85, 2.9, 1.2, 0x8a6a48)
    chair(k, 0.3, -2.45, Math.PI + 0.25, 0x4a5659)
    k.box(2.0, 1.4, 0.05, 0xe9e4d0, -1.1, 2.0, -4.61)
    k.at(-1.1, 2.05, -4.58, 0, () => {
      k.slabWall([[-0.4, 0.1], [-0.05, 0.02], [0.1, 0.4], [0.4, 0.85], [0.2, 0.95], [-0.1, 0.6], [-0.42, 0.35]], 1.9, 1.3, 0x9db274, 0)
      for (const [a, b] of [[-0.2, 0.25], [0.1, 0.65], [0.45, 1.1]]) k.ball(0.05, C.red, a, b, 0.03, 1, 7)
    })
    room.window(k, { at: 3.2, w: 1.9, view: skyline([0xd9a981, 0xc98f6c, 0xe3c290], [[0.2, 0.3, 0.3], [0.5, 0.26, 0.46], [0.82, 0.3, 0.34]]) })
    k.box(0.06, 0.8, 1.6, C.wood, -5.18, 1.7, -2.2)
    for (let i = 0; i < 12; i++) k.box(0.03, 0.18, 0.07, i % 3 ? C.brass : C.steel, -5.13, 1.8 + Math.floor(i / 6) * 0.34, -2.85 + (i % 6) * 0.26)
    const crate = (x, y, z, s, r) => {
      k.box(s, s * 0.78, s, 0xc9a070, x, y, z, r)
      k.box(s * 0.2, s * 0.79, s * 1.01, 0xe3cc9c, x, y, z, r)
    }
    for (const [x, y, z, s, r] of [[-4.4, 0, 0.2, 1.1, 0.1], [-4.4, 0.86, 0.2, 0.9, -0.12], [-4.3, 0, 1.6, 1.2, -0.06], [-3.1, 0, 0.8, 0.85, 0.3], [-4.5, 0, 2.9, 0.9, 0.2]]) crate(x, y, z, s, r)
    k.box(0.7, 1.35, 0.65, 0x71858a, -3.2, 0, -4.2)
    for (let i = 0; i < 3; i++) k.box(0.5, 0.05, 0.03, C.steel, -3.2, 0.28 + i * 0.42, -3.86)
    lamp(k, 4.6, -1.6, 0xf0dcae, 1.7)
    plant(k, 4.6, 2.3, 0.95)
  },
}

const seraiki = {
  walls: [0xefdcb8, 0xe3cb9f],
  floor: 0xb5694c,
  pattern: 'tiles',
  trim: 0x2f7fb0,
  pc: { x: 0.4, w: 1.45, h: 0.88 },
  vault: [-3.7, -4.0],
  build(k, room) {
    const blue = 0x2f7fb0
    // A band of blue Multani tiles
    for (let i = 0; i < 17; i++) {
      k.box(0.58, 0.58, 0.03, i % 2 ? blue : 0xf4f1e6, -4.95 + i * 0.62, 0.95, -4.62)
      k.box(0.28, 0.28, 0.02, i % 2 ? 0xf4f1e6 : blue, -4.95 + i * 0.62, 1.1, -4.6, 0, 0, Math.PI / 4)
    }
    for (let i = 0; i < 15; i++) {
      k.box(0.03, 0.58, 0.58, i % 2 ? 0xf4f1e6 : blue, -5.2, 0.95, -4.3 + i * 0.62)
      k.box(0.02, 0.24, 0.24, i % 2 ? blue : 0xf4f1e6, -5.18, 1.12, -4.3 + i * 0.62, 0, Math.PI / 4)
    }
    desk(k, 0.4, -3.85, 2.8, 1.2, 0x6b4630, 0x5a3420)
    chair(k, 0.5, -2.45, Math.PI + 0.2, blue)
    room.window(k, { at: 3.35, y: 1.65, w: 1.9, h: 1.5, frame: 0x6b4630, bars: 4, view: (kk, w, h) => {
      kk.slabWall([[-0.3, 0], [0.3, 0], [0.3, 0.42], [-0.3, 0.42]], w, h, 0xb0664a, 0.08)
      kk.add(new CircleGeometry(0.42, 22, 0, Math.PI), 0xf8f6ee, 0, h * 0.42, 0.095)
    } })
    // Carved swing hanging from the ceiling beam
    k.at(-3.9, 0, 2.6, Math.PI / 2, () => {
      k.box(2.2, 0.1, 0.8, 0x6b4630, 0, 0.55, 0)
      k.box(2.2, 0.6, 0.08, 0x6b4630, 0, 0.65, -0.36)
      for (let i = 0; i < 7; i++) k.box(0.12, 0.34, 0.1, C.woodLight, -0.9 + i * 0.3, 0.75, -0.36)
      for (const x of [-1.0, 1.0]) for (const z of [-0.34, 0.34]) k.cyl(0.02, 0.02, 3.0, C.brass, x, 0.6, z, 6)
      k.box(2.4, 0.14, 0.9, 0x5a3420, 0, 3.6, 0)
      // Ajrak throw
      k.box(1.1, 0.04, 0.84, 0x7d1f22, 0.3, 0.65, 0.02)
      k.box(1.1, 0.4, 0.03, 0x7d1f22, 0.3, 0.28, 0.42)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        k.box(0.17, 0.05, 0.17, 0x1f2f5a, -0.1 + i * 0.26, 0.65, -0.18 + j * 0.36, Math.PI / 4)
        k.box(0.08, 0.055, 0.08, 0xf4f1e6, -0.1 + i * 0.26, 0.65, -0.18 + j * 0.36, Math.PI / 4)
      }
    })
    // Blue pottery on a shelf, and a tray of sohan halwa
    k.box(2.6, 0.07, 0.4, 0x6b4630, 0.4, 2.75, -4.42)
    for (let i = 0; i < 5; i++) {
      k.lathe([[0.09, 0], [0.2, 0.12], [0.19, 0.24], [0.08, 0.36], [0.11, 0.44]], i % 2 ? 0xf4f1e6 : blue, -0.55 + i * 0.48, 2.82, -4.42, 16)
      k.cyl(0.205, 0.2, 0.035, i % 2 ? blue : 0xf4f1e6, -0.55 + i * 0.48, 2.95, -4.42, 16)
    }
    table(k, 3.9, 2.6, 1.3, 1.0, 0.5, 0x6b4630)
    k.cyl(0.42, 0.4, 0.04, C.brass, 3.9, 0.5, 2.6, 22)
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9
      const r = i ? 0.24 : 0
      k.cyl(0.1, 0.1, 0.06, 0xb06a24, 3.9 + Math.cos(a) * r, 0.54, 2.6 + Math.sin(a) * r, 12)
      k.ball(0.025, 0x9db274, 3.9 + Math.cos(a) * r, 0.61, 2.6 + Math.sin(a) * r, 1, 6)
    }
  },
}

const textile = {
  walls: [0xe6e0d0, 0xd6cfbc],
  floor: 0x9a8f7f,
  pattern: 'planks',
  trim: C.green,
  pc: { x: 0.4 },
  build(k, room) {
    // An order desk among rolls of cloth.
    desk(k, 0.4, -3.85, 2.9, 1.2, C.wood, C.green)
    chair(k, 0.5, -2.45, Math.PI - 0.2, C.green)
    const cloth = [0xd9694a, C.canary, 0x3f7f93, 0x9c4f7a, 0x5f9a6a, 0xe9ddc6, 0x2f4a63, 0xe08a9c]
    k.at(-4.75, 0, 1.6, Math.PI / 2, () => {
      for (const x of [-1.7, 1.7]) k.box(0.09, 3, 0.8, C.wood, x, 0, 0)
      for (let r = 0; r < 4; r++) {
        k.box(3.4, 0.06, 0.8, C.wood, 0, 0.12 + r * 0.74, 0)
        for (let i = 0; i < 7; i++) {
          k.add(new CylinderGeometry(0.2, 0.2, 0.86, 14).rotateX(Math.PI / 2), cloth[(r * 3 + i) % 8], -1.42 + i * 0.47, 0.39 + r * 0.74, 0.04)
          k.add(new CylinderGeometry(0.05, 0.05, 0.9, 8).rotateX(Math.PI / 2), 0xc9a070, -1.42 + i * 0.47, 0.39 + r * 0.74, 0.04)
        }
      }
    })
    room.window(k, { at: 3.4, w: 1.9, view: skyline([0xb5694c, 0xc98f6c, 0xe9ddc6], [[0.18, 0.3, 0.32], [0.45, 0.08, 0.8], [0.62, 0.26, 0.4], [0.88, 0.2, 0.3]]) })
    // Swatches pinned in rows
    for (let i = 0; i < 12; i++) k.box(0.3, 0.38, 0.03, cloth[(i * 5) % 8], -1.0 + (i % 6) * 0.42, 2.1 + Math.floor(i / 6) * 0.52, -4.6)
    for (let i = 0; i < 4; i++) k.at(4.55, 0.12 + (i > 2 ? 0.34 : 0), -1.6 + (i % 3) * 0.42 + (i > 2 ? 0.2 : 0), 0, () => k.rod(0.19, 1.3, cloth[i + 2], 0, 0.08, 0, 0, 14))
    plant(k, 4.6, 2.3, 1)
  },
}

const lodge = {
  walls: [0xa87d52, 0x976e47],
  floor: 0x8a6242,
  pattern: 'planks',
  trim: 0x5a3a24,
  pc: { x: 0.2, w: 1.3, h: 0.8 },
  build(k, room) {
    // Log walls, a stove, trekking gear and a view of the peaks.
    for (let i = 0; i < 9; i++) {
      k.rod(0.2, 10.4, i % 2 ? 0xa87d52 : 0x9c7249, 0, 0.22 + i * 0.41, -4.76, 0, 10)
      k.rod(0.2, 9.2, i % 2 ? 0x976e47 : 0xa47a4f, -5.36, 0.22 + i * 0.41, 0, Math.PI / 2, 10)
    }
    desk(k, 0.2, -3.75, 2.7, 1.2, 0x7a5233)
    chair(k, 0.3, -2.4, Math.PI + 0.2, 0xb8503f)
    room.window(k, { at: 3.2, y: 1.3, w: 2.2, h: 1.7, frame: 0x5a3a24, view: mountains })
    // Iron stove
    k.cyl(0.42, 0.46, 0.85, 0x2c3437, -4.3, 0.18, -3.3, 16)
    for (let i = 0; i < 3; i++) k.bar([-4.3 + Math.cos(i * 2.1) * 0.36, 0.2, -3.3 + Math.sin(i * 2.1) * 0.36], [-4.3 + Math.cos(i * 2.1) * 0.46, 0, -3.3 + Math.sin(i * 2.1) * 0.46], 0.04, C.dark)
    k.cyl(0.1, 0.1, 2.8, 0x2c3437, -4.3, 1.0, -3.4, 10)
    k.box(0.3, 0.26, 0.05, 0xe08a3c, -4.14, 0.42, -2.88, 0.35)
    for (let i = 0; i < 6; i++) k.rod(0.09, 0.7, i % 2 ? C.wood : C.woodLight, -3.0, 0.1 + Math.floor(i / 3) * 0.17, -4.0 + (i % 3) * 0.19)
    sofa(k, -4.3, 0.3, Math.PI / 2, 0x9c4a3a, 2.4)
    patternRug(k, 2.8, 2.0, -2.9, 0.4, 0xb8503f, 0x3b2a2a, 0xe3c58d, Math.PI / 2)
    // Backpack, poles and a rope
    k.box(0.62, 0.85, 0.4, 0xe08a2c, 4.6, 0.05, -1.4, -0.5)
    k.box(0.5, 0.3, 0.2, 0x4b3a2a, 4.42, 0.2, -1.12, -0.5)
    k.rod(0.14, 0.7, 0x2f7f93, 4.6, 1.02, -1.4, -0.5, 10)
    for (const x of [4.85, 4.98]) k.bar([x, 0, -0.7], [x - 0.1, 1.5, -1.0], 0.02, C.steel)
    k.add(new TorusGeometry(0.3, 0.06, 7, 24), 0x3f7f93, -1.6, 2.3, -4.3)
    plant(k, 4.6, 2.3, 0.9)
  },
}

const village = {
  walls: [0xc98f6c, 0xbb8160],
  floor: 0xc9a77c,
  pattern: 'tiles',
  trim: 0x3f7f93,
  pc: { x: 0.4, w: 1.15, h: 0.86 },
  build(k, room) {
    // The family room of the old house, with a very old desk PC.
    k.box(10.44, 1.1, 0.02, 0x3f7f93, 0, 0, -4.62)
    k.box(0.02, 1.1, 9.24, 0x3f7f93, -5.21, 0, 0)
    desk(k, 0.4, -3.85, 2.4, 1.15, 0x7a5233)
    k.box(1.2, 0.95, 0.6, 0xd6d0bc, 0.4, 1.18, -4.1)
    stool(k, 0.45, -2.5, 0x7a5233, 0.6)
    room.window(k, { at: 3.3, y: 1.4, w: 1.7, h: 1.4, frame: 0x3f7f93, view: (kk, w, h) => {
      kk.box(w, h * 0.34, 0.012, 0xe0bd58, 0, 0, 0.07)
      kk.box(w, h * 0.12, 0.012, 0x6f9a4a, 0, 0, 0.085)
      kk.add(new CircleGeometry(0.34, 9), C.leaf, -0.4, h * 0.6, 0.1)
      kk.box(0.09, h * 0.4, 0.013, C.woodDark, -0.4, h * 0.12, 0.095)
    } })
    // Charpais with bright bedding
    for (const [x, z, r, c] of [[-4.3, 2.9, 0, 0xb8362a], [4.35, 0.2, 0, 0x5f9a6a]]) k.at(x, 0, z, r, () => {
      k.box(1.3, 0.07, 2.4, 0xe2cfa4, 0, 0.42, 0)
      for (const a of [-0.62, 0.62]) for (const b of [-1.16, 1.16]) k.cyl(0.07, 0.05, 0.6, 0x5a3420, a, 0, b, 8)
      k.box(1.2, 0.1, 1.5, c, 0, 0.49, 0.3)
      for (let i = 0; i < 3; i++) k.box(1.22, 0.11, 0.1, C.canary, 0, 0.485, -0.2 + i * 0.5)
      k.box(0.85, 0.16, 0.4, C.white, 0, 0.5, -0.9)
    })
    // Tin trunks, matka and family photographs
    k.box(1.3, 0.6, 0.75, 0x5f7f86, -1.9, 0, -4.15)
    k.box(1.1, 0.45, 0.65, 0xb5653f, -1.9, 0.6, -4.15)
    k.box(0.16, 0.12, 0.03, C.brass, -1.9, 0.36, -3.76)
    k.lathe([[0.14, 0], [0.34, 0.2], [0.36, 0.38], [0.18, 0.6], [0.2, 0.68]], 0xb5653f, 4.6, 0, -1.9, 18)
    for (let i = 0; i < 3; i++) picture(k, -0.7 + i * 0.95, 2.35, 0.62, 0.78, [[0xe9ddc6, 0x7f6a55], [0xdfe0d8, 0x5f7f6a], [0xf0e0c0, 0x8a5a4a]][i], 'back', C.brass)
    k.box(0.03, 0.7, 0.5, C.white, -5.16, 1.7, -1.2)
    k.box(0.02, 0.3, 0.44, 0xd9694a, -5.14, 2.06, -1.2)
    // Ceiling fan
    k.cyl(0.03, 0.03, 0.8, C.white, 3.5, 3.5, 2.7, 6)
    fan(k, 3.5, 3.45, 2.7)
  },
}

export function fan(k, x, y, z, color = C.white) {
  k.cyl(0.17, 0.17, 0.13, color, x, y, z, 14)
  for (let i = 0; i < 3; i++) k.box(1.1, 0.025, 0.24, color, x + Math.cos(i * 2.094) * 0.7, y + 0.04, z + Math.sin(i * 2.094) * 0.7, -i * 2.094)
}

const grain = {
  walls: [0xe0c79c, 0xd2b888],
  floor: 0xbfa477,
  pattern: 'planks',
  trim: 0x3f7f6a,
  pc: { x: 0.3, w: 1.2, h: 0.78 },
  build(k, room) {
    // Ledgers on every shelf, wheat in every corner.
    desk(k, 0.3, -3.85, 2.8, 1.2, 0x7a5233)
    chair(k, 0.4, -2.5, Math.PI + 0.2, 0x3f7f6a)
    for (let i = 0; i < 4; i++) k.box(0.55, 0.09, 0.42, [0x9c2f2a, 0x2f5d46, 0x9c2f2a, 0x3f5470][i], -0.75, 0.95 + i * 0.09, -3.75, i * 0.08)
    bookshelf(k, -3.5, -4.35, 0, 2.6, 2.7, 0x7a5233, 4)
    room.window(k, { at: 3.3, w: 1.8, frame: 0x3f7f6a, view: (kk, w, h) => {
      kk.box(w, h * 0.4, 0.012, 0xe0bd58, 0, 0, 0.07)
      for (let i = 0; i < 9; i++) kk.box(0.03, h * 0.12, 0.012, 0xc99a3f, -w * 0.45 + i * 0.22, h * 0.36, 0.08)
    } })
    const sack = (x, y, z, r, i) => {
      k.add(new SphereGeometry(0.55, 12, 9), [0xd9bd87, 0xcfae77, 0xe3cc9c][i % 3], x, y, z, 0, r, 0, 1.2, 0.56, 0.78)
      k.box(0.5, 0.02, 0.3, 0x3f7f6a, x, y + 0.29, z, r)
    }
    ;[[-4.4, 0.3, -1.6], [-4.4, 0.3, -0.6], [-4.4, 0.3, 0.4], [-4.4, 0.86, -1.1], [-4.4, 0.86, -0.1], [-4.4, 1.42, -0.6], [-3.1, 0.3, -1.3], [-4.4, 0.3, 2.2], [-4.4, 0.3, 3.2], [-4.4, 0.86, 2.7]].forEach(([x, y, z], i) => sack(x, y, z, Math.PI / 2 + (i % 3) * 0.12, i))
    // Scales and an open sack of wheat
    k.box(0.7, 0.12, 0.5, C.dark, 4.4, 0, -1.4)
    k.cyl(0.05, 0.05, 1.2, C.steel, 4.4, 0.12, -1.55, 8)
    k.add(new CylinderGeometry(0.28, 0.28, 0.06, 22).rotateX(Math.PI / 2), C.white, 4.4, 1.4, -1.5)
    k.cyl(0.36, 0.3, 0.55, 0xd9bd87, 4.4, 0.0, 0.0, 16)
    k.cone(0.34, 0.2, 0xe3b34f, 4.4, 0.55, 0.0, 16)
    k.box(0.7, 0.9, 0.03, C.white, -1.0, 1.9, -4.6)
    k.box(0.6, 0.3, 0.02, 0x3f7f6a, -1.0, 2.42, -4.58)
    plant(k, 4.6, 2.3, 0.9)
  },
}

// Snowy peaks outside a window.
export function mountains(k, w, h, night) {
  const rock = night ? 0x46545c : 0x8a9096
  const snow = night ? 0xaebcc2 : 0xf4f5f2
  k.slabWall([[-0.5, 0], [0.5, 0], [0.5, 0.42], [0.3, 0.62], [0.14, 0.4], [-0.1, 0.86], [-0.3, 0.46], [-0.5, 0.6]], w, h, rock, 0.07)
  k.slabWall([[-0.1, 0.86], [-0.01, 0.68], [-0.07, 0.62], [-0.12, 0.68], [-0.19, 0.67]], w, h, snow, 0.085)
  k.slabWall([[0.3, 0.62], [0.36, 0.55], [0.29, 0.5], [0.245, 0.55]], w, h, snow, 0.085)
  k.box(w, h * 0.16, 0.012, night ? 0x3f5a3c : 0x7da05a, 0, 0, 0.095)
}

export default { home, hostel, trading, landing, office, seraiki, textile, lodge, village, grain }
