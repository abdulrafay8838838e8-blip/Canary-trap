import { C } from '../kit.js'
import { bookshelf, chair, desk, deskLamp, patternRug, picture, plant, sofa } from './furniture.js'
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
    plant(k, 4.5, -1.6, 1.1)
  },
}

export default { home }
