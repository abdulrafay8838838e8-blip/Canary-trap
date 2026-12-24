import { C } from './kit.js'

// What makes each city's board feel like that city.
export const THEMES = {
  default: { ground: 0xb5b98a, blocks: 26 },
  lahore: {
    ground: 0x9db274,
    lanes: [0.65, 6.0],
    crossRoads: [-8.25, 8.25],
    blocks: 40,
    walls: [0xe6cfa9, 0xd9a981, 0xf0e4cc, 0xc98f6c, 0xe9ddc6],
    trees: [['tree', 170, [0xffffff, 0xe6ffd0, 0xd6eac2, 0xf4ffd8]]],
    leaf: C.leaf,
    cars: 16,
  },
}
