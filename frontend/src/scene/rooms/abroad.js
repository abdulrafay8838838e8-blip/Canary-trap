import { C } from '../kit.js'
import { bed, bookshelf, chair, desk, deskLamp, door, flag, picture, rug } from './furniture.js'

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

export default { dormBaku }
