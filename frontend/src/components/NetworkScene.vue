<template>
  <div
    ref="containerRef"
    class="scene-root"
    :style="{ cursor: hoveredCursor ? 'pointer' : isDragging ? 'grabbing' : 'grab' }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointerleave="onPointerUp"
    @wheel.prevent="onWheel"
  >
    <!-- Dynamic Projected 3D Location Signs -->
    <div
      v-for="badge in projectedBadges"
      :key="badge.id"
      class="scene-label"
      :style="{ left: badge.x + 'px', top: badge.y + 'px' }"
      @click.stop="handleBadgeClick(badge)"
    >
      <div :class="badge.styleClass">
        {{ badge.title }}
        <small v-if="badge.subtitle">{{ badge.subtitle }}</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'
import {
  CITIES,
  NATIONAL_LINKS,
  PAKISTAN_BORDER,
  getCityById,
  getStationById,
} from '../data/pakistanNetwork.js'
import {
  navigateToCity,
  navigateToStation,
  store,
} from '../api/client.js'
import { playCanaryAlert, playHop, playWrecked } from '../utils/sound.js'

const containerRef = ref(null)
const projectedBadges = ref([])
const hoveredCursor = ref(false)

// Interactive Orbit, Zoom & Hover Raycasting
let isDragging = false
let dragMoved = false
let prevPointer = { x: 0, y: 0 }
const pointerNdc = new THREE.Vector2(-99, -99)
const raycaster = new THREE.Raycaster()
const cameraAdjust = { yaw: 0, heightOffset: 0, zoomScale: 1 }

function updatePointerNdc(e) {
  const el = containerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
}

function onPointerDown(e) {
  isDragging = true
  dragMoved = false
  prevPointer = { x: e.clientX, y: e.clientY }
  updatePointerNdc(e)
}

function onPointerMove(e) {
  updatePointerNdc(e)
  if (!isDragging) return
  const dx = e.clientX - prevPointer.x
  const dy = e.clientY - prevPointer.y
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true
  prevPointer = { x: e.clientX, y: e.clientY }
  cameraAdjust.yaw = Math.max(-0.85, Math.min(0.85, cameraAdjust.yaw - dx * 0.0045))
  cameraAdjust.heightOffset = Math.max(-4.5, Math.min(7.5, cameraAdjust.heightOffset + dy * 0.02))
}

function onPointerUp() {
  if (!dragMoved && hoveredInteractive) {
    if (hoveredInteractive.actionType === 'city') {
      navigateToCity(hoveredInteractive.targetId)
    } else if (hoveredInteractive.actionType === 'station') {
      navigateToStation(hoveredInteractive.targetId)
    }
  }
  isDragging = false
}

function onWheel(e) {
  const factor = e.deltaY > 0 ? 1.07 : 0.93
  cameraAdjust.zoomScale = Math.max(0.62, Math.min(1.55, cameraAdjust.zoomScale * factor))
}

function handleBadgeClick(badge) {
  if (dragMoved) return
  if (badge.actionType === 'city') {
    navigateToCity(badge.targetId)
  } else if (badge.actionType === 'station') {
    navigateToStation(badge.targetId)
  } else if (badge.actionType === 'ixp') {
    navigateToCity(store.selectedCityId)
  }
}

let renderer, scene, camera, animId
let dioramaGroup, packetTrainGroup, traceLine
let activeRenderKey = ''
let badgeAnchors = []
let popInItems = []
let popInElapsed = 0
let hoverTargets = []
let hoveredInteractive = null
let shakeTimer = 0
let screenTickTimer = 0
let lastRecordedHop = -1

let dynamicRefs = {
  rackLedMat: null,
  alertRingMesh: null,
  shutterSlats: [],
  pcMonitorGroup: null,
  pcTowerMesh: null,
  debrisGroup: null,
  smokeGroup: null,
  ixpCapMesh: null,
  ixpLedMat: null,
  heartbeatPackets: [],
  screenCanvasRefs: [],
  roomCableCurve: null,
  cityInCurve: null,
  cityOutCurve: null,
  nationalCurve: null,
}

const clock = new THREE.Clock()

const levelCameraPresets = {
  pakistan: {
    pos: new THREE.Vector3(0, 29.5, 25.0),
    target: new THREE.Vector3(0.5, 0, -0.5),
  },
  city: {
    pos: new THREE.Vector3(0, 17.5, 19.5),
    target: new THREE.Vector3(0, 0.5, -0.2),
  },
  room: {
    pos: new THREE.Vector3(0, 11.8, 12.6),
    target: new THREE.Vector3(0, 1.3, -0.3),
  },
}

const currentCamPos = levelCameraPresets.pakistan.pos.clone()
const currentCamTarget = levelCameraPresets.pakistan.target.clone()

function mat(color, roughness = 0.85, metalness = 0.08) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function addBox(parent, w, h, d, color, x, y, z, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color))
  mesh.position.set(x, y, z)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function addCyl(parent, rTop, rBot, h, segs, color, x, y, z, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat(color))
  mesh.position.set(x, y, z)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function registerPopIn(obj, orderIndex) {
  popInItems.push({
    obj,
    targetY: obj.position.y,
    delay: orderIndex * 0.022,
  })
  obj.position.y -= 1.25
  obj.scale.setScalar(0.01)
}

// =========================================================
// DYNAMIC 3D MONITOR SCREEN TEXTURE (CanvasTexture)
// =========================================================
function createScreenMaterial(station, isAlertRoom, isCompromised) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  const entry = {
    canvas,
    ctx,
    tex,
    station,
    isAlertRoom,
    isCompromised,
    tick: 0,
  }
  drawScreenFrame(entry)
  dynamicRefs.screenCanvasRefs.push(entry)

  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.55,
    metalness: 0.05,
  })
}

function drawScreenFrame(entry) {
  const { ctx, canvas, station, isAlertRoom, isCompromised, tick } = entry
  const w = canvas.width
  const h = canvas.height

  // Background
  if (isAlertRoom || isCompromised) {
    ctx.fillStyle = '#450a0a'
  } else if (station.isCanary) {
    ctx.fillStyle = '#052e16'
  } else {
    ctx.fillStyle = '#0f172a'
  }
  ctx.fillRect(0, 0, w, h)

  // Header Bar
  ctx.fillStyle = isAlertRoom || isCompromised ? '#991b1b' : station.isCanary ? '#14532d' : '#1e293b'
  ctx.fillRect(0, 0, w, 44)

  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 20px monospace'
  ctx.fillText(`${station.name.toUpperCase()} // ${station.ip}`, 18, 29)

  ctx.font = 'bold 18px monospace'
  if (isAlertRoom) {
    ctx.fillStyle = '#fecaca'
    ctx.fillText('STATUS: INTRUSION BLOCKED & LOGGED', 18, 86)
    ctx.fillStyle = '#fca5a5'
    ctx.font = '16px monospace'
    ctx.fillText('> CANARY DECOY TRIPPED ON PORT 8000/9001', 18, 126)
    ctx.fillText('> FERNET PAYLOAD SEALED IN POSTGRESQL', 18, 158)
    ctx.fillText('> SOC LOCKDOWN SHUTTERS ENGAGED', 18, 190)
    ctx.fillText(`> TELEMETRY PULSE #${100 + tick}`, 18, 232)
  } else if (isCompromised) {
    ctx.fillStyle = '#fecaca'
    ctx.fillText('STATUS: SYSTEM COMPROMISED / WRECKED', 18, 86)
    ctx.fillStyle = '#fca5a5'
    ctx.font = '16px monospace'
    ctx.fillText('> UNAUTHORIZED ROOT SHELL ESTABLISHED', 18, 126)
    ctx.fillText('> NO CANARY-TRAP SENSOR DETECTED', 18, 158)
    ctx.fillText('> LOCAL FILES EXFILTRATED SILENTLY', 18, 190)
    ctx.fillText('> 0 ALERTS SENT TO DEFENDERS', 18, 232)
  } else if (station.isCanary) {
    const scrollLines = [
      '> [SHIELD] CANARY-TRAP DAEMON ACTIVE',
      '> [DECOY]  TCP LISTENER :9001 ARMED',
      '> [CRYPTO] FERNET VAULT KEYS VERIFIED',
      '> [PROXY]  NGINX X-REAL-IP PASS-THROUGH',
      `> [AUDIT]  HEARTBEAT OK (CYCLE ${tick})`,
    ]
    ctx.fillStyle = '#86efac'
    ctx.fillText('STATUS: CANARY-TRAP ARMED', 18, 84)
    ctx.fillStyle = '#bbf7d0'
    ctx.font = '15px monospace'
    scrollLines.forEach((line, i) => {
      const idx = (i + tick) % scrollLines.length
      ctx.fillText(scrollLines[idx], 18, 124 + i * 32)
    })
  } else {
    ctx.fillStyle = '#93c5fd'
    ctx.fillText('STATUS: STANDARD WORKSTATION', 18, 84)
    ctx.fillStyle = '#cbd5e1'
    ctx.font = '15px monospace'
    ctx.fillText('> OS: DESKTOP WORKSTATION ONLINE', 18, 126)
    ctx.fillText('> DEFENSE: NO CANARY DECOYS INSTALLED', 18, 158)
    ctx.fillText(`> UPLINK: ${station.ip} -> CITY IXP`, 18, 190)
    ctx.fillText(`> IDLE TICK: ${tick}`, 18, 232)
  }

  entry.tex.needsUpdate = true
}

function clearDiorama() {
  if (!dioramaGroup) return
  dioramaGroup.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => {
          if (m.map) m.map.dispose()
          m.dispose()
        })
      } else {
        if (obj.material.map) obj.material.map.dispose()
        obj.material.dispose()
      }
    }
  })
  while (dioramaGroup.children.length > 0) {
    dioramaGroup.remove(dioramaGroup.children[0])
  }
  badgeAnchors = []
  popInItems = []
  hoverTargets = []
  hoveredInteractive = null
  hoveredCursor.value = false

  dynamicRefs = {
    rackLedMat: null,
    alertRingMesh: null,
    shutterSlats: [],
    pcMonitorGroup: null,
    pcTowerMesh: null,
    debrisGroup: null,
    smokeGroup: null,
    ixpCapMesh: null,
    ixpLedMat: null,
    heartbeatPackets: [],
    screenCanvasRefs: [],
    roomCableCurve: null,
    cityInCurve: null,
    cityOutCurve: null,
    nationalCurve: null,
  }
}

// =========================================================
// LEVEL 1: NATIONAL MAP OF PAKISTAN
// =========================================================
function buildPakistanLevel() {
  let popOrder = 0

  const shape = new THREE.Shape()
  PAKISTAN_BORDER.forEach(([x, z], idx) => {
    if (idx === 0) shape.moveTo(x, -z)
    else shape.lineTo(x, -z)
  })
  shape.closePath()

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.75,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.16,
    bevelThickness: 0.14,
  })
  extrudeGeo.rotateX(-Math.PI / 2)

  const mapMesh = new THREE.Mesh(extrudeGeo, mat(0x1e293b, 0.9, 0.06))
  mapMesh.receiveShadow = true
  mapMesh.castShadow = true
  dioramaGroup.add(mapMesh)
  registerPopIn(mapMesh, popOrder++)

  // Border Outline
  const borderPts = PAKISTAN_BORDER.map(([x, z]) => new THREE.Vector3(x, 0.92, z))
  borderPts.push(borderPts[0].clone())
  const borderLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(borderPts),
    new THREE.LineBasicMaterial({ color: 0x475569 })
  )
  dioramaGroup.add(borderLine)

  // Northern Karakoram Relief Peaks
  const peaks = [
    [9.2, -12.6, 1.3],
    [10.4, -12.1, 1.55],
    [11.3, -11.4, 1.2],
    [7.8, -11.6, 1.05],
  ]
  peaks.forEach(([px, pz, h]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, h, 5), mat(0x334155))
    cone.position.set(px, 0.88 + h / 2, pz)
    cone.castShadow = true
    dioramaGroup.add(cone)
    registerPopIn(cone, popOrder++)
  })

  // National Fiber Backbone Links + Idle Heartbeat Traffic
  NATIONAL_LINKS.forEach(([idA, idB], linkIdx) => {
    const cA = getCityById(idA)
    const cB = getCityById(idB)
    const p1 = new THREE.Vector3(cA.mapPos[0], 0.96, cA.mapPos[1])
    const p2 = new THREE.Vector3(cB.mapPos[0], 0.96, cB.mapPos[1])
    const mid = p1.clone().add(p2).multiplyScalar(0.5)
    mid.y += 0.18
    const curve = new THREE.CatmullRomCurve3([p1, mid, p2])
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.06, 6, false),
      mat(0x475569, 0.6, 0.2)
    )
    dioramaGroup.add(tube)

    if (linkIdx % 2 === 0) {
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.24),
        mat(0x3b82f6, 0.5, 0.1)
      )
      dioramaGroup.add(hb)
      dynamicRefs.heartbeatPackets.push({
        mesh: hb,
        curve,
        offset: linkIdx * 0.19,
        speed: 0.18 + (linkIdx % 3) * 0.04,
      })
    }
  })

  // City Nodes & Floating Location Badges
  CITIES.forEach((city) => {
    const [cx, cz] = city.mapPos
    const hasCanary = city.stations.some((s) => s.isCanary)
    const anyCompromised = city.stations.some((s) => store.compromisedStations[s.id])
    const isTargetBreached =
      (store.simState.outcome === 'canary_blocked' || Boolean(store.activeAlert)) &&
      getStationById(store.targetStationId).cityId === city.id

    const cityPinGroup = new THREE.Group()
    cityPinGroup.position.set(cx, 0, cz)

    addCyl(cityPinGroup, 0.48, 0.56, 0.24, 16, 0x0f172a, 0, 0.98, 0)
    const pinColor = isTargetBreached
      ? 0xdc2626
      : anyCompromised
        ? 0xb45309
        : hasCanary
          ? 0x16a34a
          : 0x2563eb
    const pinTower = addBox(cityPinGroup, 0.36, 0.52, 0.36, pinColor, 0, 1.32, 0)
    dioramaGroup.add(cityPinGroup)
    registerPopIn(cityPinGroup, popOrder++)

    hoverTargets.push({
      hitMesh: pinTower,
      liftGroup: cityPinGroup,
      baseY: 0,
      actionType: 'city',
      targetId: city.id,
    })

    let styleClass = hasCanary ? 'sign-green' : 'sign-slate'
    if (isTargetBreached) styleClass = 'sign-crimson'

    badgeAnchors.push({
      id: `city-${city.id}`,
      title: city.name,
      subtitle: `${city.stations.length} node${city.stations.length > 1 ? 's' : ''}${hasCanary ? ' • Canary' : ''}`,
      styleClass,
      actionType: 'city',
      targetId: city.id,
      worldPos: new THREE.Vector3(cx, 1.95, cz),
    })
  })

  if (store.simState.running) {
    const srcCity = getCityById(getStationById(store.sourceStationId).cityId)
    const dstCity = getCityById(getStationById(store.targetStationId).cityId)
    const p1 = new THREE.Vector3(srcCity.mapPos[0], 1.15, srcCity.mapPos[1])
    const p2 = new THREE.Vector3(dstCity.mapPos[0], 1.15, dstCity.mapPos[1])
    const mid = p1.clone().add(p2).multiplyScalar(0.5)
    mid.y += srcCity.id === dstCity.id ? 2.6 : 2.1
    if (srcCity.id === dstCity.id) {
      mid.x -= 1.2
      mid.z += 1.2
    }
    dynamicRefs.nationalCurve = new THREE.CatmullRomCurve3([p1, mid, p2])
  }
}

// =========================================================
// LEVEL 2: CITY DIORAMA WITH LANDMARKS & WORKABLE STATIONS
// =========================================================
function buildLandmarkMesh(lm) {
  const g = new THREE.Group()
  g.position.set(lm.pos[0], 0, lm.pos[1])

  if (lm.type === 'minar') {
    addCyl(g, 1.65, 1.95, 0.28, 5, 0x334155, 0, 0.14, 0)
    addCyl(g, 0.55, 1.15, 1.1, 5, 0x94a3b8, 0, 0.8, 0)
    addCyl(g, 0.24, 0.48, 3.1, 10, 0xe2e8f0, 0, 2.75, 0)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(0xf8fafc))
    dome.position.set(0, 4.45, 0)
    g.add(dome)
  } else if (lm.type === 'mosque') {
    addBox(g, 2.9, 0.25, 2.2, 0x7f1d1d, 0, 0.125, 0)
    addBox(g, 2.1, 1.1, 1.3, 0x991b1b, 0, 0.8, -0.2)
    ;[
      [-0.62, 1.5, -0.2, 0.34],
      [0, 1.65, -0.2, 0.44],
      [0.62, 1.5, -0.2, 0.34],
    ].forEach(([dx, dy, dz, r]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(0xf1f5f9))
      d.position.set(dx, dy, dz)
      g.add(d)
    })
    ;[
      [-1.25, -0.95],
      [1.25, -0.95],
      [-1.25, 0.85],
      [1.25, 0.85],
    ].forEach(([mx, mz]) => {
      addCyl(g, 0.12, 0.16, 2.3, 8, 0x991b1b, mx, 1.35, mz)
    })
  } else if (lm.type === 'faisal') {
    addBox(g, 3.2, 0.24, 2.8, 0x334155, 0, 0.12, 0)
    const tent = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.85, 4), mat(0xf8fafc))
    tent.position.set(0, 1.15, 0)
    tent.rotation.y = Math.PI / 4
    tent.castShadow = true
    g.add(tent)
    ;[
      [-1.3, -1.1],
      [1.3, -1.1],
      [-1.3, 1.1],
      [1.3, 1.1],
    ].forEach(([mx, mz]) => {
      addCyl(g, 0.08, 0.11, 3.1, 8, 0xe2e8f0, mx, 1.65, mz)
    })
  } else if (lm.type === 'monument') {
    addCyl(g, 1.4, 1.6, 0.25, 12, 0x334155, 0, 0.125, 0)
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4
      const petal = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.1, 0.16), mat(0xcbd5e1))
      petal.position.set(Math.cos(angle) * 0.55, 1.15, Math.sin(angle) * 0.55)
      petal.lookAt(0, 1.6, 0)
      petal.rotateX(-0.22)
      petal.castShadow = true
      g.add(petal)
    }
  } else if (lm.type === 'mausoleum') {
    addBox(g, 2.6, 0.3, 2.6, 0x334155, 0, 0.15, 0)
    addBox(g, 1.65, 1.35, 1.65, 0xe2e8f0, 0, 0.95, 0)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), mat(0xf8fafc))
    dome.position.set(0, 1.72, 0)
    g.add(dome)
  } else if (lm.type === 'talwar') {
    addCyl(g, 1.2, 1.4, 0.25, 12, 0x334155, 0, 0.125, 0)
    ;[
      [-0.45, 0.25],
      [0.45, 0.25],
      [0, -0.45],
    ].forEach(([bx, bz]) => {
      addBox(g, 0.22, 2.8, 0.35, 0xf1f5f9, bx, 1.55, bz)
    })
  } else if (lm.type === 'arch') {
    addBox(g, 0.75, 2.4, 0.9, 0x92400e, -0.85, 1.2, 0)
    addBox(g, 0.75, 2.4, 0.9, 0x92400e, 0.85, 1.2, 0)
    addBox(g, 2.6, 0.75, 0.95, 0xb45309, 0, 2.35, 0)
  } else if (lm.type === 'clocktower') {
    addBox(g, 1.5, 0.35, 1.5, 0x334155, 0, 0.175, 0)
    addBox(g, 0.95, 2.5, 0.95, 0x991b1b, 0, 1.55, 0)
    addBox(g, 0.85, 0.65, 0.85, 0xf1f5f9, 0, 3.05, 0)
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), mat(0x475569))
    spire.position.set(0, 3.9, 0)
    spire.rotation.y = Math.PI / 4
    g.add(spire)
  } else {
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.1, 5), mat(0x334155))
    c1.position.set(0, 1.55, 0)
    g.add(c1)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 5), mat(0xf1f5f9))
    cap.position.set(0, 2.55, 0)
    g.add(cap)
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.2, 5), mat(0x475569))
    c2.position.set(1.1, 1.1, 0.4)
    g.add(c2)
  }

  return g
}

function buildCityLevel(city) {
  let popOrder = 0

  const slab = addBox(dioramaGroup, 18.5, 0.55, 13.5, 0x1e293b, 0, -0.275, 0)
  registerPopIn(slab, popOrder++)
  addBox(dioramaGroup, 18.8, 0.14, 13.8, 0x0f172a, 0, -0.58, 0, false)

  // Street Grid Strips
  addBox(dioramaGroup, 17.5, 0.03, 0.85, 0x263348, 0, 0.015, 0.6, false)
  addBox(dioramaGroup, 0.85, 0.03, 12.5, 0x263348, 0.2, 0.015, 0, false)

  // Background Buildings & Trees
  const decorBlocks = [
    [-7.4, 0.3, -0.8],
    [-6.2, 0.25, 0.9],
    [7.2, 0.32, -0.6],
    [6.4, 0.26, 1.1],
    [-2.4, 0.28, 1.6],
    [2.5, 0.28, 1.6],
  ]
  decorBlocks.forEach(([bx, bh, bz]) => {
    const b = addBox(dioramaGroup, 1.0, bh * 2, 0.9, 0x293548, bx, bh, bz)
    registerPopIn(b, popOrder++)
  })

  const trees = [
    [-7.8, 4.8],
    [-3.2, 5.1],
    [3.1, 5.0],
    [7.7, 4.7],
    [-0.8, -4.8],
    [2.4, -4.9],
  ]
  trees.forEach(([tx, tz]) => {
    const tg = new THREE.Group()
    tg.position.set(tx, 0, tz)
    addCyl(tg, 0.06, 0.08, 0.35, 6, 0x78350f, 0, 0.175, 0)
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mat(0x15803d))
    crown.position.set(0, 0.52, 0)
    crown.castShadow = true
    tg.add(crown)
    dioramaGroup.add(tg)
    registerPopIn(tg, popOrder++)
  })

  // City Landmarks
  city.landmarks.forEach((lm) => {
    const lmMesh = buildLandmarkMesh(lm)
    dioramaGroup.add(lmMesh)
    registerPopIn(lmMesh, popOrder++)
    badgeAnchors.push({
      id: `lm-${lm.id}`,
      title: lm.name,
      subtitle: '',
      styleClass: 'sign-slate',
      actionType: 'none',
      worldPos: new THREE.Vector3(lm.pos[0], 3.3, lm.pos[1]),
    })
  })

  // City Internet Exchange / Router Hub (With Bouncing Mechanical Cap)
  const [ix, iz] = city.ixpPos
  const ixpGroup = new THREE.Group()
  ixpGroup.position.set(ix, 0, iz)
  addBox(ixpGroup, 2.2, 1.15, 1.8, 0x263348, 0, 0.575, 0)
  dynamicRefs.ixpCapMesh = addBox(ixpGroup, 2.32, 0.12, 1.92, 0x334155, 0, 1.2, 0)
  dynamicRefs.ixpLedMat = mat(0x2563eb, 0.5, 0.1)
  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.06), dynamicRefs.ixpLedMat)
  ledBar.position.set(0, 0.78, 0.92)
  ixpGroup.add(ledBar)
  addCyl(ixpGroup, 0.04, 0.04, 0.75, 6, 0x64748b, 0.7, 1.6, -0.5)
  dioramaGroup.add(ixpGroup)
  registerPopIn(ixpGroup, popOrder++)

  badgeAnchors.push({
    id: `ixp-${city.id}`,
    title: `${city.name} IXP`,
    subtitle: 'Regional Gateway',
    styleClass: 'sign-slate',
    actionType: 'none',
    worldPos: new THREE.Vector3(ix, 2.15, iz),
  })

  // Workable Station Buildings in This City (With Hover Lift)
  city.stations.forEach((st) => {
    const [sx, sz] = st.cityPos
    const isCompromised = Boolean(store.compromisedStations[st.id])
    const isAlertStation =
      st.isCanary &&
      (store.simState.outcome === 'canary_blocked' || Boolean(store.activeAlert)) &&
      store.targetStationId === st.id

    const stGroup = new THREE.Group()
    stGroup.position.set(sx, 0, sz)

    const wallColor = st.isCanary ? 0x1e293b : 0x334155
    const roofColor = isAlertStation
      ? 0x991b1b
      : isCompromised
        ? 0x7f1d1d
        : st.isCanary
          ? 0x14532d
          : 0x475569

    const bodyMesh = addBox(stGroup, 2.3, 1.15, 1.85, wallColor, 0, 0.575, 0)
    addBox(stGroup, 2.45, 0.16, 2.0, roofColor, 0, 1.22, 0)
    addBox(stGroup, 0.42, 0.65, 0.06, 0x0f172a, -0.45, 0.325, 0.94, false)
    addBox(stGroup, 0.55, 0.38, 0.06, 0x1e3a5f, 0.45, 0.62, 0.94, false)
    dioramaGroup.add(stGroup)
    registerPopIn(stGroup, popOrder++)

    hoverTargets.push({
      hitMesh: bodyMesh,
      liftGroup: stGroup,
      baseY: 0,
      actionType: 'station',
      targetId: st.id,
    })

    // Fiber Line Connecting Station to City IXP
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0.14, sz),
      new THREE.Vector3((sx + ix) * 0.5, 0.14, sz),
      new THREE.Vector3(ix, 0.14, iz),
    ])
    const fiber = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.055, 6, false),
      mat(st.isCanary ? 0x15803d : 0x475569, 0.6, 0.2)
    )
    dioramaGroup.add(fiber)

    let badgeClass = st.isCanary ? 'sign-green' : 'sign-slate'
    let statusTag = st.isCanary ? `${st.ip} • Canary-Trap` : `${st.ip} • Simple PC`
    if (isAlertStation) {
      badgeClass = 'sign-crimson'
      statusTag = 'ALERT: ATTACK BLOCKED'
    } else if (isCompromised) {
      badgeClass = 'sign-crimson'
      statusTag = 'WRECKED • COMPROMISED'
    }

    badgeAnchors.push({
      id: `st-${st.id}`,
      title: st.name,
      subtitle: statusTag,
      styleClass: badgeClass,
      actionType: 'station',
      targetId: st.id,
      worldPos: new THREE.Vector3(sx, 2.15, sz),
    })
  })

  if (store.simState.running) {
    const srcSt = getStationById(store.sourceStationId)
    const dstSt = getStationById(store.targetStationId)
    const [ixpX, ixpZ] = city.ixpPos

    if (srcSt.cityId === city.id) {
      const [sx, sz] = srcSt.cityPos
      dynamicRefs.cityOutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.45, sz),
        new THREE.Vector3((sx + ixpX) * 0.5, 0.45, sz),
        new THREE.Vector3(ixpX, 0.65, ixpZ),
        new THREE.Vector3(ixpX, 3.2, ixpZ - 2.0),
      ])
    }
    if (dstSt.cityId === city.id) {
      const [dx, dz] = dstSt.cityPos
      dynamicRefs.cityInCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ixpX, 3.2, ixpZ - 2.0),
        new THREE.Vector3(ixpX, 0.65, ixpZ),
        new THREE.Vector3((dx + ixpX) * 0.5, 0.45, dz),
        new THREE.Vector3(dx, 0.45, dz),
      ])
    }
  }
}

// =========================================================
// LEVEL 3: INTERIOR CUTAWAY ROOM (SOC, HQ, HOME, HOSTEL, OFFICE)
// =========================================================
function buildRoomLevel(station) {
  let popOrder = 0
  const city = getCityById(station.cityId)
  const isCompromised = Boolean(store.compromisedStations[station.id])
  const isAlertRoom =
    station.isCanary &&
    (store.simState.outcome === 'canary_blocked' || Boolean(store.activeAlert)) &&
    store.targetStationId === station.id

  // Cutaway Floor Slab + Left & Back Walls
  const slab = addBox(dioramaGroup, 10.6, 0.45, 9.4, 0x1e293b, 0, -0.225, 0)
  registerPopIn(slab, popOrder++)
  addBox(dioramaGroup, 10.8, 0.14, 9.6, 0x0f172a, 0, -0.5, 0, false)
  const backWall = addBox(dioramaGroup, 10.6, 3.6, 0.28, 0x263348, 0, 1.8, -4.56)
  registerPopIn(backWall, popOrder++)
  const leftWall = addBox(dioramaGroup, 0.28, 3.6, 9.4, 0x222e42, -5.16, 1.8, 0)
  registerPopIn(leftWall, popOrder++)
  addBox(dioramaGroup, 10.32, 0.18, 0.06, 0x334155, 0.14, 0.09, -4.39, false)
  addBox(dioramaGroup, 0.06, 0.18, 9.12, 0x334155, -4.99, 0.09, 0.14, false)

  // Wall Jack on Right Side of Back Wall
  addBox(dioramaGroup, 0.46, 0.46, 0.1, 0x475569, 3.9, 0.9, -4.38)
  addBox(dioramaGroup, 0.24, 0.24, 0.06, 0x0f172a, 3.9, 0.9, -4.32, false)

  const screenMat = createScreenMaterial(station, isAlertRoom, isCompromised)
  let pcAnchor = new THREE.Vector3(0.4, 2.3, -2.9)
  let cableStart = new THREE.Vector3(1.5, 1.25, -3.2)

  if (station.roomStyle === 'soc') {
    // Canary-Trap Protected SOC & Server Vault Room
    const rackGroup = new THREE.Group()
    addBox(rackGroup, 1.25, 2.55, 1.15, 0x0f172a, -1.7, 1.275, -3.1)
    addBox(rackGroup, 1.25, 2.55, 1.15, 0x0f172a, -0.3, 1.275, -3.1)
    for (let i = 0; i < 5; i++) {
      const by = 0.45 + i * 0.42
      addBox(rackGroup, 1.05, 0.24, 0.06, 0x1e293b, -1.7, by, -2.5, false)
      addBox(rackGroup, 1.05, 0.24, 0.06, 0x1e293b, -0.3, by, -2.5, false)
    }

    dynamicRefs.rackLedMat = mat(isAlertRoom ? 0xdc2626 : 0x16a34a, 0.5, 0.1)
    const led1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.08), dynamicRefs.rackLedMat)
    led1.position.set(-1.7, 2.32, -2.49)
    rackGroup.add(led1)
    const led2 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.08), dynamicRefs.rackLedMat)
    led2.position.set(-0.3, 2.32, -2.49)
    rackGroup.add(led2)

    // Canary-Trap Steel Lockdown Shutters across Server Racks
    for (let s = 0; s < 5; s++) {
      const targetSlatY = 0.48 + s * 0.42
      const startY = isAlertRoom ? targetSlatY : 2.65
      const slatL = addBox(rackGroup, 1.12, 0.12, 0.06, 0x64748b, -1.7, startY, -2.44)
      const slatR = addBox(rackGroup, 1.12, 0.12, 0.06, 0x64748b, -0.3, startY, -2.44)
      dynamicRefs.shutterSlats.push(
        { mesh: slatL, targetY: targetSlatY },
        { mesh: slatR, targetY: targetSlatY }
      )
    }
    dioramaGroup.add(rackGroup)
    registerPopIn(rackGroup, popOrder++)

    // SOC Operator Desk + Live CanvasTexture Monitor
    const deskGroup = new THREE.Group()
    addBox(deskGroup, 2.8, 0.12, 1.4, 0x334155, 1.7, 0.95, 0.8)
    addBox(deskGroup, 0.12, 0.92, 1.3, 0x1e293b, 0.4, 0.46, 0.8)
    addBox(deskGroup, 0.12, 0.92, 1.3, 0x1e293b, 3.0, 0.46, 0.8)
    addBox(deskGroup, 0.14, 0.28, 0.14, 0x475569, 1.7, 1.15, 0.55)
    addBox(deskGroup, 1.62, 0.94, 0.08, 0x0f172a, 1.7, 1.74, 0.55)
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.84, 0.02), screenMat)
    scr.position.set(1.7, 1.74, 0.6)
    deskGroup.add(scr)
    addBox(deskGroup, 0.76, 0.12, 0.72, 0x0f172a, 1.7, 0.58, 1.95)
    addBox(deskGroup, 0.72, 0.78, 0.12, 0x0f172a, 1.7, 0.98, 2.28)
    addBox(deskGroup, 0.12, 0.52, 0.12, 0x334155, 1.7, 0.26, 1.95)
    dioramaGroup.add(deskGroup)
    registerPopIn(deskGroup, popOrder++)

    // Crimson Perimeter Alert Ring on Floor
    const ringGeo = new THREE.RingGeometry(1.45, 1.9, 48)
    ringGeo.rotateX(-Math.PI / 2)
    dynamicRefs.alertRingMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xdc2626,
        transparent: true,
        opacity: isAlertRoom ? 0.75 : 0,
        side: THREE.DoubleSide,
      })
    )
    dynamicRefs.alertRingMesh.position.set(-1.0, 0.03, -2.9)
    dioramaGroup.add(dynamicRefs.alertRingMesh)

    pcAnchor = new THREE.Vector3(-1.0, 3.1, -3.0)
    cableStart = new THREE.Vector3(-0.3, 1.2, -3.6)
  } else if (station.roomStyle === 'hq') {
    // Patchup GC HQ — Multi-Monitor Squad Command Room
    const deskGroup = new THREE.Group()
    addBox(deskGroup, 4.2, 0.12, 1.5, 0x334155, 0.2, 0.95, -3.1)
    addBox(deskGroup, 0.14, 0.92, 1.4, 0x1e293b, -1.8, 0.46, -3.1)
    addBox(deskGroup, 0.14, 0.92, 1.4, 0x1e293b, 2.2, 0.46, -3.1)

    const monRig = new THREE.Group()
    monRig.position.set(0.25, 1.01, -3.3)
    ;[-1.1, 0, 1.1].forEach((mx) => {
      addBox(monRig, 0.12, 0.26, 0.12, 0x475569, mx, 0.13, 0)
      addBox(monRig, 0.98, 0.66, 0.07, 0x0f172a, mx, 0.61, 0)
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.56, 0.02), screenMat)
      s.position.set(mx, 0.61, 0.04)
      monRig.add(s)
    })
    deskGroup.add(monRig)
    dynamicRefs.pcMonitorGroup = monRig

    dynamicRefs.pcTowerMesh = addBox(deskGroup, 0.46, 0.95, 0.95, 0x0f172a, 1.95, 1.48, -2.95)
    dioramaGroup.add(deskGroup)
    registerPopIn(deskGroup, popOrder++)

    const loungeGroup = new THREE.Group()
    addBox(loungeGroup, 2.8, 0.45, 1.0, 0x1e40af, -2.3, 0.25, 1.6)
    addBox(loungeGroup, 2.8, 0.65, 0.24, 0x1d4ed8, -2.3, 0.72, 1.2)
    addBox(loungeGroup, 0.08, 1.3, 2.2, 0xe2e8f0, -4.95, 1.85, -1.5)
    dioramaGroup.add(loungeGroup)
    registerPopIn(loungeGroup, popOrder++)

    pcAnchor = new THREE.Vector3(0.25, 2.5, -3.2)
    cableStart = new THREE.Vector3(1.95, 1.25, -3.4)
  } else if (station.roomStyle === 'hostel') {
    // Nadey's Hostel — Hostel Bed, Compact Study Desk & Wardrobe
    const bedGroup = new THREE.Group()
    addBox(bedGroup, 2.1, 0.45, 3.6, 0x475569, -3.3, 0.25, 1.2)
    addBox(bedGroup, 1.9, 0.22, 3.4, 0x1e3a5f, -3.3, 0.56, 1.2)
    addBox(bedGroup, 1.1, 0.18, 0.65, 0xe2e8f0, -3.3, 0.72, 2.45)
    addBox(bedGroup, 1.1, 2.45, 1.3, 0x6b3410, -4.1, 1.225, -2.8)
    dioramaGroup.add(bedGroup)
    registerPopIn(bedGroup, popOrder++)

    const deskGroup = new THREE.Group()
    addBox(deskGroup, 2.5, 0.12, 1.3, 0x78350f, 0.5, 0.95, -3.1)
    addBox(deskGroup, 0.12, 0.92, 1.2, 0x334155, -0.65, 0.46, -3.1)
    addBox(deskGroup, 0.12, 0.92, 1.2, 0x334155, 1.65, 0.46, -3.1)
    dynamicRefs.pcTowerMesh = addBox(deskGroup, 0.42, 0.85, 0.85, 0x0f172a, 1.35, 1.43, -3.05)

    const monRig = new THREE.Group()
    monRig.position.set(0.2, 1.01, -3.25)
    addBox(monRig, 0.14, 0.24, 0.14, 0x334155, 0, 0.12, 0)
    addBox(monRig, 1.28, 0.78, 0.08, 0x0f172a, 0, 0.61, 0)
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.02), screenMat)
    scr.position.set(0, 0.61, 0.05)
    monRig.add(scr)
    deskGroup.add(monRig)
    dynamicRefs.pcMonitorGroup = monRig

    dioramaGroup.add(deskGroup)
    registerPopIn(deskGroup, popOrder++)

    pcAnchor = new THREE.Vector3(0.4, 2.4, -3.1)
    cableStart = new THREE.Vector3(1.35, 1.25, -3.45)
  } else {
    // Home (Baigy's Home) & Standard Office Cutaway
    const homeDecor = new THREE.Group()
    addBox(homeDecor, 3.2, 0.04, 2.2, 0x273549, -2.3, 0.02, 2.0, false)
    addBox(homeDecor, 2.6, 0.45, 1.0, 0x1d4ed8, -2.3, 0.25, 1.4)
    addBox(homeDecor, 2.6, 0.65, 0.24, 0x1e40af, -2.3, 0.72, 1.02)
    addBox(homeDecor, 1.3, 0.08, 0.7, 0x78350f, -2.3, 0.36, 2.65)
    addBox(homeDecor, 0.55, 2.5, 1.6, 0x6b3410, -4.55, 1.25, -2.4)
    for (let row = 0; row < 3; row++) {
      const sy = 0.55 + row * 0.72
      addBox(homeDecor, 0.5, 0.06, 1.5, 0x451a03, -4.53, sy, -2.4)
      const cols = [0x2563eb, 0x15803d, 0xb45309, 0x475569]
      for (let b = 0; b < 4; b++) {
        addBox(homeDecor, 0.34, 0.44, 0.22, cols[(row + b) % cols.length], -4.5, sy + 0.25, -2.9 + b * 0.32)
      }
    }
    dioramaGroup.add(homeDecor)
    registerPopIn(homeDecor, popOrder++)

    const deskGroup = new THREE.Group()
    addBox(deskGroup, 2.9, 0.12, 1.4, 0x78350f, 0.5, 0.95, -3.0)
    addBox(deskGroup, 0.12, 0.92, 1.3, 0x334155, -0.85, 0.46, -3.0)
    addBox(deskGroup, 0.12, 0.92, 1.3, 0x334155, 1.85, 0.46, -3.0)
    dynamicRefs.pcTowerMesh = addBox(deskGroup, 0.45, 0.9, 0.9, 0x0f172a, 1.5, 1.46, -2.95)

    const monRig = new THREE.Group()
    monRig.position.set(0.2, 1.01, -3.2)
    addBox(monRig, 0.14, 0.28, 0.14, 0x334155, 0, 0.14, 0)
    addBox(monRig, 1.42, 0.86, 0.08, 0x0f172a, 0, 0.67, 0)
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.02), screenMat)
    scr.position.set(0, 0.67, 0.05)
    monRig.add(scr)
    deskGroup.add(monRig)
    dynamicRefs.pcMonitorGroup = monRig

    addBox(deskGroup, 0.76, 0.12, 0.72, 0x1e293b, 0.2, 0.58, -1.7)
    addBox(deskGroup, 0.72, 0.78, 0.12, 0x1e293b, 0.2, 0.98, -1.36)
    dioramaGroup.add(deskGroup)
    registerPopIn(deskGroup, popOrder++)

    pcAnchor = new THREE.Vector3(0.4, 2.45, -3.1)
    cableStart = new THREE.Vector3(1.5, 1.25, -3.4)
  }

  // Potted Plant
  const plantGroup = new THREE.Group()
  plantGroup.position.set(3.8, 0, -1.2)
  addCyl(plantGroup, 0.24, 0.18, 0.36, 12, 0x9a3412, 0, 0.18, 0)
  const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), mat(0x15803d))
  foliage.position.set(0, 0.62, 0)
  foliage.castShadow = true
  plantGroup.add(foliage)
  dioramaGroup.add(plantGroup)
  registerPopIn(plantGroup, popOrder++)

  // Physical Wrecked PC Collapse, Desk Debris & Rising Smoke (Zero Glow)
  if (isCompromised && !station.isCanary) {
    if (dynamicRefs.pcMonitorGroup) {
      dynamicRefs.pcMonitorGroup.rotation.z = -0.24
      dynamicRefs.pcMonitorGroup.rotation.x = 0.14
    }
    if (dynamicRefs.pcTowerMesh) {
      dynamicRefs.pcTowerMesh.rotation.y = 0.24
      dynamicRefs.pcTowerMesh.rotation.z = -0.1
    }

    // Scattered matte hardware debris blocks on desk
    const debrisGroup = new THREE.Group()
    const debrisOffsets = [
      [-0.4, 1.04, -2.55, 0.18, 0.06, 0.14],
      [0.85, 1.04, -2.6, 0.14, 0.08, 0.12],
      [1.15, 1.04, -2.45, 0.22, 0.05, 0.1],
    ]
    debrisOffsets.forEach(([dx, dy, dz, w, h, d]) => {
      const piece = addBox(debrisGroup, w, h, d, 0x475569, dx, dy, dz)
      piece.rotation.y = dx * 2.1
    })
    dioramaGroup.add(debrisGroup)
    dynamicRefs.debrisGroup = debrisGroup

    // Rising matte grey smoke puffs
    const smokeGroup = new THREE.Group()
    smokeGroup.position.set(cableStart.x, cableStart.y + 0.55, cableStart.z)
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18 + i * 0.04, 1),
        new THREE.MeshStandardMaterial({
          color: 0x475569,
          transparent: true,
          opacity: 0.65 - i * 0.12,
          roughness: 1,
        })
      )
      puff.position.set((i % 2 === 0 ? 1 : -1) * 0.12, i * 0.35, 0)
      smokeGroup.add(puff)
    }
    dioramaGroup.add(smokeGroup)
    dynamicRefs.smokeGroup = smokeGroup
  }

  // Curved Ethernet Cable from PC/Rack to Wall Jack
  const wallJackPos = new THREE.Vector3(3.9, 0.9, -4.32)
  const roomCable = new THREE.CatmullRomCurve3([
    cableStart,
    new THREE.Vector3((cableStart.x + 3.9) * 0.5, 0.38, -4.05),
    new THREE.Vector3(3.3, 0.42, -4.25),
    wallJackPos,
  ])
  dynamicRefs.roomCableCurve = roomCable

  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(roomCable, 28, 0.045, 8, false),
    mat(0x475569, 0.6, 0.2)
  )
  dioramaGroup.add(cableMesh)

  // Floating Badges in Room
  let badgeClass = station.isCanary ? 'sign-green' : 'sign-slate'
  let sub = station.isCanary ? `${station.ip} • CANARY-TRAP ARMED` : `${station.ip} • UNPROTECTED SIMPLE PC`
  if (isAlertRoom) {
    badgeClass = 'sign-crimson'
    sub = `${station.ip} • INTRUSION BLOCKED & ALERTED`
  } else if (isCompromised) {
    badgeClass = 'sign-crimson'
    sub = `${station.ip} • WRECKED (NO CANARY TRAP)`
  }

  badgeAnchors.push({
    id: `room-pc-${station.id}`,
    title: `${station.name} (${city.name})`,
    subtitle: sub,
    styleClass: badgeClass,
    actionType: 'none',
    worldPos: pcAnchor,
  })

  badgeAnchors.push({
    id: `room-uplink-${station.id}`,
    title: `${city.name} IXP Uplink`,
    subtitle: 'Click to zoom out to city',
    styleClass: 'sign-slate',
    actionType: 'ixp',
    worldPos: new THREE.Vector3(3.9, 1.55, -4.32),
  })
}

function rebuildActiveLevel() {
  clearDiorama()
  popInElapsed = 0
  if (store.viewLevel === 'pakistan') {
    buildPakistanLevel()
  } else if (store.viewLevel === 'city') {
    buildCityLevel(getCityById(store.selectedCityId))
  } else {
    buildRoomLevel(getStationById(store.selectedStationId))
  }
}

function initScene() {
  const el = containerRef.value
  if (!el) return

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0f172a)

  camera = new THREE.PerspectiveCamera(36, el.clientWidth / el.clientHeight, 0.1, 180)
  camera.position.copy(currentCamPos)
  camera.lookAt(currentCamTarget)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(el.clientWidth, el.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  el.appendChild(renderer.domElement)

  // Matte Studio Lighting (Zero Neon / Zero Glow)
  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.88)
  hemiLight.position.set(0, 35, 0)
  scene.add(hemiLight)

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.15)
  dirLight.position.set(16, 30, 20)
  dirLight.castShadow = true
  dirLight.shadow.mapSize.width = 2048
  dirLight.shadow.mapSize.height = 2048
  dirLight.shadow.camera.near = 2
  dirLight.shadow.camera.far = 90
  const d = 32
  dirLight.shadow.camera.left = -d
  dirLight.shadow.camera.right = d
  dirLight.shadow.camera.top = d
  dirLight.shadow.camera.bottom = -d
  dirLight.shadow.bias = -0.0005
  scene.add(dirLight)

  const grid = new THREE.GridHelper(110, 55, 0x1e293b, 0x151f32)
  grid.position.y = -0.68
  scene.add(grid)

  dioramaGroup = new THREE.Group()
  scene.add(dioramaGroup)

  // Multi-Segment Packet Train (1 Header Block + 3 Trailing Payload Cubes)
  packetTrainGroup = new THREE.Group()
  const headerBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.22, 0.42),
    mat(0xd97706, 0.45, 0.1)
  )
  headerBlock.castShadow = true
  packetTrainGroup.add(headerBlock)

  for (let i = 1; i <= 3; i++) {
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.16, 0.24),
      mat(0xd97706, 0.55, 0.1)
    )
    car.castShadow = true
    packetTrainGroup.add(car)
  }
  packetTrainGroup.visible = false
  scene.add(packetTrainGroup)

  // Highlighted Path Trace Line
  traceLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: 0xd97706 })
  )
  traceLine.visible = false
  scene.add(traceLine)

  window.addEventListener('resize', onResize)
  animate()
}

function onResize() {
  const el = containerRef.value
  if (!el || !renderer || !camera) return
  camera.aspect = el.clientWidth / el.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(el.clientWidth, el.clientHeight)
}

function updateProjectedBadges() {
  const el = containerRef.value
  if (!el || !camera) return
  const out = []
  for (const b of badgeAnchors) {
    const p = b.worldPos.clone().project(camera)
    if (p.z <= 1) {
      out.push({
        ...b,
        x: (p.x * 0.5 + 0.5) * el.clientWidth,
        y: (-p.y * 0.5 + 0.5) * el.clientHeight,
      })
    }
  }
  projectedBadges.value = out
}

function easeOutBack(t) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function positionPacketTrainAndTrace(curve, t, colorHex) {
  packetTrainGroup.visible = true
  traceLine.visible = true
  traceLine.material.color.setHex(colorHex)

  // Position header + 3 trailing payload blocks along curve
  packetTrainGroup.children.forEach((car, idx) => {
    car.material.color.setHex(colorHex)
    const carT = Math.max(0, Math.min(1, t - idx * 0.032))
    const pt = curve.getPointAt(carT)
    const lookT = Math.max(0, Math.min(1, carT + 0.015))
    const ahead = curve.getPointAt(lookT)
    car.position.copy(pt)
    if (pt.distanceToSquared(ahead) > 0.00001) {
      car.lookAt(ahead)
    }
  })

  // Update highlighted path trace from 0 -> t
  const steps = 28
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const st = (t * i) / steps
    const p = curve.getPointAt(Math.max(0, Math.min(1, st)))
    p.y += 0.04
    pts.push(p)
  }
  traceLine.geometry.dispose()
  traceLine.geometry = new THREE.BufferGeometry().setFromPoints(pts)
}

function animate() {
  animId = requestAnimationFrame(animate)
  const dt = Math.min(clock.getDelta(), 0.05)
  const elapsed = clock.getElapsedTime()

  // 1. Advance multi-stage attack simulation across Pakistan
  if (store.simState.running && !store.simState.paused) {
    const rate = 0.125 * store.simState.speed
    store.simState.progress = Math.min(1, store.simState.progress + dt * rate)
    const p = store.simState.progress
    const srcSt = getStationById(store.sourceStationId)
    const dstSt = getStationById(store.targetStationId)

    let currentHop = 0
    if (p < 0.22) {
      currentHop = 0
      store.viewLevel = 'room'
      store.selectedCityId = srcSt.cityId
      store.selectedStationId = srcSt.id
    } else if (p < 0.42) {
      currentHop = 1
      store.viewLevel = 'city'
      store.selectedCityId = srcSt.cityId
    } else if (p < 0.65) {
      currentHop = 2
      store.viewLevel = 'pakistan'
    } else if (p < 0.84) {
      currentHop = 3
      store.viewLevel = 'city'
      store.selectedCityId = dstSt.cityId
    } else if (p < 1.0) {
      currentHop = 4
      store.viewLevel = 'room'
      store.selectedCityId = dstSt.cityId
      store.selectedStationId = dstSt.id
    }

    store.simState.hopIndex = currentHop
    if (currentHop !== lastRecordedHop) {
      lastRecordedHop = currentHop
      playHop()
    }

    if (p >= 1.0) {
      // Simulation Complete -> Trigger Impact Shake, Sound & Outcome
      store.simState.running = false
      packetTrainGroup.visible = false
      traceLine.visible = false
      store.viewLevel = 'room'
      store.selectedCityId = dstSt.cityId
      store.selectedStationId = dstSt.id
      shakeTimer = 0.38
      lastRecordedHop = -1

      if (dstSt.isCanary) {
        store.simState.outcome = 'canary_blocked'
        playCanaryAlert()
        if (!store.activeAlert) {
          store.activeAlert = {
            event_type: 'decoy_opened',
            client_ip: srcSt.ip,
            origin: srcSt.cityId === dstSt.cityId ? 'local' : 'remote',
            detail: `Canary-Trap at ${dstSt.name} (${getCityById(dstSt.cityId).name}) intercepted infiltration from ${srcSt.name} (${srcSt.ip})`,
          }
        }
      } else {
        store.simState.outcome = 'pc_wrecked'
        store.compromisedStations[dstSt.id] = true
        playWrecked()
        store.breachBanner = {
          targetName: dstSt.name,
          cityName: getCityById(dstSt.cityId).name,
          targetIp: dstSt.ip,
          sourceName: srcSt.name,
          sourceIp: srcSt.ip,
        }
      }
      activeRenderKey = ''
    }
  } else {
    packetTrainGroup.visible = false
    traceLine.visible = false
  }

  // 2. Rebuild 3D geometry whenever navigation level or selected city/room changes
  const desiredKey = `${store.viewLevel}:${store.selectedCityId}:${store.selectedStationId}:${store.simState.running}`
  if (desiredKey !== activeRenderKey) {
    activeRenderKey = desiredKey
    rebuildActiveLevel()
  }

  // 3. Staggered Diorama Pop-In Animation
  if (popInItems.length > 0 && popInElapsed < 1.5) {
    popInElapsed += dt
    for (const item of popInItems) {
      const localT = Math.max(0, Math.min(1, (popInElapsed - item.delay) / 0.28))
      if (localT > 0) {
        const eased = easeOutBack(localT)
        item.obj.position.y = item.targetY - (1 - eased) * 1.25
        const sc = Math.max(0.01, eased)
        item.obj.scale.setScalar(sc)
      }
    }
  }

  // 4. Position Traveling Multi-Segment Packet Train & Path Trace
  if (store.simState.running) {
    const p = store.simState.progress
    const dstSt = getStationById(store.targetStationId)
    const packetColor = dstSt.isCanary ? 0xd97706 : 0xdc2626

    if (p < 0.22 && dynamicRefs.roomCableCurve) {
      positionPacketTrainAndTrace(dynamicRefs.roomCableCurve, p / 0.22, packetColor)
    } else if (p >= 0.22 && p < 0.42 && dynamicRefs.cityOutCurve) {
      positionPacketTrainAndTrace(dynamicRefs.cityOutCurve, (p - 0.22) / 0.2, packetColor)
    } else if (p >= 0.42 && p < 0.65 && dynamicRefs.nationalCurve) {
      positionPacketTrainAndTrace(dynamicRefs.nationalCurve, (p - 0.42) / 0.23, packetColor)
    } else if (p >= 0.65 && p < 0.84 && dynamicRefs.cityInCurve) {
      positionPacketTrainAndTrace(dynamicRefs.cityInCurve, (p - 0.65) / 0.19, packetColor)
    } else if (p >= 0.84 && dynamicRefs.roomCableCurve) {
      const revT = 1 - (p - 0.84) / 0.16
      // Build reversed curve for incoming wall-jack -> PC segment
      const revPts = dynamicRefs.roomCableCurve.getPoints(12).reverse()
      const revCurve = new THREE.CatmullRomCurve3(revPts)
      positionPacketTrainAndTrace(revCurve, Math.max(0, Math.min(1, 1 - revT)), packetColor)
    }
  }

  // 5. City IXP Mechanical Cap Bounce when Packet Passes Gateway
  if (dynamicRefs.ixpCapMesh && dynamicRefs.ixpLedMat) {
    const p = store.simState.progress
    const ixpActive =
      store.simState.running && ((p >= 0.31 && p <= 0.41) || (p >= 0.66 && p <= 0.76))
    const targetCapY = ixpActive ? 1.42 : 1.2
    dynamicRefs.ixpCapMesh.position.y += (targetCapY - dynamicRefs.ixpCapMesh.position.y) * 0.22
    dynamicRefs.ixpLedMat.color.setHex(ixpActive ? 0xd97706 : 0x2563eb)
  }

  // 6. Idle Background Heartbeat Packets on National Pakistan Map
  if (dynamicRefs.heartbeatPackets.length > 0) {
    for (const hb of dynamicRefs.heartbeatPackets) {
      hb.mesh.visible = !store.simState.running
      if (!store.simState.running) {
        const t = (elapsed * hb.speed + hb.offset) % 1
        hb.mesh.position.copy(hb.curve.getPointAt(t))
      }
    }
  }

  // 7. Canary-Trap Lockdown Shutters & Concentric Floor Rings
  if (store.simState.outcome === 'canary_blocked' || store.activeAlert) {
    if (dynamicRefs.alertRingMesh) {
      const wave = (elapsed * 1.4) % 1
      dynamicRefs.alertRingMesh.scale.setScalar(0.8 + wave * 1.75)
      dynamicRefs.alertRingMesh.material.opacity = (1 - wave) * 0.85
    }
    for (const slat of dynamicRefs.shutterSlats) {
      slat.mesh.position.y += (slat.targetY - slat.mesh.position.y) * 0.15
    }
  }

  // 8. Rising Smoke Puffs on Wrecked Simple PCs
  if (dynamicRefs.smokeGroup) {
    dynamicRefs.smokeGroup.children.forEach((puff, idx) => {
      puff.position.y = (elapsed * 0.6 + idx * 0.25) % 1.2
    })
  }

  // 9. Live Scrolling CanvasTexture Updates on 3D Monitors
  screenTickTimer += dt
  if (screenTickTimer >= 0.45 && dynamicRefs.screenCanvasRefs.length > 0) {
    screenTickTimer = 0
    for (const entry of dynamicRefs.screenCanvasRefs) {
      entry.tick += 1
      drawScreenFrame(entry)
    }
  }

  // 10. Hover Building Lift via Raycaster
  if (hoverTargets.length > 0 && camera) {
    raycaster.setFromCamera(pointerNdc, camera)
    const hits = raycaster.intersectObjects(
      hoverTargets.map((h) => h.hitMesh),
      false
    )
    hoveredInteractive =
      hits.length > 0 ? hoverTargets.find((h) => h.hitMesh === hits[0].object) : null
    hoveredCursor.value = Boolean(hoveredInteractive)

    for (const item of hoverTargets) {
      const desiredY = hoveredInteractive === item ? item.baseY + 0.24 : item.baseY
      item.liftGroup.position.y += (desiredY - item.liftGroup.position.y) * 0.2
    }
  }

  // 11. Smooth Camera Interpolation + Impact Camera Shake
  const preset = levelCameraPresets[store.viewLevel] || levelCameraPresets.pakistan
  const desiredTarget = preset.target.clone()
  const offset = preset.pos.clone().sub(preset.target).multiplyScalar(cameraAdjust.zoomScale)
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraAdjust.yaw)
  offset.y = Math.max(5.5, offset.y + cameraAdjust.heightOffset)
  const desiredPos = desiredTarget.clone().add(offset)

  currentCamPos.lerp(desiredPos, 1 - Math.exp(-5.0 * dt))
  currentCamTarget.lerp(desiredTarget, 1 - Math.exp(-6.0 * dt))
  camera.position.copy(currentCamPos)

  if (shakeTimer > 0) {
    shakeTimer = Math.max(0, shakeTimer - dt)
    const mag = (shakeTimer / 0.38) * 0.32
    camera.position.x += Math.sin(elapsed * 65) * mag
    camera.position.y += Math.cos(elapsed * 55) * mag * 0.7
  }

  camera.lookAt(currentCamTarget)

  updateProjectedBadges()
  renderer.render(scene, camera)
}

onMounted(initScene)

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('resize', onResize)
  clearDiorama()
  if (renderer) {
    renderer.dispose()
    renderer.domElement?.remove()
  }
})
</script>

<style scoped>
.scene-root {
  position: fixed;
  inset: 0;
  z-index: 1;
}
</style>
