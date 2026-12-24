import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One matte material shared by almost everything. Colour comes from the vertices.
export const matte = new THREE.MeshLambertMaterial({ vertexColors: true })
export const matteDouble = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
const shared = new Set([matte, matteDouble])

export const C = {
  table: 0x12343c, panel: 0x0c262d, paper: 0xf2f5f2, canary: 0xf8c81c, beak: 0xe8842a,
  green: 0x00663f, brown: 0x6a4528, red: 0xc62828, grey: 0x54605f, brass: 0xb08d4a,
  road: 0x5d6668, pavement: 0xb9b5a8, stone: 0xb9ab93, concrete: 0xc9c6bc, white: 0xf1eee6,
  cream: 0xe8dcc2, brick: 0xa5533a, brickDark: 0x853f2c, wood: 0x8a5a35, woodDark: 0x5a3a24, woodLight: 0xc49a66,
  leaf: 0x55803f, leafDark: 0x3d6636, leafLight: 0x7d9d4a, grass: 0x87a45c, sand: 0xd8bd88, water: 0x4d8ea3,
  glass: 0x3f5f6b, warm: 0xf0cd8e, dark: 0x252b2d, steel: 0x8b9698,
}

const tmpColor = new THREE.Color()
const tmpMatrix = new THREE.Matrix4()
const tmpEuler = new THREE.Euler()
const tmpQuat = new THREE.Quaternion()
const tmpPos = new THREE.Vector3()
const tmpScale = new THREE.Vector3()

function paint(geometry, color) {
  const n = geometry.attributes.position.count
  const data = new Float32Array(n * 3)
  tmpColor.set(color)
  for (let i = 0; i < n; i++) tmpColor.toArray(data, i * 3)
  geometry.setAttribute('color', new THREE.BufferAttribute(data, 3))
}

// Collects simple shapes and merges them into one mesh. Every y is the bottom of the shape.
export class Kit {
  constructor() {
    this.parts = []
    this.stack = [new THREE.Matrix4()]
  }

  // Runs fn with everything inside moved, turned and scaled.
  at(x, y, z, ry, fn, scale = 1) {
    const top = this.stack[this.stack.length - 1]
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
      new THREE.Vector3(scale, scale, scale))
    this.stack.push(top.clone().multiply(m))
    fn(this)
    this.stack.pop()
    return this
  }

  add(geometry, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    if (color !== null) paint(g, color)
    tmpMatrix.compose(tmpPos.set(x, y, z), tmpQuat.setFromEuler(tmpEuler.set(rx, ry, rz)), tmpScale.set(sx, sy, sz))
    g.applyMatrix4(tmpMatrix.premultiply(this.stack[this.stack.length - 1]))
    this.parts.push(g)
    return this
  }

  box(w, h, d, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, rx, ry, rz)
  }

  cyl(top, bottom, h, color, x = 0, y = 0, z = 0, sides = 12, ry = 0) {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, sides), color, x, y + h / 2, z, 0, ry)
  }

  // A cylinder lying along x, or along z when ry is a quarter turn.
  rod(r, length, color, x, y, z, ry = 0, sides = 8) {
    return this.add(new THREE.CylinderGeometry(r, r, length, sides).rotateZ(Math.PI / 2), color, x, y, z, 0, ry)
  }

  cone(r, h, color, x = 0, y = 0, z = 0, sides = 8, ry = 0) {
    return this.add(new THREE.ConeGeometry(r, h, sides), color, x, y + h / 2, z, 0, ry)
  }

  ball(r, color, x = 0, y = 0, z = 0, sy = 1, detail = 14) {
    return this.add(new THREE.SphereGeometry(r, detail, Math.ceil(detail * 0.7)), color, x, y, z, 0, 0, 0, 1, sy, 1)
  }

  rock(r, color, x = 0, y = 0, z = 0, sy = 1, ry = 0) {
    return this.add(new THREE.DodecahedronGeometry(r, 0), color, x, y, z, 0, ry, 0, 1, sy, 1)
  }

  dome(r, color, x = 0, y = 0, z = 0, sy = 1, sides = 20) {
    return this.add(new THREE.SphereGeometry(r, sides, 10, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z, 0, 0, 0, 1, sy, 1)
  }

  // An onion dome: narrow at the drum, full in the middle, pointed on top.
  onion(r, color, x = 0, y = 0, z = 0, sy = 1) {
    const pts = [[0.78, 0], [0.95, 0.16], [1, 0.38], [0.94, 0.62], [0.76, 0.88], [0.48, 1.1], [0.2, 1.26], [0.04, 1.44], [0, 1.6]]
      .map(([a, b]) => new THREE.Vector2(a * r, b * r * sy))
    return this.add(new THREE.LatheGeometry(pts, 20), color, x, y, z)
  }

  lathe(points, color, x = 0, y = 0, z = 0, sides = 20) {
    return this.add(new THREE.LatheGeometry(points.map(([a, b]) => new THREE.Vector2(a, b)), sides), color, x, y, z)
  }

  // A four-sided sloping roof.
  hip(w, h, d, color, x = 0, y = 0, z = 0) {
    return this.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), color, x, y + h / 2, z, 0, 0, 0, w, h, d)
  }

  // A pitched roof with its ridge along x.
  gable(w, h, d, color, x = 0, y = 0, z = 0, ry = 0) {
    const s = new THREE.Shape([[-d / 2, 0], [d / 2, 0], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)))
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2)
    return this.add(g, color, x, y, z, 0, ry)
  }

  // A pointed arch panel facing +z. Used for doors, windows and niches.
  arch(w, h, d, color, x = 0, y = 0, z = 0, ry = 0, pointed = 1) {
    const s = new THREE.Shape()
    const spring = h - w * (pointed ? 0.62 : 0.5)
    s.moveTo(-w / 2, 0)
    s.lineTo(w / 2, 0)
    s.lineTo(w / 2, spring)
    if (pointed) {
      s.quadraticCurveTo(w / 2, spring + w * 0.36, 0, h)
      s.quadraticCurveTo(-w / 2, spring + w * 0.36, -w / 2, spring)
    } else {
      s.absarc(0, spring, w / 2, 0, Math.PI)
    }
    s.closePath()
    return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }), color, x, y, z, 0, ry)
  }

  // A flat polygon on the ground, lifted by h. Points are [x, z].
  slab(points, h, color, y = 0, holes = []) {
    const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
    for (const hole of holes) s.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))))
    return this.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), color, 0, y, 0)
  }

  // A flat shape on a wall, sized as fractions of w and h. Used for views through windows.
  slabWall(points, w, h, color, z) {
    const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x * w, y * h)))
    return this.add(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), color, 0, 0, z)
  }

  tube(points, r, color, segments = 24, sides = 6, closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed)
    return this.add(new THREE.TubeGeometry(curve, segments, r, sides, closed), color)
  }

  // A thin straight bar between two points.
  bar(a, b, r, color, sides = 5) {
    const p = new THREE.Vector3(...a)
    const q = new THREE.Vector3(...b)
    const dir = q.clone().sub(p)
    const g = new THREE.CylinderGeometry(r, r, dir.length(), sides)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()))
    p.add(q).multiplyScalar(0.5)
    return this.add(g, color, p.x, p.y, p.z)
  }

  // Rows of windows on the front face of a wall at z.
  windows(cols, rows, w, h, gapX, gapY, color, x, y, z, frame = null) {
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const wx = x + (i - (cols - 1) / 2) * gapX
        const wy = y + j * gapY
        if (frame !== null) this.box(w + 0.07, h + 0.07, 0.03, frame, wx, wy - 0.035, z)
        this.box(w, h, 0.05, color, wx, wy, z)
      }
    }
    return this
  }

  // The same, on all four sides of a block centred on x, z.
  windowsAround(w, d, cols, rows, ww, wh, gapX, gapY, color, x, y, z) {
    for (let side = 0; side < 4; side++) {
      const depth = side % 2 ? w : d
      this.at(x, 0, z, (side * Math.PI) / 2, (k) => k.windows(cols, rows, ww, wh, gapX, gapY, color, 0, y, depth / 2))
    }
    return this
  }

  geometry() {
    const g = mergeGeometries(this.parts)
    this.parts.forEach((p) => p.dispose())
    this.parts = []
    return g
  }

  // Slightly darker near the ground, the way a real model gathers shade.
  mesh({ cast = true, receive = true, ground = null, material = matte } = {}) {
    if (!this.parts.length) return new THREE.Group()
    const g = this.geometry()
    if (ground !== null) {
      const { position, color } = g.attributes
      for (let i = 0; i < position.count; i++) {
        const k = 0.8 + 0.2 * THREE.MathUtils.smoothstep(position.getY(i), ground, ground + 0.9)
        color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k)
      }
    }
    const mesh = new THREE.Mesh(g, material)
    mesh.castShadow = cast
    mesh.receiveShadow = receive
    return mesh
  }
}

// Draws one small model many times. items: [x, y, z, scale, turn, tint]
export function scatter(kit, items, { cast = true } = {}) {
  const mesh = new THREE.InstancedMesh(kit.geometry(), matte, items.length)
  items.forEach(([x, y, z, s = 1, turn = 0, tint = 0xffffff], i) => {
    const size = Array.isArray(s) ? s : [s, s, s]
    tmpMatrix.compose(tmpPos.set(x, y, z), tmpQuat.setFromEuler(tmpEuler.set(0, turn, 0)), tmpScale.set(...size))
    mesh.setMatrixAt(i, tmpMatrix)
    mesh.setColorAt(i, tmpColor.set(tint))
  })
  mesh.castShadow = cast
  mesh.receiveShadow = true
  return mesh
}

export function dispose(root) {
  root.traverse((o) => {
    o.geometry?.dispose()
    if (o.isInstancedMesh) o.dispose()
    for (const m of [o.material].flat()) {
      if (!m || shared.has(m)) continue
      m.map?.dispose()
      m.dispose()
    }
    if (o.shadow) o.shadow.dispose?.()
  })
}

// Repeatable random numbers, so a city looks the same on every visit.
export function seeded(seed) {
  let s = typeof seed === 'string' ? [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) : seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp01 = (t) => Math.min(1, Math.max(0, t))
export const smooth = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b)
export const lerp = THREE.MathUtils.lerp
export const settle = (t) => {
  // Quick fall with one small bounce.
  const k = clamp01(t)
  return 1 - Math.exp(-6 * k) * Math.cos(k * 9) * (1 - k)
}

// Sun, sky and a table that only shows shadows.
export function daylight(scene, { sun = [14, 26, 12], size = 24, strength = 2.5, sky = 1.55, table = -0.02, warm = 0xfff0d6, skyColor = 0xdfeaf0, bounce = 0x6b6250 } = {}) {
  scene.background = new THREE.Color(C.table)
  const hemi = new THREE.HemisphereLight(skyColor, bounce, sky)
  const light = new THREE.DirectionalLight(warm, strength)
  light.position.set(...sun)
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.radius = 3
  Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 120 })
  light.shadow.bias = -0.0006
  light.shadow.normalBias = 0.03
  scene.add(hemi, light, light.target)
  if (table !== null) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.34 }))
    plane.position.y = table
    plane.receiveShadow = true
    scene.add(plane)
  }
  return { hemi, light }
}
