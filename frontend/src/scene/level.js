import * as THREE from 'three'
import { detachBirds } from './bird.js'
import { C, Kit, clamp01, dispose, matte } from './kit.js'

const cars = [[0.5, 0.36, 0.72], [0.36, 0.27, 0.42], [0.36, 0.27, 0.42], [0.36, 0.27, 0.42]]
const ahead = new THREE.Vector3()

// The intruder: a small red convoy that leaves a red line behind it.
class Convoy {
  constructor(scene, size) {
    this.group = new THREE.Group()
    this.size = size
    this.cars = cars.map(([w, h, d], i) => {
      const k = new Kit()
      k.box(w, h, d, i ? 0xd94b46 : C.red)
      if (!i) k.box(w * 0.7, h * 0.35, d * 0.4, 0x8f1c1c, 0, h, -0.05)
      const m = k.mesh()
      m.scale.setScalar(size)
      this.group.add(m)
      return m
    })
    scene.add(this.group)
  }

  follow(curve, { thickness = 0.07, segments = 220 } = {}) {
    this.trail?.geometry.dispose()
    this.trail?.removeFromParent()
    this.curve = curve
    this.length = curve.getLength()
    this.segments = segments
    this.trail = new THREE.Mesh(
      new THREE.TubeGeometry(curve, segments, thickness * this.size * 2.2, 5, false),
      new THREE.MeshLambertMaterial({ color: C.red }))
    this.trail.renderOrder = 1
    this.group.add(this.trail)
    this.move(0)
  }

  // t is 0 to 1 along the path.
  move(t) {
    if (!this.curve) return
    this.t = t
    const gap = (0.56 * this.size) / this.length
    this.cars.forEach((car, i) => {
      const u = t - (i ? 0.2 * this.size / this.length + gap * i : 0)
      car.visible = u >= 0 || i === 0
      const at = clamp01(u)
      this.curve.getPointAt(at, car.position)
      this.curve.getPointAt(clamp01(at + 0.004), ahead)
      if (ahead.distanceToSquared(car.position) > 1e-9) car.lookAt(ahead)
    })
    this.trail.geometry.setDrawRange(0, Math.floor(clamp01(t) * this.segments) * 30)
  }

  get position() {
    return this.cars[0].position
  }
}

// Shared behaviour of every level: its own scene, signs, birds and convoy.
export class Level {
  constructor() {
    this.scene = new THREE.Scene()
    this.birds = []
    this.picks = []
    this.home = { target: [0, 0, 0], yaw: 0, pitch: 0.9, w: 20, h: 14 }
    this.limits = { yaw: [-0.9, 0.9], pitch: [0.35, 1.35], zoom: [0.45, 1.25] }
  }

  add(...objects) {
    this.scene.add(...objects)
    return objects[0]
  }

  addBird(bird, x, y, z, turn = 0) {
    bird.root.position.set(x, y, z)
    bird.root.rotation.y = turn
    this.scene.add(bird.root)
    this.birds.push(bird)
    return bird
  }

  // Marks an object as clickable. The object lifts a little when pointed at.
  pick(object, target, lift = 0.25) {
    object.userData.pick = { target, lift, base: object.position.y }
    this.picks.push(object)
  }

  startConvoy(curve, size, options) {
    this.stopConvoy()
    this.convoy = new Convoy(this.scene, size)
    this.convoy.follow(curve, options)
  }

  stopConvoy() {
    if (!this.convoy) return
    dispose(this.convoy.group)
    this.convoy.group.removeFromParent()
    this.convoy = null
  }

  signs() { return [] }
  update() {}
  startStage() {}

  dispose() {
    detachBirds(this.birds)
    dispose(this.scene)
  }
}

// A smooth curve through [x, y, z] points with soft, rounded corners.
export function cableCurve(points, tension = 0.12) {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', tension)
}

export function cableMesh(curve, r, color, segments = 80) {
  const g = new THREE.TubeGeometry(curve, segments, r, 6, false)
  const k = new Kit()
  k.add(g, color)
  const m = k.mesh()
  m.material = matte
  return m
}
