import { C, Kit } from '../kit.js'
import { fan } from './cities.js'
import { bed, bookshelf, chair, desk, deskLamp, door, flag, picture, plant, rug } from './furniture.js'

const flameView = (k, w, h, night) => {
  const hill = night ? 0x2f4a43 : 0x8a9160
  const glass = night ? 0x54788a : 0x6d9db0
  k.slabWall([[-0.5, 0], [0.5, 0], [0.5, 0.2], [0.25, 0.3], [-0.1, 0.36], [-0.5, 0.26]], w, h, hill, 0.07)
  for (const [x, s, lean] of [[-0.2, 0.52, 0.03], [0.0, 0.62, -0.02], [0.19, 0.48, -0.03]]) {
    k.slabWall([[x - 0.06, 0.28], [x + 0.06, 0.28], [x + 0.08, 0.28 + s * 0.4], [x + lean, 0.3 + s], [x - 0.075, 0.28 + s * 0.45]], w, h, glass, 0.085)
    for (let i = 1; i < 6; i++) k.box(0.13 * w * (1 - i * 0.12), 0.02, 0.01, night ? 0xe9b96a : 0xd4e4e6, (x + lean * i * 0.16) * w, (0.28 + s * i * 0.14) * h, 0.105)
  }
  for (let i = 0; i < 7; i++) k.box(w * 0.11, h * (0.1 + (i % 3) * 0.05), 0.012, [0xcdb084, 0xbfa074, 0xdcc191][i % 3], (-0.43 + i * 0.143) * w, 0, 0.11)
}

const dormBaku = {
  walls: [0xe9dfc9, 0xdbcfb4],
  floor: 0xa67c52,
  pattern: 'planks',
  pc: { x: 0.1, w: 1.35, h: 0.8, laptop: true, y: 0.95, noTower: true },
  build(k, room) {
    desk(k, 0.1, -3.8, 2.8, 1.2, C.woodLight)
    chair(k, 0.2, -2.45, Math.PI + 0.25, 0x5b6f63)
    deskLamp(k, -0.95, 0.95, -3.9, 0xb8503f)
    room.window(k, { at: 2.75, y: 1.15, w: 2.5, h: 1.95, bars: 2, view: flameView })
    // Tea in a pear-shaped glass, with a saucer
    k.cyl(0.14, 0.12, 0.02, C.white, 1.2, 0.95, -3.55, 16)
    k.lathe([[0.05, 0], [0.065, 0.05], [0.045, 0.1], [0.065, 0.17], [0.055, 0.165], [0, 0.15]], 0xa8552b, 1.2, 0.97, -3.55, 14)
    k.box(0.42, 0.06, 0.3, 0x2f6b73, -0.75, 0.95, -3.45, 0.2)
    k.box(0.4, 0.06, 0.28, 0xc99a3f, -0.74, 1.01, -3.46, -0.1)
    bed(k, -4.2, -0.4, 0, 0x2f6b73, 1.75, 3.2)
    picture(k, 0.4, 2.0, 1.1, 0.8, [0xe7d9b8, 0x3f7f93, 0xc99a3f], 'left')
    flag(k, -0.7, 2.15, 1.05)
    k.box(0.86, 0.6, 0.03, 0xf4efe2, -2.2, 2.2, -4.6)
    k.box(0.6, 0.08, 0.02, 0x3f7f93, -2.2, 2.55, -4.57)
    k.box(0.5, 0.05, 0.02, 0x9aa6a2, -2.2, 2.4, -4.57)
    bookshelf(k, -3.7, -4.35, 0, 1.5, 2.2, C.woodLight, 3)
    door(k, 3.1, 0x8a6a48)
    // A thick winter jacket on the door
    k.at(-5.1, 1.0, 3.1, Math.PI / 2, () => {
      k.ball(0.05, C.brass, 0, 1.08, 0.1, 1, 8)
      k.box(0.74, 1.0, 0.3, 0x35505a, 0, 0.02, 0.18)
      for (let i = 0; i < 4; i++) k.box(0.78, 0.045, 0.34, 0x29414a, 0, 0.16 + i * 0.22, 0.18)
      for (const s of [-1, 1]) k.box(0.2, 0.9, 0.24, 0x35505a, s * 0.46, 0.05, 0.16, 0, 0, s * 0.1)
      k.box(0.46, 0.2, 0.36, 0xd8c7a4, 0, 0.98, 0.17)
    })
    rug(k, 2.6, 1.8, -2.1, -1.4, 0x8d3f36, 0xe0c28c)
    // Suitcase that never got unpacked
    k.box(0.9, 0.62, 0.36, 0xb8503f, 4.55, 0.06, 2.9, 0.3)
    k.box(0.92, 0.05, 0.38, 0x7c3428, 4.55, 0.32, 2.9, 0.3)
    k.box(0.3, 0.1, 0.06, C.dark, 4.55, 0.68, 2.9, 0.3)
  },
}

// The Petronas Towers from a high window.
const twinView = (k, w, h, night) => {
  const steel = night ? 0x6f8790 : 0xb4c2c6
  for (let i = 0; i < 8; i++) k.box(w * 0.13, h * (0.16 + ((i * 5) % 4) * 0.07), 0.012, night ? 0x35505a : [0xcfd9da, 0xb9c8cb][i % 2], (-0.45 + i * 0.13) * w, 0, 0.07)
  for (const s of [-1, 1]) {
    const x = s * 0.13
    k.slabWall([[x - 0.07, 0], [x + 0.07, 0], [x + 0.07, 0.5], [x + 0.05, 0.62], [x + 0.032, 0.74], [x + 0.012, 0.8], [x, 0.96], [x - 0.012, 0.8], [x - 0.032, 0.74], [x - 0.05, 0.62], [x - 0.07, 0.5]], w, h, steel, 0.085)
    for (let i = 0; i < 7; i++) k.box(0.135 * w, 0.02, 0.012, night ? 0xe9c98a : 0x64828c, x * w, h * (0.06 + i * 0.066), 0.1)
  }
  k.box(0.14 * w, 0.05, 0.012, night ? 0xe9c98a : 0xdfe5e5, 0, h * 0.36, 0.1)
  for (let i = 0; i < 6; i++) k.box(w * 0.19, h * (0.08 + (i % 3) * 0.03), 0.012, i % 2 ? 0x3f7a3c : 0x4f8a45, (-0.42 + i * 0.17) * w, 0, 0.115)
}

const dormKl = {
  walls: [0xdfe9de, 0xcfdccf],
  floor: 0xb9a27c,
  pattern: 'planks',
  cage: [-3.25, 0, 0.75],
  pc: { x: 0.0, w: 1.3, h: 0.8, laptop: true, noTower: true },
  vault: [-1.75, -4.05],
  build(k, room) {
    desk(k, 0.75, -3.8, 3.1, 1.2, C.woodLight, 0x4f8a6a)
    chair(k, 0.4, -2.4, Math.PI + 0.2, 0x4f8a6a)
    // A second screen
    k.at(1.45, 0.95, -3.85, -0.22, () => {
      k.box(0.5, 0.04, 0.3, C.dark)
      k.box(0.08, 0.32, 0.07, C.dark, 0, 0.02, -0.04)
      k.box(1.2, 0.76, 0.07, C.dark, 0, 0.26, 0)
      k.box(1.1, 0.66, 0.02, 0x17404a, 0, 0.31, 0.04)
      for (let i = 0; i < 5; i++) k.box(0.3 + ((i * 3) % 4) * 0.15, 0.04, 0.012, i === 2 ? C.canary : 0x9fd0c4, -0.44 + (0.3 + ((i * 3) % 4) * 0.15) / 2, 0.87 - i * 0.11, 0.055)
    })
    room.window(k, { at: 3.55, y: 1.05, w: 2.3, h: 2.3, bars: 2, view: twinView })
    // Bunk bed against the left wall
    k.at(-4.25, 0, -1.9, 0, () => {
      for (const x of [-0.8, 0.8]) for (const z of [-1.5, 1.5]) k.box(0.1, 2.7, 0.1, 0x4f8a6a, x, 0, z)
      for (const [y, c] of [[0.4, 0xd9694a], [1.75, 0x3f7f93]]) {
        k.box(1.7, 0.1, 3.1, 0x4f8a6a, 0, y, 0)
        k.box(1.56, 0.18, 2.94, C.white, 0, y + 0.1, 0)
        k.box(1.6, 0.1, 1.9, c, 0, y + 0.22, 0.45)
        k.box(1.05, 0.14, 0.42, 0xf7f4ec, 0, y + 0.27, -1.18)
      }
      k.box(0.05, 0.22, 2.1, 0x4f8a6a, 0.82, 2.1, -0.4)
      for (let i = 0; i < 5; i++) k.box(0.06, 0.05, 0.5, 0x4f8a6a, 0.86, 0.35 + i * 0.4, 1.15)
      for (const z of [0.9, 1.4]) k.box(0.06, 2.2, 0.05, 0x4f8a6a, 0.86, 0, z)
    })
    flag(k, 1.5, 2.5, 1.05)
    k.box(0.7, 0.9, 0.03, 0x4f8a6a, 0.45, 2.35, -4.6)
    k.box(0.4, 0.4, 0.02, C.canary, 0.45, 2.65, -4.58, 0, 0, 0.78)
    door(k, 3.2, 0x8fb5a0)
    rug(k, 2.4, 2, -3.1, 0.75, 0x8fb5a0, 0x4f8a6a)
    k.cyl(0.11, 0.09, 0.3, 0x9fd0c4, 2.15, 0.95, -3.5, 12)
    for (let i = 0; i < 3; i++) k.box(0.44, 0.08, 0.32, [0xd9694a, 0x3f7f93, 0xf0c04a][i], -0.65, 0.95 + i * 0.08, -4.05, i * 0.12)
    plant(k, 4.6, 2.3, 1.2, 0x4f8a6a)
    // Ceiling fan: the rod is fixed and the blades turn
    k.cyl(0.03, 0.03, 0.7, C.white, 3.4, 3.6, 2.7, 6)
    const blades = new Kit()
    fan(blades, 0, 0, 0)
    room.fan = room.add(blades.mesh())
    room.fan.position.set(3.4, 3.5, 2.7)
  },
  animate(room, time, still) {
    if (!still) room.fan.rotation.y = time * 2.4
  },
}

export default { dormBaku, dormKl }
