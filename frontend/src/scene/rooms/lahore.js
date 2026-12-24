import { CircleGeometry } from 'three'
import { C } from '../kit.js'
import { bookshelf, chair, desk, deskLamp, lamp, patternRug, picture, plant, rack, rug, sofa, stool, table, wallScreen } from './furniture.js'

// Skylines seen through windows. They are drawn flat, just in front of the sky.
export const skyline = (colors, shapes) => (k, w, h) => shapes.forEach(([x, sw, sh], i) => k.box(sw * w, sh * h, 0.012, colors[i % colors.length], (x - 0.5) * w, 0, 0.075 + i * 0.003))
const trees = (k, w, h) => {
  for (let i = 0; i < 6; i++) k.box(w * 0.2, h * (0.2 + (i % 3) * 0.07), 0.012, i % 2 ? 0x5a7f45 : 0x6d9150, (-0.42 + i * 0.165) * w, 0, 0.08 + i * 0.002)
}

const abdulrafay = {
  walls: [0xd5dbd6, 0xc4cdc9],
  floor: 0x8d9795,
  pattern: 'tiles',
  cage: [-3.3, 0, 0.75],
  vault: [-3.55, -4.0],
  pc: { x: 0.35, w: 1.9, h: 1.05, towerX: 1.85 },
  build(k, room) {
    // A serious home lab: racks on the left, a wall of monitors, the canary in the middle.
    for (const z of [-1.55, -0.3]) rack(k, -4.65, z, Math.PI / 2, 2.75)
    k.box(0.5, 0.12, 2.6, C.steel, -4.75, 2.95, -0.92)
    for (let i = 0; i < 4; i++) k.tube([[-4.7, 2.95, -1.8 + i * 0.5], [-4.55, 2.6, -1.75 + i * 0.5], [-4.5, 2.7, -1.6 + i * 0.5]], 0.025, [C.canary, 0x3f7f93, 0xd9694a, C.white][i], 8, 5)
    desk(k, 0.35, -3.85, 4.2, 1.25, 0xe9e4d8, 0x4a5659)
    for (const s of [-1, 1]) {
      k.at(0.35 + s * 1.5, 0.95, -3.7, -s * 0.38, () => {
        k.box(0.4, 0.04, 0.3, C.dark, 0, 0, 0)
        k.box(0.08, 0.34, 0.07, C.dark, 0, 0.02, -0.04)
        k.box(1.05, 0.72, 0.07, C.dark, 0, 0.3, 0)
        k.box(0.96, 0.63, 0.02, 0x17404a, 0, 0.345, 0.04)
        for (let i = 0; i < 5; i++) k.box(0.2 + ((i * 3) % 4) * 0.14, 0.035, 0.012, i === 2 ? C.canary : 0x9fb9b8, -0.38 + (0.2 + ((i * 3) % 4) * 0.14) / 2, 0.84 - i * 0.095, 0.055)
      })
    }
    wallScreen(k, -1.45, 2.42, 1.5, 0.95, 'bars')
    wallScreen(k, 0.2, 2.42, 1.5, 0.95, 'map')
    wallScreen(k, 1.85, 2.42, 1.5, 0.95, 'lines')
    chair(k, 0.5, -2.35, Math.PI + 0.25, 0x2f3b3e)
    room.window(k, { at: 3.85, y: 1.35, w: 1.5, h: 1.7, view: trees })
    rug(k, 2.5, 2.2, -3.3, 0.95, 0x9aa6a2, 0x5d6d70)
    // Workbench with tools and spare parts
    k.at(-4.55, 0, 3.0, Math.PI / 2, () => {
      k.box(2.5, 0.09, 1.0, C.woodLight, 0, 0.86, 0)
      for (const s of [-1, 1]) k.box(0.08, 0.86, 0.84, 0x4a5659, s * 1.1, 0, 0)
      k.box(2.2, 0.06, 0.8, 0x4a5659, 0, 0.25, 0)
      for (let i = 0; i < 4; i++) k.box(0.42, 0.24, 0.5, [0x3f7f93, 0xd9b04a, 0x3f7f93, 0xb5653f][i], -0.8 + i * 0.52, 0.31, 0)
      k.box(0.62, 0.08, 0.44, 0x2f5d46, -0.7, 0.95, 0.05)
      for (let i = 0; i < 4; i++) k.box(0.1, 0.05, 0.1, C.dark, -0.88 + i * 0.13, 1.03, 0.05)
      k.box(0.5, 0.15, 0.32, 0x59676b, 0.3, 0.95, -0.1)
      deskLamp(k, 0.95, 0.95, -0.15)
    })
    k.box(0.05, 1.1, 2.3, 0xb9a27a, -5.18, 1.75, 3.0)
    for (let i = 0; i < 7; i++) k.box(0.04, 0.3 + (i % 3) * 0.1, 0.09, i % 2 ? C.steel : 0xb5653f, -5.13, 2.05 + (i % 2) * 0.16, 2.1 + i * 0.3)
    plant(k, 4.6, 2.2, 1.15, C.white)
  },
}

const soc = {
  walls: [0xdfe2d8, 0xcfd6cd],
  floor: 0xa7a394,
  pattern: 'tiles',
  trim: C.green,
  pc: { x: 0.3, w: 1.75, h: 1.0 },
  build(k, room) {
    k.box(10.44, 0.5, 0.02, C.green, 0, 3.05, -4.61)
    k.box(0.02, 0.5, 9.24, C.green, -5.21, 3.05, 0)
    desk(k, 0.3, -3.85, 3.6, 1.25, 0xf0ede2, C.green)
    chair(k, 0.35, -2.4, Math.PI - 0.2, C.green)
    wallScreen(k, -1.1, 2.0, 1.2, 0.8, 'lines')
    wallScreen(k, 1.75, 2.0, 1.2, 0.8, 'map')
    room.window(k, { at: 3.75, y: 1.35, w: 1.6, h: 1.5, view: skyline([0xc9a981, 0xb98f6c, 0xd9c3a8], [[0.12, 0.2, 0.36], [0.33, 0.16, 0.54], [0.55, 0.22, 0.3], [0.76, 0.14, 0.46], [0.93, 0.16, 0.34]]) })
    rack(k, -4.65, -1.2, Math.PI / 2, 2.6)
    // A second desk where the night shift sits
    k.at(-4.4, 0, 2.9, Math.PI / 2, () => {
      desk(k, 0, 0, 2.3, 1.0, 0xf0ede2, C.green)
      k.box(0.8, 0.5, 0.05, C.dark, -0.3, 1.18, -0.15)
      k.box(0.1, 0.25, 0.06, C.dark, -0.3, 0.95, -0.18)
      k.cyl(0.07, 0.06, 0.14, C.white, 0.5, 0.95, 0.1, 12)
      k.box(0.36, 0.05, 0.26, 0xb5653f, 0.8, 0.95, 0)
      for (let i = 0; i < 3; i++) k.box(0.3, 0.04, 0.22, [C.white, 0xc7b896, 0x9fb0a0][i], 0.8, 1.0 + i * 0.04, 0, i * 0.2)
    })
    chair(k, -3.3, 2.9, -Math.PI / 2, 0x4a5659)
    plant(k, 4.6, 2.2, 1.1)
    // Notice board
    k.box(0.05, 1.0, 1.7, 0xb9946a, -5.18, 1.6, 1.0)
    ;[[0.45, 0.2, C.white], [0.95, 0.1, C.canary], [1.4, 0.25, 0xcfe0dc], [0.7, 0.6, 0xf0d9c8], [1.25, 0.62, C.white]].forEach(([z, y, c]) => k.box(0.03, 0.28, 0.24, c, -5.14, 1.6 + y, z + 0.08))
  },
}

const hq = {
  walls: [0x2f6b73, 0x3a7880],
  floor: 0xb08a5e,
  pattern: 'planks',
  pc: { x: 0.2, w: 1.5, h: 0.9, towerX: 2.2 },
  build(k, room) {
    // Three monitors, bean bags, snacks and a wall full of plans.
    desk(k, 0.2, -3.85, 4.4, 1.2, C.woodLight, C.dark)
    for (const s of [-1, 1]) k.at(0.2 + s * 1.62, 0.95, -3.7, -s * 0.35, () => {
      k.box(0.4, 0.04, 0.3, C.dark)
      k.box(1.3, 0.86, 0.07, C.dark, 0, 0.27, 0)
      k.box(1.2, 0.76, 0.02, 0xe6efec, 0, 0.32, 0.04)
      for (let i = 0; i < 4; i++) k.box(0.5 + (i % 2) * 0.2, 0.11, 0.012, i % 2 ? 0x8fc0b4 : 0xffffff, (i % 2 ? 0.2 : -0.22), 0.92 - i * 0.165, 0.055)
    })
    chair(k, 0.3, -2.4, Math.PI + 0.3, 0xd98f5c)
    chair(k, -1.6, -2.5, Math.PI - 0.4, 0xd98f5c)
    // Whiteboard
    k.box(2.6, 1.3, 0.06, C.white, -2.7, 1.9, -4.61)
    ;[[-3.5, 2.7, 0.5], [-2.7, 2.72, 0.4], [-1.95, 2.55, 0.5]].forEach(([x, y, w], i) => k.box(w, 0.28, 0.02, [0xf8e08a, 0x9fd0c4, 0xf2b8a0][i], x, y, -4.57))
    k.box(1.7, 0.03, 0.02, 0xc2492f, -2.9, 2.35, -4.57)
    k.box(1.2, 0.03, 0.02, 0x3d5359, -3.1, 2.2, -4.57)
    room.window(k, { at: 3.6, w: 1.8, view: trees })
    for (const [x, z, c] of [[-4.0, 0.3, 0xd9553e], [-3.2, 1.7, C.canary], [-4.4, 2.6, 0x8fc0b4]]) {
      k.ball(0.62, c, x, 0.36, z, 0.62, 12)
      k.ball(0.42, c, x - 0.16, 0.72, z - 0.1, 0.7, 12)
    }
    rug(k, 2.9, 3.4, -3.7, 1.4, 0xe9ddc6, 0x2a4b52)
    k.box(0.36, 0.06, 1.7, C.wood, -4.95, 1.9, 1.2)
    for (let i = 0; i < 5; i++) k.cyl(0.08, 0.06, 0.24, C.brass, -4.95, 1.96, 0.55 + i * 0.32, 10)
    // Pizza boxes
    for (let i = 0; i < 3; i++) k.box(0.62, 0.07, 0.62, i % 2 ? 0xd9b98a : 0xc99a6c, 4.45, 0.0 + i * 0.07, -1.4, i * 0.2)
    plant(k, 4.6, 2.2, 1)
  },
}

const studio = {
  walls: [0xf2efe6, 0xe9b44c],
  floor: 0xcfd3cc,
  trim: 0xcfd3cc,
  pc: { x: 0.1, w: 1.9, h: 1.1 },
  build(k, room) {
    desk(k, 0.1, -3.85, 3.4, 1.25, C.white, C.woodLight)
    chair(k, 0.2, -2.4, Math.PI - 0.25, 0xd9694a)
    deskLamp(k, -1.3, 0.95, -3.8, 0x3f7f93)
    room.window(k, { at: 3.4, y: 1.0, w: 2.6, h: 2.2, bars: 3, view: skyline([0xc9a981, 0xb98f6c, 0xd9c3a8], [[0.14, 0.22, 0.34], [0.38, 0.18, 0.5], [0.62, 0.2, 0.3], [0.86, 0.2, 0.42]]) })
    // Posters and swatches
    ;[[-3.9, 0xd9694a], [-2.95, 0x3f7f93], [-2.0, 0x2a3a3e]].forEach(([x, c], i) => {
      k.box(0.82, 1.15, 0.03, C.white, x, 1.6, -4.6)
      k.box(0.7, 1.02, 0.02, c, x, 1.665, -4.58)
      if (i === 0) k.box(0.36, 0.36, 0.02, C.canary, x, 2.05, -4.565, 0, 0, 0.78)
      if (i === 1) for (let j = 0; j < 4; j++) k.box(0.52, 0.09, 0.02, C.white, x, 1.8 + j * 0.2, -4.565)
      if (i === 2) k.box(0.4, 0.7, 0.02, 0xd98a9c, x, 1.82, -4.565)
    })
    // Tall plan table with rolls of paper
    k.at(-4.0, 0, 1.3, Math.PI / 2, () => {
      table(k, 0, 0, 3, 1.3, 1.0, C.white)
      k.box(1.3, 0.015, 0.85, 0xf6f1e2, -0.4, 1.0, 0)
      k.box(0.6, 0.02, 0.4, 0x3f7f93, -0.6, 1.01, 0.05)
      for (let i = 0; i < 6; i++) k.box(0.13, 0.03, 0.4, [0xd9694a, 0xf0c04a, 0x5f9a6a, 0x3f7f93, 0x7a5c8a, 0xd98a9c][i], 0.6 + i * 0.15, 1.0, 0.2, i * 0.05)
    })
    stool(k, -2.6, 0.5, 0xd9694a)
    for (let i = 0; i < 5; i++) k.at(-4.9, 0, 3.6 + (i % 2) * 0.16, 0, () => k.cyl(0.07, 0.07, 1.1 + i * 0.1, [C.white, 0xe9d9ba, 0xcfe0dc][i % 3], i * 0.15, 0, 0, 10))
    // Tripod light
    for (let i = 0; i < 3; i++) k.bar([4.5, 1.3, -1.2], [4.5 + Math.cos(i * 2.09) * 0.45, 0, -1.2 + Math.sin(i * 2.09) * 0.45], 0.025, C.dark)
    k.box(0.75, 0.55, 0.16, C.dark, 4.5, 1.5, -1.2, -0.7)
    k.box(0.65, 0.45, 0.02, 0xfaf3dd, 4.44, 1.55, -1.12, -0.7)
    plant(k, 4.6, 2.2, 1.2, C.white)
  },
}

const taha = {
  walls: [0x3a444a, 0x2f383d],
  floor: 0x9a9c99,
  trim: 0x596469,
  pc: { x: 0.2, w: 2.7, h: 1.05, towerX: 2.3 },
  build(k, room) {
    // Sleek and dark, with one very wide screen.
    desk(k, 0.2, -3.85, 4.4, 1.3, 0xe9e6de, 0x20282b)
    k.box(3.4, 0.02, 0.8, 0x20282b, 0.2, 0.95, -3.4)
    chair(k, 0.3, -2.3, Math.PI + 0.15, 0xd9d6cc)
    for (const s of [-1, 1]) k.box(0.26, 0.55, 0.3, 0x20282b, 0.2 + s * 1.85, 0.95, -3.95)
    room.window(k, { at: 3.9, y: 0.7, w: 1.9, h: 2.4, frame: 0x20282b, bars: 2, view: (kk, w, h) => {
      kk.box(w, h * 0.3, 0.012, 0x6d9150, 0, 0, 0.08)
      kk.box(w * 0.8, h * 0.13, 0.012, 0x3f9bb5, 0, h * 0.06, 0.095)
    } })
    // Media wall: a big screen and shelves of consoles
    k.box(0.08, 1.7, 3.0, 0x15191b, -5.18, 1.25, 1.1)
    k.box(0.04, 1.55, 2.84, 0x2d6a72, -5.12, 1.325, 1.1)
    k.box(0.03, 0.55, 2.84, 0x7da05a, -5.1, 1.325, 1.1)
    k.box(0.03, 0.3, 0.5, 0xd9553e, -5.08, 1.7, 0.8)
    k.box(0.6, 0.42, 3.4, 0xe9e6de, -4.9, 0, 1.1)
    for (let i = 0; i < 4; i++) k.box(0.4, 0.12, 0.44, i % 2 ? C.white : 0x20282b, -4.9, 0.42, 0.0 + i * 0.72)
    sofa(k, -3.35, 3.4, Math.PI, 0xb9bdb8, 2.5)
    rug(k, 2.4, 2.2, -3.4, 1.6, 0x596469)
    for (let i = 0; i < 6; i++) k.box(0.5, 0.5, 0.05, i % 2 ? 0x4a565c : 0x465158, -4.4 + (i % 3) * 0.55, 1.9 + Math.floor(i / 3) * 0.55, -4.6)
    k.box(0.9, 1.5, 0.1, 0x596469, -2.2, 1.5, -4.6)
    k.box(0.5, 0.5, 0.05, C.canary, -2.2, 2.0, -4.53, 0, 0, 0.78)
    plant(k, 4.6, 2.2, 1.2, C.white)
  },
}

const rayan = {
  walls: [0x7a4a2f, 0x6d4129],
  floor: 0x8a5a35,
  pattern: 'planks',
  trim: 0x4b2c1a,
  pc: { x: 0.2 },
  build(k, room) {
    // A wood-panelled study with a wall of books.
    for (let i = 0; i < 9; i++) k.box(1.0, 1.0, 0.04, 0x8a5638, -4.7 + i * 1.18, 0.3, -4.62)
    for (let i = 0; i < 8; i++) k.box(0.04, 1.0, 1.0, 0x7d4c31, -5.2, 0.3, -4.0 + i * 1.18)
    for (let i = 0; i < 3; i++) bookshelf(k, -4.95, -2.9 + i * 2.05, Math.PI / 2, 1.95, 3.4, 0x5a3420, 6)
    // Library ladder
    for (const z of [-0.3, 0.15]) k.bar([-4.0, 0, z], [-4.7, 3.2, z], 0.03, C.woodLight)
    for (let i = 1; i < 8; i++) k.bar([-4.0 - i * 0.087, i * 0.4, -0.3], [-4.0 - i * 0.087, i * 0.4, 0.15], 0.022, C.woodLight)
    desk(k, 0.2, -3.85, 3.4, 1.3, 0x5a3420, 0x4b2c1a)
    k.box(1.7, 0.02, 0.6, 0x2f5d46, 0.2, 0.95, -3.4)
    k.cyl(0.13, 0.15, 0.04, C.brass, -1.1, 0.95, -3.85, 14)
    k.cyl(0.02, 0.02, 0.34, C.brass, -1.1, 0.98, -3.85, 8)
    k.box(0.5, 0.14, 0.2, 0x2f6b4a, -1.1, 1.3, -3.82)
    chair(k, 0.3, -2.4, Math.PI + 0.2, 0x6d2f26)
    room.window(k, { at: 3.3, y: 1.1, w: 1.8, h: 2, frame: C.white, view: trees })
    picture(k, -2.5, 1.7, 1.3, 1.5, [0xd9c39a, 0x7f8f6a, 0x5f7f93], 'back', C.brass)
    k.at(-2.6, 0, 1.5, 0.7, () => sofa(k, 0, 0, 0, 0x7c3428, 1.3))
    patternRug(k, 4.4, 2.9, -1.9, 2.0, 0x8d2f2a, 0x3b1f1a, 0xd9b36a)
    // Globe on a stand
    k.cyl(0.2, 0.24, 0.06, 0x4b2c1a, 4.5, 0, 0.0, 14)
    k.cyl(0.04, 0.04, 0.75, C.brass, 4.5, 0, 0.0, 8)
    k.ball(0.36, 0x4d8ea3, 4.5, 1.05, 0.0, 1, 18)
    k.ball(0.3, 0xa9b27c, 4.42, 1.12, 0.1, 0.8, 10)
    lamp(k, -3.9, 3.2, 0xf0dcae)
  },
}

const ali = {
  walls: [0xd9c7a4, 0xc7b48f],
  floor: 0xa87d52,
  pattern: 'planks',
  pc: { x: 1.9, w: 1.4, h: 0.85, towerX: -1.45 },
  build(k, room) {
    // The top-floor den: projector screen, deep sofas, desk by the window.
    desk(k, 1.9, -3.85, 2.5, 1.15, C.wood)
    chair(k, 1.95, -2.45, Math.PI - 0.2, 0x3f6b73)
    room.window(k, { at: 3.7, y: 1.45, w: 2.2, h: 1.7, view: skyline([0xe0c79c, 0xc9a981, 0xb98f6c], [[0.15, 0.24, 0.24], [0.42, 0.2, 0.34], [0.7, 0.24, 0.22], [0.92, 0.16, 0.3]]) })
    k.box(4.0, 0.16, 0.2, C.dark, -2.5, 3.4, -4.55)
    k.box(3.7, 2.1, 0.04, 0xf4f3ec, -2.5, 1.3, -4.56)
    k.box(3.5, 1.9, 0.02, 0x35606b, -2.5, 1.4, -4.53)
    k.box(3.5, 0.6, 0.02, 0x7da05a, -2.5, 1.4, -4.515)
    k.cyl(0.32, 0.32, 0.02, C.canary, -1.5, 2.5, -4.52, 18)
    k.box(3.9, 0.05, 0.09, C.dark, -2.5, 1.24, -4.54)
    sofa(k, -3.0, 3.1, Math.PI, 0x3f6b73, 2.9)
    sofa(k, -4.5, -0.2, Math.PI / 2, 0x3f6b73, 2.2)
    rug(k, 3, 2.5, -2.8, -1.4, 0xb5653f, 0xe3c58d)
    table(k, -2.9, -1.3, 1.4, 0.8, 0.45, C.woodLight)
    k.cyl(0.2, 0.14, 0.14, 0xd9553e, -3.1, 0.45, -1.3, 14)
    k.ball(0.17, 0xf6e7bd, -3.1, 0.6, -1.3, 0.6, 10)
    for (let i = 0; i < 9; i++) k.ball(0.06, [0xf0c04a, 0xfaf3dd][i % 2], -4.2 + i * 0.5, 3.3 - Math.sin((i % 3) * 1.5) * 0.12, -4.4, 1, 7)
    plant(k, 4.6, 2.2, 1.15)
  },
}

const mateen = {
  walls: [0xcdbd9f, 0xbfae8e],
  floor: 0xc3b598,
  pattern: 'stone',
  trim: 0x8a5d3f,
  cage: [-3.4, 0, 0.6],
  pc: { x: 0.4, w: 1.6, h: 0.95 },
  build(k, room) {
    // Calm and open: a wide glass door to the courtyard and its tree.
    for (let i = 0; i < 40; i++) k.box(0.55 + (i % 3) * 0.12, 0.26, 0.03, [0xb7a88c, 0xc9b99a, 0xa99a7f][i % 3], -5 + ((i * 1.37) % 10.1), 0.2 + ((i * 0.61) % 3.3), -4.62)
    desk(k, 0.4, -3.85, 3.2, 1.2, 0x8a5d3f, 0x6b4630)
    chair(k, 0.5, -2.4, Math.PI - 0.15, 0xe3d6bb)
    room.window(k, { wall: 'left', at: 0.9, y: 0.35, w: 4.4, h: 2.7, frame: 0x6b4630, bars: 4, view: (kk, w, h, night) => {
      kk.box(w, h * 0.42, 0.012, night ? 0x7d7460 : 0xc9b592, 0, 0, 0.07)
      kk.box(w, h * 0.16, 0.012, night ? 0x5f5a4a : 0xd8c9a4, 0, 0, 0.08)
      kk.box(0.24, h * 0.55, 0.014, C.woodDark, 0.1, h * 0.12, 0.09)
      for (const [x, y, r] of [[0.1, 0.78, 0.62], [-0.45, 0.68, 0.48], [0.62, 0.7, 0.5], [0.15, 0.62, 0.45]]) kk.add(new CircleGeometry(r, 9), x > 0.3 ? C.leafLight : C.leaf, x, y * h, 0.1 + r * 0.01)
      kk.box(1.0, 0.16, 0.014, 0xa99a7f, 0.1, h * 0.1, 0.12)
    } })
    rug(k, 2.8, 2, -2.9, 0.5, 0xe3d6bb, 0xa99a7f)
    k.box(2.0, 0.07, 0.4, 0x8a5d3f, 2.0, 2.0, -4.4)
    for (let i = 0; i < 4; i++) k.lathe([[0.08, 0], [0.15, 0.1], [0.1, 0.24], [0.06, 0.3]], [0xb5653f, 0x3f7f93, 0xe3d6bb, 0x6f8f6a][i], 1.3 + i * 0.45, 2.07, -4.4, 12)
    picture(k, 3.9, 1.5, 1.0, 1.3, [0xe9dfc9, 0x7f9a6a, 0xb5653f], 'back', 0x6b4630)
    k.box(1.9, 0.38, 0.7, 0x8a5d3f, -4.4, 0, 3.7)
    k.box(1.8, 0.12, 0.6, 0xe3d6bb, -4.4, 0.38, 3.7)
    plant(k, 4.5, -1.3, 1.3, 0xa99a7f)
    plant(k, 4.6, 2.4, 0.9)
  },
}

const butt = {
  walls: [0xf0c27c, 0xe8a35c],
  floor: 0xc98f5c,
  pattern: 'tiles',
  trim: 0x3f7f6a,
  pc: { x: 1.7, w: 1.25, h: 0.8, towerX: 1.35 },
  build(k, room) {
    // A family lounge beside a huge kitchen. The computer got the corner.
    desk(k, 1.7, -3.9, 2.0, 1.05, C.wood)
    chair(k, 1.75, -2.65, Math.PI + 0.3, 0x3f7f6a)
    room.window(k, { at: 3.9, y: 1.45, w: 1.4, h: 1.4, frame: 0x3f7f6a, view: trees })
    // Kitchen along the back and left
    k.box(4.4, 0.92, 0.85, 0x3f7f6a, -3.0, 0, -4.2)
    k.box(4.5, 0.07, 0.95, 0xf4ecd6, -3.0, 0.92, -4.17)
    for (let i = 0; i < 6; i++) k.box(0.62, 0.7, 0.03, 0x4b8f78, -4.85 + i * 0.73, 0.1, -3.76)
    k.box(3.2, 0.85, 0.42, 0x3f7f6a, -3.6, 2.25, -4.4)
    k.box(1.1, 0.5, 0.5, C.steel, -1.4, 2.3, -4.36)
    k.box(1.1, 0.06, 0.75, C.dark, -1.4, 0.99, -4.17)
    for (const [x, z, r, h, c] of [[-1.7, -4.25, 0.3, 0.42, 0x9aa3a3], [-1.05, -4.1, 0.24, 0.3, 0xb8503f]]) {
      k.cyl(r, r * 0.92, h, c, x, 1.05, z, 18)
      k.cyl(r * 1.04, r * 1.04, 0.04, C.steel, x, 1.05 + h, z, 18)
      k.ball(0.05, C.dark, x, 1.13 + h, z, 1, 7)
    }
    k.box(0.95, 2.3, 0.85, 0xe9e6de, -4.75, 0, -3.1)
    k.box(0.03, 0.7, 0.06, C.steel, -4.25, 1.2, -2.8)
    for (let i = 0; i < 5; i++) k.box(0.02, 0.16, 0.2, [0xd9694a, C.canary, 0x3f7f93, C.white, 0x7da05a][i], -4.26, 0.7 + ((i * 7) % 5) * 0.25, -3.3 + (i % 3) * 0.16)
    // Big sofa set and a tea table
    sofa(k, -4.5, 0.6, Math.PI / 2, 0xb8503f, 2.8)
    sofa(k, -2.5, 3.5, Math.PI, 0xb8503f, 2.6)
    patternRug(k, 3, 2.3, -2.7, 1.4, 0x3f7f6a, 0x24503f, 0xf0c04a)
    table(k, -2.7, 1.4, 1.6, 0.85, 0.5, C.woodLight)
    k.lathe([[0.1, 0], [0.17, 0.08], [0.14, 0.2], [0.05, 0.25]], C.white, -2.9, 0.5, 1.4, 14)
    for (let i = 0; i < 5; i++) k.cyl(0.055, 0.045, 0.09, 0xf4ecd6, -3.2 + i * 0.26, 0.5, 1.68 - (i % 2) * 0.5, 10)
    k.cyl(0.2, 0.18, 0.03, 0xd9b04a, -2.25, 0.5, 1.4, 16)
    for (let i = 0; i < 4; i++) picture(k, 1.6 + (i % 2) * 1.0, 1.6 + Math.floor(i / 2) * 0.8, 0.7, 0.6, [[0xf4ecd6, 0xb8503f], [0xdfe8e2, 0x3f7f93], [0xf0e0b0, 0x7da05a], [0xf4ecd6, 0x7a5c8a]][i], 'left', C.brass)
    plant(k, 4.6, 2.2, 1.1)
  },
}

export default { abdulrafay, soc, hq, studio, taha, rayan, ali, mateen, butt }
