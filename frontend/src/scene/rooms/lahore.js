import { C } from '../kit.js'
import { chair, desk, deskLamp, plant, rack, rug, wallScreen } from './furniture.js'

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
    plant(k, 4.55, -1.6, 1.15, C.white)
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
    plant(k, 4.5, -1.5, 1.1)
    // Notice board
    k.box(0.05, 1.0, 1.7, 0xb9946a, -5.18, 1.6, 1.0)
    ;[[0.45, 0.2, C.white], [0.95, 0.1, C.canary], [1.4, 0.25, 0xcfe0dc], [0.7, 0.6, 0xf0d9c8], [1.25, 0.62, C.white]].forEach(([z, y, c]) => k.box(0.03, 0.28, 0.24, c, -5.14, 1.6 + y, z + 0.08))
  },
}

export default { abdulrafay, soc }
