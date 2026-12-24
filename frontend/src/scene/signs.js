import * as THREE from 'three'

// Road signs drawn as HTML over the scene, so they are sharp, readable and real buttons.
// Each frame they find a free spot near their place and draw a thin post back to it.

const CANARY = '<svg class="sign-bird" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 13c3 0 4-2 5-4 1.200-2.600 3.300-4.600 6.200-4.600 2.900 0 4.900 1.700 5.300 4.200L22 10l-3.400 1.200C18 14.800 15 17 11.300 17 7 17 4.500 15.500 2 13z" fill="currentColor"/><path d="M10.500 17v2.500M13.300 16.800v2.700" stroke="currentColor" stroke-width="1.200"/></svg>'
const WITH_BIRD = new Set(['protected', 'caught'])
const v = new THREE.Vector3()
const w = new THREE.Vector3()

const CANDIDATES = [[0, -1, 0]]
for (const reach of [14, 34, 60, 92, 130, 176]) {
  for (const [dx, dy] of [[0, -1], [0.75, -0.75], [-0.75, -0.75], [1, -0.1], [-1, -0.1], [0.8, 0.6], [-0.8, 0.6], [0, 1]]) {
    CANDIDATES.push([dx, dy, reach])
  }
}

export class SignLayer {
  constructor(layer, onPick) {
    this.layer = layer
    this.onPick = onPick
    this.items = new Map()
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this.svg.setAttribute('class', 'sign-posts')
    this.svg.setAttribute('aria-hidden', 'true')
    layer.append(this.svg)
    this.tick = 0
    document.fonts?.ready.then(() => this.remeasure())
  }

  remeasure() {
    for (const s of this.items.values()) s.w = 0
    this.dirty = true
  }

  // Adds, updates and removes signs to match the list.
  sync(list) {
    const seen = new Set()
    for (const data of list) {
      seen.add(data.id)
      let s = this.items.get(data.id)
      if (!s) {
        const el = document.createElement(data.target ? 'button' : 'div')
        if (data.target) {
          el.type = 'button'
          el.addEventListener('click', () => this.onPick(s.data.target))
        }
        const post = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        this.svg.append(post)
        this.layer.append(el)
        s = { el, post, w: 0, h: 0, x: null, y: null, choice: 0 }
        this.items.set(data.id, s)
      }
      const html = `${WITH_BIRD.has(data.kind) ? CANARY : ''}<span class="sign-text"><span class="sign-names"><span>${data.name}</span>${
        data.local ? `<span class="sign-local" lang="${data.lang}" dir="${data.lang === 'ur' ? 'rtl' : 'ltr'}">${data.local}</span>` : ''
      }</span>${data.sub ? `<span class="sign-sub">${data.sub}</span>` : ''}</span>`
      if (s.html !== html || s.kind !== data.kind) {
        s.el.className = `sign sign-${data.kind}`
        s.el.innerHTML = html
        s.html = html
        s.kind = data.kind
        s.w = 0
      }
      s.data = data
    }
    for (const [id, s] of this.items) {
      if (seen.has(id)) continue
      s.el.remove()
      s.post.remove()
      this.items.delete(id)
    }
    this.order = [...this.items.values()].sort((a, b) => (a.data.order ?? 5) - (b.data.order ?? 5))
    this.dirty = true
  }

  update(camera, width, height, insets, dt) {
    if (!this.order?.length) return
    this.tick++
    const area = { l: insets.left + 6, t: insets.top + 6, r: width - insets.right - 6, b: height - insets.bottom - 6 }
    const relayout = this.dirty || this.tick % 4 === 0
    for (const s of this.order) {
      if (!s.w) {
        s.w = s.el.offsetWidth
        s.h = s.el.offsetHeight
      }
      v.copy(s.data.pos).project(camera)
      s.px = (v.x * 0.5 + 0.5) * width
      s.py = (-v.y * 0.5 + 0.5) * height
      s.topY = s.data.top ? Math.min(s.py, (-w.copy(s.data.top).project(camera).y * 0.5 + 0.5) * height) : s.py
      s.off = v.z > 1 || s.px < area.l - 30 || s.px > area.r + 30 || s.py < area.t - 20 || s.py > area.b + 30
        // On the globe, places on the far side are hidden.
        || Boolean(s.data.normal && w.copy(camera.position).sub(s.data.pos).normalize().dot(s.data.normal) < 0.12)
    }
    if (relayout) {
      this.place(area)
      this.dirty = false
    }
    const k = 1 - Math.exp(-dt * 14)
    for (const s of this.order) {
      const show = !s.off && !s.crowded && s.dx !== undefined
      s.el.classList.toggle('sign-hidden', !show)
      s.post.style.opacity = show ? 1 : 0
      if (!show) {
        s.x = null
        continue
      }
      const tx = s.px + s.dx
      const ty = s.py + s.dy
      if (s.x === null) {
        s.x = tx
        s.y = ty
      } else {
        s.x += (tx - s.x) * k
        s.y += (ty - s.y) * k
      }
      s.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`
      // The post runs from the nearest edge of the sign to its place.
      const ex = Math.min(Math.max(s.px, s.x + 8), s.x + s.w - 8)
      const ey = Math.min(Math.max(s.py, s.y + 2), s.y + s.h - 2)
      s.post.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)}L${s.px.toFixed(1)} ${s.py.toFixed(1)}`)
    }
  }

  place(area) {
    const taken = []
    const points = this.order.filter((s) => !s.off)
    for (const s of points) {
      let best = null
      for (let i = 0; i < CANDIDATES.length; i++) {
        const [dx, dy, reach] = CANDIDATES[i]
        const x = s.px + dx * reach + (dx === 0 ? -s.w / 2 : dx > 0 ? 4 : -s.w - 4)
        const y = (dy < -0.5 ? s.topY : s.py) + dy * reach + (Math.abs(dy) < 0.2 ? -s.h / 2 : dy < 0 ? -s.h - 7 : 9)
        let cost = reach + (dy > 0 ? 26 : 0) + (i === s.choice ? -16 : 0)
        const out = Math.max(0, area.l - x) + Math.max(0, x + s.w - area.r) + Math.max(0, area.t - y) + Math.max(0, y + s.h - area.b)
        if (out > 0) cost += 400 + out * 4
        for (const r of taken) {
          const ox = Math.min(x + s.w, r.x + r.w) - Math.max(x, r.x) + 5
          const oy = Math.min(y + s.h, r.y + r.h) - Math.max(y, r.y) + 4
          if (ox > 0 && oy > 0) cost += 900 + ox * oy * 0.05
        }
        for (const o of points) {
          // Never sit on a marker, or on the bird standing beside it.
          if (o.px > x - 5 && o.px < x + s.w + 5 && o.py > y - 4 && o.topY < y + s.h + 5) cost += o === s ? 900 : 260
        }
        if (!best || cost < best.cost) best = { cost, i, x, y }
        if (cost <= 0) break
      }
      s.choice = best.i
      s.dx = best.x - s.px
      s.dy = best.y - s.py
      // Landmark and helper signs give way when space is tight, rather than drift far from their place.
      const far = (s.data.order ?? 5) >= 6 && (CANDIDATES[best.i][2] ?? 0) > 60
      s.crowded = best.cost >= 900 || far
      if (!s.crowded) taken.push({ x: best.x, y: best.y, w: s.w, h: s.h })
    }
  }

  setVisible(on) {
    this.layer.classList.toggle('signs-off', !on)
  }
}
