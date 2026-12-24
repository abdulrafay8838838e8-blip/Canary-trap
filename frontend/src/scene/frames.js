import * as THREE from 'three'
import { getCity, getStation, isAbroad } from '../data/network.js'

// Where each level sits inside the one above it. The camera uses this to fly between them without a cut.
export const GLOBE_R = 10
export const LAND = 0.14
const RAD = Math.PI / 180

export function onGlobe(lon, lat, r = GLOBE_R, out = new THREE.Vector3()) {
  const a = lon * RAD
  const b = lat * RAD
  return out.set(r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a))
}

function globeFrame(lon, lat, scale, lift) {
  const up = onGlobe(lon, lat, 1)
  const east = new THREE.Vector3(Math.cos(lon * RAD), 0, -Math.sin(lon * RAD))
  const south = new THREE.Vector3().crossVectors(east, up)
  return new THREE.Matrix4().makeBasis(east, up, south)
    .scale(new THREE.Vector3(scale, scale, scale))
    .setPosition(onGlobe(lon, lat, GLOBE_R + lift))
}
const spot = (x, y, z, scale) => new THREE.Matrix4().makeScale(scale, scale, scale).setPosition(x, y, z)

// One map unit is 1 / 2.2 of a degree of latitude.
const MAP_SCALE = (GLOBE_R * RAD) / 2.2
const pakistanInWorld = globeFrame(69.5, 30.2, MAP_SCALE, LAND)

function parentOf(view) {
  if (view.level === 'room') {
    const s = getStation(view.stationId)
    return { view: { level: 'city', cityId: s.cityId }, matrix: spot(s.cityPos[0], 0.5, s.cityPos[1], 0.17) }
  }
  if (view.level === 'city') {
    const c = getCity(view.cityId)
    return isAbroad(c)
      ? { view: { level: 'world' }, matrix: globeFrame(c.lon, c.lat, 0.012, LAND) }
      : { view: { level: 'pakistan' }, matrix: spot(c.mapPos[0], 0.9, c.mapPos[1], 0.05) }
  }
  if (view.level === 'coast') return { view: { level: 'pakistan' }, matrix: spot(-5.6, 0.2, 12.7, 0.05) }
  if (view.level === 'pakistan') return { view: { level: 'world' }, matrix: pakistanInWorld }
  return null
}

export const keyOf = (view) => [view.level, view.level === 'city' ? view.cityId : '', view.level === 'room' ? view.stationId : ''].join(':')

// Matrix from "inner" to "outer" if outer is somewhere above inner, otherwise null.
export function frameWithin(inner, outer) {
  const matrix = new THREE.Matrix4()
  for (let at = inner; at;) {
    if (keyOf(at) === keyOf(outer)) return matrix
    const p = parentOf(at)
    if (!p) return null
    matrix.premultiply(p.matrix)
    at = p.view
  }
  return null
}

export const viewAbove = (view) => parentOf(view)?.view ?? null
