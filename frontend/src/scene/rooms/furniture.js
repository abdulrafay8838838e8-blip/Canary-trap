import { ConeGeometry, ExtrudeGeometry, Shape, Vector2 } from 'three'
import { C } from '../kit.js'

// Furniture shared by many rooms. Everything stands on y = 0 and faces +z.
export function rug(k, w, d, x, z, color, border = null, ry = 0) {
  k.box(w, 0.025, d, border ?? color, x, 0, z, ry)
  if (border !== null) k.box(w - 0.24, 0.032, d - 0.24, color, x, 0, z, ry)
}
// A woven rug with a diamond pattern down the middle.
export function patternRug(k, w, d, x, z, base, border, accent, ry = 0) {
  k.at(x, 0, z, ry, () => {
    rug(k, w, d, 0, 0, base, border)
    const n = Math.round(w / 0.7)
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + (w * (i + 0.5)) / n
      k.box(0.3, 0.036, 0.3, accent, px, 0, 0, Math.PI / 4)
      k.box(0.14, 0.04, 0.14, border, px, 0, 0, Math.PI / 4)
    }
  })
}
export function sofa(k, x, z, ry, color, w = 2.2) {
  k.at(x, 0, z, ry, () => {
    k.box(w, 0.3, 0.9, color, 0, 0.12, 0)
    k.box(w, 0.62, 0.24, color, 0, 0.3, -0.36)
    for (const s of [-1, 1]) k.box(0.22, 0.5, 0.92, color, s * (w / 2 - 0.02), 0.12, 0)
    const n = w > 1.7 ? 2 : 1
    for (let i = 0; i < n; i++) k.box((w - 0.4) / n - 0.05, 0.13, 0.62, 0xffffff & (color + 0x111111), -((w - 0.4) / 2) + ((w - 0.4) / n) * (i + 0.5), 0.42, 0.08)
    for (const s of [-1, 1]) for (const d of [-0.34, 0.34]) k.box(0.07, 0.12, 0.07, C.woodDark, s * (w / 2 - 0.12), 0, d)
  })
}
export function chair(k, x, z, ry, color = 0x394a4f) {
  k.at(x, 0, z, ry, () => {
    k.cyl(0.05, 0.05, 0.4, C.steel, 0, 0.08, 0, 8)
    for (let i = 0; i < 5; i++) k.box(0.36, 0.05, 0.06, C.dark, Math.cos(i * 1.257) * 0.17, 0.03, Math.sin(i * 1.257) * 0.17, -i * 1.257)
    k.box(0.66, 0.12, 0.62, color, 0, 0.48, 0)
    k.box(0.6, 0.78, 0.1, color, 0, 0.66, 0.3, 0, 0.12)
  })
}
export function stool(k, x, z, color = C.wood, h = 0.62) {
  k.cyl(0.24, 0.24, 0.07, color, x, h, z, 16)
  for (let i = 0; i < 4; i++) k.bar([x + Math.cos(i * 1.57 + 0.78) * 0.22, 0, z + Math.sin(i * 1.57 + 0.78) * 0.22], [x + Math.cos(i * 1.57 + 0.78) * 0.14, h, z + Math.sin(i * 1.57 + 0.78) * 0.14], 0.03, C.woodDark)
}
export function desk(k, x, z, w = 2.8, d = 1.2, color = C.wood, leg = C.woodDark) {
  k.at(x, 0, z, 0, () => {
    k.box(w, 0.09, d, color, 0, 0.86, 0)
    for (const s of [-1, 1]) {
      k.box(0.08, 0.86, d - 0.16, leg, s * (w / 2 - 0.12), 0, 0)
    }
    k.box(w - 0.3, 0.4, 0.05, leg, 0, 0.42, -d / 2 + 0.1)
  })
}
export function table(k, x, z, w, d, h, color = C.wood) {
  k.box(w, 0.07, d, color, x, h - 0.07, z)
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.08, h - 0.07, 0.08, C.woodDark, x + a * (w / 2 - 0.1), 0, z + b * (d / 2 - 0.1))
}
const SPINES = [0x9c4a3a, 0x2f6b73, 0xc99a3f, 0x4d5f4a, 0xd9cdb4, 0x5b3f52, 0x3f5470]
export function bookshelf(k, x, z, ry, w = 1.8, h = 2.6, color = C.wood, shelves = 4) {
  k.at(x, 0, z, ry, () => {
    k.box(w, h, 0.06, color, 0, 0, -0.17)
    for (const s of [-1, 1]) k.box(0.07, h, 0.38, color, s * (w / 2 - 0.035), 0, 0)
    for (let i = 0; i <= shelves; i++) k.box(w, 0.06, 0.38, color, 0, (h - 0.06) * (i / shelves), 0)
    for (let i = 0; i < shelves; i++) {
      const base = (h - 0.06) * (i / shelves) + 0.06
      const room = (h - 0.06) / shelves - 0.12
      let at = -w / 2 + 0.12
      for (let j = 0; at < w / 2 - 0.2; j++) {
        const t = 0.07 + ((i * 7 + j * 5) % 4) * 0.022
        if ((i * 3 + j) % 9 === 7) at += 0.2
        k.box(t, room * (0.72 + ((i + j * 3) % 4) * 0.08), 0.24, SPINES[(i * 2 + j * 3) % SPINES.length], at + t / 2, base, 0.02)
        at += t + 0.012
      }
    }
  })
}
export function plant(k, x, z, s = 1, pot = 0xb5653f) {
  k.at(x, 0, z, x, () => {
    k.cyl(0.24, 0.17, 0.36, pot, 0, 0, 0, 14)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const l = 0.55 + (i % 3) * 0.17
      k.tube([[0, 0.34, 0], [Math.cos(a) * 0.17, 0.34 + l * 0.7, Math.sin(a) * 0.17], [Math.cos(a) * 0.45, 0.34 + l, Math.sin(a) * 0.45]], 0.045, i % 2 ? C.leaf : C.leafDark, 6, 4)
    }
  }, s)
}
export function lamp(k, x, z, shade = 0xf0dcae, h = 1.9) {
  k.cyl(0.2, 0.22, 0.05, C.dark, x, 0, z, 16)
  k.cyl(0.025, 0.025, h, C.dark, x, 0, z, 8)
  k.cyl(0.18, 0.32, 0.38, shade, x, h - 0.1, z, 18)
}
export function deskLamp(k, x, y, z, color = C.canary) {
  k.cyl(0.11, 0.12, 0.03, color, x, y, z, 14)
  k.bar([x, y, z], [x - 0.12, y + 0.42, z], 0.018, C.dark)
  k.bar([x - 0.12, y + 0.42, z], [x + 0.14, y + 0.58, z + 0.06], 0.018, C.dark)
  k.add(coneShade(), color, x + 0.17, y + 0.53, z + 0.07, 0, 0, -0.4)
}
const coneShade = () => new ConeGeometry(0.13, 0.17, 12, 1, false)

export function rack(k, x, z, ry, h = 2.7, lights = C.canary) {
  k.at(x, 0, z, ry, () => {
    k.box(1.1, h, 0.95, 0x2c3437, 0, 0, 0)
    k.box(0.96, h - 0.2, 0.04, 0x1b2123, 0, 0.1, 0.47)
    const n = Math.floor((h - 0.3) / 0.24)
    for (let i = 0; i < n; i++) {
      const y = 0.17 + i * 0.24
      k.box(0.9, 0.17, 0.05, i % 4 === 2 ? 0x59676b : 0x414d51, 0, y, 0.5)
      for (let j = 0; j < 3; j++) k.box(0.04, 0.04, 0.02, (i + j) % 3 ? 0x8fb39b : lights, -0.36 + j * 0.08, y + 0.065, 0.53)
      k.box(0.3, 0.05, 0.02, 0x20282a, 0.2, y + 0.06, 0.53)
    }
  })
}
// Screens hung on a wall. Each one is drawn with simple flat bars.
export function wallScreen(k, x, y, w, h, kind, z = -4.58) {
  k.box(w, h, 0.08, 0x1d2325, x, y, z)
  k.box(w - 0.1, h - 0.1, 0.02, 0x17404a, x, y + 0.05, z + 0.045)
  const bars = [0.5, 0.8, 0.35, 0.65, 0.9, 0.45, 0.7]
  if (kind === 'bars') bars.forEach((b, i) => k.box(w * 0.08, h * 0.6 * b, 0.02, i === 4 ? C.canary : 0x6fa3a8, x - w * 0.36 + i * w * 0.12, y + h * 0.14, z + 0.06))
  else if (kind === 'lines') bars.slice(0, 5).forEach((b, i) => k.box(w * 0.75 * b, h * 0.06, 0.02, i === 1 ? C.canary : 0x9fb9b8, x - w * 0.4 + (w * 0.75 * b) / 2, y + h * (0.78 - i * 0.15), z + 0.06))
  else {
    k.box(w * 0.7, h * 0.62, 0.02, 0x2d6a72, x, y + h * 0.18, z + 0.055)
    ;[[-0.2, 0.35], [0.05, 0.6], [0.22, 0.3], [-0.05, 0.25]].forEach(([a, b], i) => k.box(0.08, 0.08, 0.02, i === 1 ? C.canary : 0xe8efe9, x + a * w, y + b * h, z + 0.07))
  }
}
export function picture(k, x, y, w, h, colors, wall = 'back', frame = C.woodDark) {
  const draw = () => {
    k.box(w, h, 0.05, frame, 0, 0, 0)
    k.box(w - 0.1, h - 0.1, 0.02, colors[0], 0, 0.05, 0.03)
    colors.slice(1).forEach((c, i) => k.box((w - 0.2) * (0.9 - i * 0.25), (h - 0.2) * (0.5 - i * 0.12), 0.015, c, (i % 2 ? 1 : -1) * w * 0.05, 0.1 + i * h * 0.12, 0.045 + i * 0.008))
  }
  if (wall === 'back') k.at(x, y, -4.62, 0, draw)
  else k.at(-5.22, y, x, Math.PI / 2, draw)
}
export function flag(k, x, y, w, wall = 'back') {
  // A small Pakistan flag.
  const draw = () => {
    const h = w * 0.66
    k.box(w * 0.25, h, 0.03, 0xf4f4f0, -w * 0.375, 0, 0)
    k.box(w * 0.75, h, 0.03, 0x01411c, w * 0.125, 0, 0)
    k.add(crescent(h * 0.3), 0xf4f4f0, w * 0.11, h * 0.5, 0.02, 0, 0, 0.7)
    k.add(starShape(h * 0.1), 0xf4f4f0, w * 0.2, h * 0.64, 0.02, 0, 0, 0.3)
  }
  if (wall === 'back') k.at(x, y, -4.62, 0, draw)
  else k.at(-5.22, y, x, Math.PI / 2, draw)
}
function crescent(r) {
  const s = new Shape()
  s.absarc(0, 0, r, 0.45, Math.PI * 2 - 0.45)
  s.absarc(r * 0.32, 0, r * 0.8, Math.PI * 2 - 0.55, 0.55, true)
  return new ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false })
}
function starShape(r) {
  const pts = Array.from({ length: 10 }, (_, i) => new Vector2(Math.sin(i * 0.628) * (i % 2 ? r * 0.42 : r), Math.cos(i * 0.628) * (i % 2 ? r * 0.42 : r)))
  return new ExtrudeGeometry(new Shape(pts), { depth: 0.01, bevelEnabled: false })
}
export function bed(k, x, z, ry, blanket, w = 1.7, l = 3) {
  k.at(x, 0, z, ry, () => {
    k.box(w, 0.3, l, C.wood, 0, 0.12, 0)
    k.box(w - 0.08, 0.2, l - 0.1, C.white, 0, 0.42, 0)
    k.box(w, 0.13, l * 0.66, blanket, 0, 0.54, l * 0.16)
    k.box(w * 0.66, 0.16, 0.42, 0xf7f4ec, 0, 0.6, -l / 2 + 0.36)
    k.box(w + 0.06, 0.95, 0.1, C.wood, 0, 0, -l / 2)
  })
}
export function door(k, z, color = C.wood, wall = 'left') {
  const draw = () => {
    k.box(1.22, 2.55, 0.06, C.white, 0, 0, 0)
    k.box(1.04, 2.44, 0.08, color, 0, 0, 0.01)
    k.ball(0.05, C.brass, 0.38, 1.12, 0.09, 1, 8)
  }
  if (wall === 'left') k.at(-5.22, 0, z, Math.PI / 2, draw)
  else k.at(z, 0, -4.62, 0, draw)
}
