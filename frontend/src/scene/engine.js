import * as THREE from 'three'
import { frameWithin, keyOf, viewAbove } from './frames.js'
import { clamp01, lerp, smooth } from './kit.js'
import { SignLayer } from './signs.js'

const LOADERS = {
  pakistan: () => import('./map.js'),
  city: () => import('./city.js'),
  room: () => import('./room.js'),
  world: () => import('./world.js'),
  coast: () => import('./coast.js'),
}
const FOV = 30
const UP = new THREE.Vector3(0, 1, 0)

const copyPose = (p) => ({ target: p.target.clone(), yaw: p.yaw, pitch: p.pitch, dist: p.dist })
const offsetOf = (p) => new THREE.Vector3(
  Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), Math.cos(p.yaw) * Math.cos(p.pitch)).multiplyScalar(p.dist)

function mixer() {
  const material = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 vUv;
      void main(){ gl_FragColor = mix(texture2D(a, vUv), texture2D(b, vUv), k);
      #include <colorspace_fragment>
      }`,
    depthTest: false,
  })
  const scene = new THREE.Scene()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  scene.add(quad)
  return { scene, camera: new THREE.Camera(), uniforms: material.uniforms }
}

// Draws the current level, moves the camera, and flies between levels.
export class Engine {
  constructor(canvas, signLayer, { onPick, onZoomPast, onHover }) {
    this.canvas = canvas
    this.onPick = onPick
    this.onZoomPast = onZoomPast
    this.onHover = onHover
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 500)
    this.cameraB = this.camera.clone()
    this.signs = new SignLayer(signLayer, onPick)
    this.insets = { left: 0, right: 0, top: 0, bottom: 0 }
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2(9, 9)
    this.time = 0
    this.maxRatio = 2
    this.zoom = 1
    this.turn = { yaw: 0, pitch: 0 }
    this.pan = new THREE.Vector3()
    this.level = null
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.listen()
  }

  // ---------- size ----------
  resize(width, height, insets) {
    this.width = width
    this.height = height
    this.insets = insets
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.maxRatio))
    this.renderer.setSize(width, height, false)
    const { left, right, top, bottom } = insets
    this.free = { w: Math.max(160, width - left - right), h: Math.max(160, height - top - bottom) }
    const shiftX = width / 2 - (left + this.free.w / 2)
    const shiftY = height / 2 - (top + this.free.h / 2)
    for (const cam of [this.camera, this.cameraB]) {
      cam.aspect = width / height
      cam.setViewOffset(width, height, shiftX, shiftY, width, height)
    }
    this.mix?.targets.forEach((t) => t.setSize(this.bufferW, this.bufferH))
    this.signs.remeasure()
  }

  // Draws fewer pixels when the device can't keep up.
  easeQuality() {
    if (this.maxRatio <= 1) return
    this.maxRatio = Math.max(1, Math.min(this.maxRatio, window.devicePixelRatio) * 0.75)
    this.resize(this.width, this.height, this.insets)
  }

  get bufferW() { return Math.floor(this.width * this.renderer.getPixelRatio()) }
  get bufferH() { return Math.floor(this.height * this.renderer.getPixelRatio()) }

  distanceFor({ w, h }) {
    const t = 2 * Math.tan((FOV * Math.PI) / 360)
    return Math.max(h / (t * (this.free.h / this.height)), w / (t * (this.width / this.height) * (this.free.w / this.width)))
  }

  // ---------- levels ----------
  // Resolves when the level is built. The flight then plays out over the next frames.
  async show(view, { duration = 1.5, state } = {}) {
    const key = keyOf(view)
    if (this.wanted === key) return
    this.wanted = key
    const module = await LOADERS[view.level]()
    if (this.wanted !== key) return
    if (this.flight) this.finishFlight()
    const level = new module.default(view, state, this.renderer)
    level.view = view
    level.key = key
    this.signs.setVisible(false)
    if (!this.level) {
      this.level = level
      this.resetRig()
      this.rig = this.homePose(level)
      this.signs.sync(level.signs(state))
      this.signs.setVisible(true)
      return
    }
    const inward = frameWithin(view, this.level.view)
    const outward = inward ? null : frameWithin(this.level.view, view)
    this.flight = {
      from: this.level, to: level, t: 0, duration, inward, outward,
      start: copyPose(this.rig), end: this.homePose(level),
    }
    this.level = level
    this.resetRig()
    this.rig = this.homePose(level)
    this.mix ??= { ...mixer(), targets: [0, 1].map(() => new THREE.WebGLRenderTarget(this.bufferW, this.bufferH, { samples: 4, type: THREE.HalfFloatType })) }
    if (state) this.signs.sync(level.signs(state))
    level.entered = this.time
  }

  resetRig() {
    this.zoom = 1
    this.turn = { yaw: 0, pitch: 0 }
    this.pan.set(0, 0, 0)
  }

  homePose(level) {
    const h = level.home
    return { target: new THREE.Vector3(...h.target), yaw: h.yaw, pitch: h.pitch, dist: this.distanceFor(h) }
  }

  finishFlight() {
    this.flight.from.dispose()
    this.flight = null
    this.signs.setVisible(true)
  }

  refreshSigns(state) {
    if (this.level) this.signs.sync(this.level.signs(state))
  }

  // ---------- frame ----------
  frame(dt, state) {
    if (!this.level || !this.width) return
    this.time += dt
    const ctx = { ...state, time: this.time, dt, reduced: this.reduced.matches, engine: this }
    this.flight?.from.update(ctx)
    this.level.update(ctx)
    this.steer(dt, ctx)
    if (this.flight) {
      this.fly(dt)
      return
    }
    this.aim(this.camera, this.rig)
    this.hover()
    this.renderer.setRenderTarget(null)
    this.renderer.render(this.level.scene, this.camera)
    this.signs.update(this.camera, this.width, this.height, this.insets, dt)
  }

  // Eases the camera towards where the visitor, or the attack, wants it.
  steer(dt, ctx) {
    const { level } = this
    const shot = level.shot?.(ctx)
    const base = { ...level.home, ...shot }
    const l = level.limits
    const want = {
      target: new THREE.Vector3(...base.target).add(this.pan),
      yaw: base.yaw + this.turn.yaw,
      pitch: Math.min(l.pitch[1], Math.max(l.pitch[0], base.pitch + this.turn.pitch)),
      dist: this.distanceFor(base) * this.zoom,
    }
    const rate = 1 - Math.exp(-dt * (this.reduced.matches ? 60 : shot?.rate ?? 6))
    const r = this.rig
    r.target.lerp(want.target, rate)
    r.yaw += (want.yaw - r.yaw) * rate
    r.pitch += (want.pitch - r.pitch) * rate
    r.dist += (want.dist - r.dist) * rate
  }

  aim(camera, pose) {
    camera.up.copy(UP)
    camera.position.copy(pose.target).add(offsetOf(pose))
    camera.lookAt(pose.target)
    camera.near = pose.dist * 0.04
    camera.far = pose.dist * 12
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  // Moves through both levels at once: the inner one sits in its real place inside the outer one.
  fly(dt) {
    const f = this.flight
    f.t = Math.min(1, f.t + dt / f.duration)
    const e = this.reduced.matches ? 1 : smooth(0, 1, f.t)
    const matrix = f.inward ?? f.outward
    const poseIn = f.inward ? f.end : f.start
    const poseOut = f.inward ? f.start : f.end
    let mix = smooth(0.35, 0.7, f.t)
    if (matrix && !this.reduced.matches) {
      const inverse = matrix.clone().invert()
      const scale = new THREE.Vector3().setFromMatrixScale(inverse).x
      const toInner = new THREE.Matrix3().setFromMatrix4(inverse)
      const far = {
        target: poseOut.target.clone().applyMatrix4(inverse),
        offset: offsetOf(poseOut).applyMatrix3(toInner),
        up: UP.clone().applyMatrix3(toInner).normalize(),
        dist: poseOut.dist * scale,
      }
      const near = { target: poseIn.target, offset: offsetOf(poseIn), dist: poseIn.dist }
      const k = f.inward ? 1 - e : e
      const dist = Math.exp(lerp(Math.log(near.dist), Math.log(far.dist), k))
      const dir = near.offset.clone().normalize().lerp(far.offset.clone().normalize(), k).normalize()
      const up = UP.clone().lerp(far.up, k).normalize()
      const place = (d) => {
        const reach = clamp01((d - near.dist) / (far.dist - near.dist))
        const target = near.target.clone().lerp(far.target, reach)
        return { target, position: target.clone().addScaledVector(dir, d) }
      }
      // Skipping a level is a huge change of scale. Then each side stops short, so neither is ever a speck or a blur.
      const leap = scale > 60
      const inner = place(leap ? Math.min(dist, near.dist * 3.2) : dist)
      const outer = place(leap ? Math.max(dist, far.dist * 0.16) : dist)

      const [camIn, camOut] = f.inward ? [this.cameraB, this.camera] : [this.camera, this.cameraB]
      camIn.up.copy(up)
      camIn.position.copy(inner.position)
      camIn.lookAt(inner.target)
      this.setRange(camIn, inner.position.distanceTo(inner.target))
      camOut.up.copy(up).transformDirection(matrix)
      camOut.position.copy(outer.position).applyMatrix4(matrix)
      camOut.lookAt(outer.target.applyMatrix4(matrix))
      this.setRange(camOut, outer.position.distanceTo(outer.target.clone().applyMatrix4(inverse)) / scale)
      const [a, b] = leap ? [0.3, 0.62] : [0.42, 0.8]
      mix = f.inward ? smooth(a, b, f.t) : smooth(1 - b, 1 - a, f.t)
    } else {
      this.aim(this.camera, f.start)
      this.aim(this.cameraB, this.rig)
    }
    const [a, b] = this.mix.targets
    this.renderer.setRenderTarget(a)
    if (mix < 1) this.renderer.render(f.from.scene, this.camera)
    this.renderer.setRenderTarget(b)
    if (mix > 0) this.renderer.render(f.to.scene, this.cameraB)
    this.renderer.setRenderTarget(null)
    Object.assign(this.mix.uniforms, { a: { value: a.texture }, b: { value: b.texture }, k: { value: mix } })
    this.renderer.render(this.mix.scene, this.mix.camera)
    if (f.t >= 1) this.finishFlight()
  }

  setRange(camera, dist) {
    camera.near = dist * 0.04
    camera.far = dist * 12
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  // ---------- pointer ----------
  listen() {
    const el = this.canvas
    const touches = new Map()
    let pressed = null
    let pinch = 0
    const at = (e) => {
      const r = el.getBoundingClientRect()
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    }
    const spread = () => {
      const [p, q] = [...touches.values()]
      return Math.hypot(p.x - q.x, p.y - q.y)
    }
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId)
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      pressed = touches.size === 1 ? { x: e.clientX, y: e.clientY, moved: false } : null
      if (touches.size === 2) pinch = spread()
      at(e)
    })
    el.addEventListener('pointermove', (e) => {
      at(e)
      const last = touches.get(e.pointerId)
      if (!last) return
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size === 2) {
        const now = spread()
        this.zoomBy(pinch / now)
        pinch = now
        return
      }
      if (pressed && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 5) pressed.moved = true
      if (pressed?.moved) this.turnBy(-dx * 0.005, dy * 0.004)
    })
    const release = (e, cancelled) => {
      touches.delete(e.pointerId)
      // Only a real click opens a place. Leaving the map never does.
      if (!cancelled && pressed && !pressed.moved) {
        at(e)
        const hit = this.hit()
        if (hit) this.onPick(hit.userData.pick.target)
      }
      pressed = null
      if (e.pointerType !== 'mouse') this.pointer.set(9, 9)
    }
    el.addEventListener('pointerup', (e) => release(e, false))
    el.addEventListener('pointercancel', (e) => release(e, true))
    el.addEventListener('pointerleave', () => { if (!touches.size) this.pointer.set(9, 9) })
    el.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022))
    }, { passive: false })
  }

  turnBy(yaw, pitch) {
    if (!this.level) return
    const { limits, home } = this.level
    const within = (v, [a, b]) => Math.min(b, Math.max(a, v))
    this.turn.yaw = within(this.turn.yaw + yaw, limits.yaw)
    this.turn.pitch = within(home.pitch + this.turn.pitch + pitch, limits.pitch) - home.pitch
  }

  zoomBy(factor) {
    if (!this.level || this.flight) return
    const [min, max] = this.level.limits.zoom
    const next = this.zoom * factor
    if (next > max * 1.12 && viewAbove(this.level.view)) {
      this.onZoomPast('out')
      return
    }
    // Zooming in moves towards the pointer. Zooming out drifts back to the middle.
    if (factor < 1 && next > min && Math.abs(this.pointer.x) <= 1) {
      this.raycaster.setFromCamera(this.pointer, this.camera)
      const { origin, direction } = this.raycaster.ray
      if (direction.y < -0.05) {
        const spot = origin.clone().addScaledVector(direction, -(origin.y - this.rig.target.y) / direction.y)
        const reach = this.level.home.w * 0.45
        this.pan.addScaledVector(spot.sub(this.rig.target).setY(0), 1 - factor).clampLength(0, reach)
      }
    } else if (factor > 1) {
      this.pan.multiplyScalar(Math.max(0, 1 - (factor - 1) * 2.4))
    }
    this.zoom = Math.min(max * 1.12, Math.max(min, next))
  }

  hit() {
    if (!this.level?.picks.length || Math.abs(this.pointer.x) > 1) return null
    this.raycaster.setFromCamera(this.pointer, this.camera)
    let found = this.raycaster.intersectObjects(this.level.picks, true)[0]?.object
    while (found && !found.userData.pick) found = found.parent
    return found ?? null
  }

  hover() {
    const hit = this.hit()
    if (hit !== this.hovered) {
      this.hovered = hit
      this.onHover(Boolean(hit))
    }
    for (const o of this.level.picks) {
      const p = o.userData.pick
      if (p.busy) continue
      const y = p.base + (o === hit && !this.reduced.matches ? p.lift : 0)
      o.position.y += (y - o.position.y) * 0.22
    }
  }

  dispose() {
    this.flight?.from.dispose()
    this.level?.dispose()
    this.mix?.targets.forEach((t) => t.dispose())
    this.renderer.dispose()
  }
}
