import { C } from '../kit.js'
import { balcony, poplar } from '../parts.js'

function dormBaku(k) {
  // A sandstone student block with round corner balconies.
  k.box(4.3, 0.07, 3.7, 0xd6c8a8)
  const stone = 0xdcc191
  k.box(3.3, 3.5, 1.9, stone, 0, 0.07, -0.55)
  k.box(3.5, 0.12, 2.1, 0xc7a874, 0, 3.57, -0.55)
  k.box(3.3, 0.22, 1.9, stone, 0, 3.69, -0.55)
  k.box(3.42, 0.1, 2.02, 0xc7a874, 0, 0.82, -0.55)
  for (let f = 0; f < 4; f++) {
    const y = 0.07 + f * 0.86
    for (let i = 0; i < 5; i++) {
      if (f === 0 && i === 2) continue
      const lit = (f * 5 + i) % 4 === 1
      k.arch(0.34, 0.56, 0.05, C.white, -1.24 + i * 0.62, y + 0.17, 0.39, 0, 0)
      k.arch(0.25, 0.47, 0.07, lit ? C.warm : C.glass, -1.24 + i * 0.62, y + 0.19, 0.39, 0, 0)
    }
    if (f) for (const s of [-1, 1]) balcony(k, 0.62, 0.36, s * 1.24, y + 0.08, 0.6, 0xeadbb8, C.dark)
  }
  k.box(0.9, 0.09, 0.6, 0xc7a874, 0, 0.92, 0.65)
  k.arch(0.56, 0.78, 0.07, C.woodDark, 0, 0.07, 0.4, 0, 0)
  // Bicycles outside, flags on the roof
  for (let i = 0; i < 4; i++) {
    const x = 0.95 + i * 0.24
    for (const z of [0.95, 1.27]) k.cyl(0.11, 0.11, 0.02, C.dark, x, 0.12, z, 12)
    k.bar([x, 0.13, 0.95], [x, 0.36, 1.12], 0.015, [0xb8503f, 0x3f7f93, C.canary, 0x4f5b5e][i])
    k.bar([x, 0.13, 1.27], [x, 0.36, 1.12], 0.015, [0xb8503f, 0x3f7f93, C.canary, 0x4f5b5e][i])
  }
  k.bar([1.3, 3.9, 0.2], [1.3, 5, 0.2], 0.025, C.steel)
  for (const [i, c] of [0x3f9bb5, 0xc64b4b, 0x4f9b62].entries()) k.box(0.62, 0.13, 0.02, c, 1.62, 4.84 - i * 0.13, 0.2)
  poplar(k, -1.85, 1.2, 0.95, 0x4d6b3c)
  poplar(k, 1.9, -1.4, 1.0, 0x4d6b3c)
  return [-0.9, 3.91, -0.3]
}

export default { dormBaku }
