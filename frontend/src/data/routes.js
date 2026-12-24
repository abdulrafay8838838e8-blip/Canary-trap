import { CITIES, NATIONAL_LINKS, getCity } from './network.js'

// Simplified cable routes as [longitude, latitude, note]. The note is shown while the packet passes.
// They follow the AAE-1 / SEA-ME-WE corridor and, over the Black Sea, the Caucasus Cable System.
const ARABIAN_SEA = [
  [63.2, 22.6, 'under the Arabian Sea'], [60.2, 19.6], [56.2, 15.9], [51.5, 13.3, 'through the Gulf of Aden'],
  [47.0, 12.1], [43.6, 12.35, 'past Bab-el-Mandeb'], [42.2, 14.4, 'along the Red Sea'], [39.6, 18.8], [37.0, 22.8],
  [34.9, 26.4], [33.4, 28.4], [32.55, 29.8, 'across Egypt'], [32.3, 31.3], [30.2, 32.9, 'under the Mediterranean'],
  [26.6, 34.6], [24.1, 35.6, 'through Greece'], [23.7, 38.0, 'overland through Europe'], [22.9, 40.6], [23.3, 42.7],
  [26.3, 43.0], [28.2, 43.4, 'under the Black Sea'], [32.5, 43.3], [37.5, 42.9], [41.6, 42.15, 'across Georgia'],
  [44.8, 41.7, 'overland through Azerbaijan'], [47.3, 40.7], [49.87, 40.41],
]
const TO_MALAYSIA = [
  [70.8, 15.2], [73.6, 10.4], [76.8, 6.6, 'around the south of India'], [80.6, 5.0, 'past Sri Lanka'],
  [86.0, 5.4, 'across the Indian Ocean'], [92.0, 6.2], [95.6, 6.4, 'through the Strait of Malacca'], [98.4, 5.0],
  [100.2, 3.6], [101.3, 3.0, 'reaching the coast of Malaysia'], [101.69, 3.14],
]
const KARACHI = [67.0, 24.79, 'off the coast of Karachi']
const reverse = (pts) => {
  // A note describes the leg after its point, so it moves back by one when the route is reversed.
  const out = [...pts].reverse().map(([lon, lat]) => [lon, lat])
  let note
  const legs = pts.slice(0, -1).map((p) => (note = p[2] ?? note)).reverse()
  legs.forEach((n, i) => { if (n !== legs[i - 1]) out[i].push(n) })
  return out
}

const CABLES = {
  'karachi>baku': [KARACHI, ...ARABIAN_SEA],
  'karachi>kuala-lumpur': [KARACHI, [66.6, 22.4, 'under the Arabian Sea'], [68.2, 19.2], ...TO_MALAYSIA],
}
CABLES['baku>karachi'] = reverse(CABLES['karachi>baku'])
CABLES['kuala-lumpur>karachi'] = reverse(CABLES['karachi>kuala-lumpur'])
CABLES['baku>kuala-lumpur'] = [
  ...reverse(ARABIAN_SEA).slice(0, -1).map((p, i, all) => (i === all.length - 1 ? [p[0], p[1], 'under the Arabian Sea'] : p)),
  [63.5, 17.4], [67.2, 16.4], ...TO_MALAYSIA,
]
CABLES['kuala-lumpur>baku'] = reverse(CABLES['baku>kuala-lumpur'])

export const cableRoute = (from, to) => CABLES[`${from}>${to}`]
export const CABLE_PAIRS = [['karachi', 'baku'], ['karachi', 'kuala-lumpur'], ['baku', 'kuala-lumpur']]

const RAD = Math.PI / 180
export function kmBetween([lon1, lat1], [lon2, lat2]) {
  const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2
    + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(a))
}
export const kmAlong = (pts) => pts.slice(1).reduce((sum, p, i) => sum + kmBetween(pts[i], p), 0)
export const cityKm = (a, b) => kmBetween([a.lon, a.lat], [b.lon, b.lat])

// Shortest path through the links, measured on the map.
export function cityPath(fromId, toId) {
  const dist = new Map(CITIES.map((c) => [c.id, Infinity]))
  const prev = new Map()
  const open = new Set([fromId])
  dist.set(fromId, 0)
  while (open.size) {
    const here = [...open].reduce((a, b) => (dist.get(b) < dist.get(a) ? b : a))
    open.delete(here)
    if (here === toId) break
    for (const link of NATIONAL_LINKS) {
      if (!link.includes(here)) continue
      const next = link[0] === here ? link[1] : link[0]
      const d = dist.get(here) + cityKm(getCity(here), getCity(next))
      if (d < dist.get(next)) {
        dist.set(next, d)
        prev.set(next, here)
        open.add(next)
      }
    }
  }
  const path = [toId]
  while (path[0] !== fromId) path.unshift(prev.get(path[0]))
  return path
}
