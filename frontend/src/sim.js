import { COUNTRIES, GATEWAY_STATION_ID, cityOf, getCity, getStation, isAbroad } from './data/network.js'
import { cableRoute, cityKm, cityPath, kmAlong } from './data/routes.js'
import { goTo, store } from './store.js'
import { playCanary, playPowerDown, playTick } from './sound.js'

// Seconds from the start of an ending. The scene and the sounds share these moments.
export const TIMES = {
  caught: { touch: 1.1, sing: 1.45 },
  lost: { files: 0.3, power: 2.7 },
}
export const REVEAL = { caught: 2.4, lost: 3.6 }
export const ENDING = { caught: 6.2, lost: 6.6 }

const names = (ids) => ids.map((id) => getCity(id).name)
const inList = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)

const stage = (kind, seconds, view, title, text, extra = {}) => ({ kind, seconds, view, title, text, ...extra })
const roomView = (s) => ({ level: 'room', stationId: s.id, cityId: s.cityId })
const cityView = (c) => ({ level: 'city', cityId: c.id })

const targetStage = (dst, seconds) => stage('target', seconds, roomView(dst), 'The target',
  `It comes out of the wall socket at ${dst.name} and heads for the computer.`)

// Works out every stage of an attack from one computer to another.
export function buildStages(sourceId, targetId) {
  const src = getStation(sourceId)
  const dst = getStation(targetId)
  const from = cityOf(sourceId)
  const to = cityOf(targetId)
  const stages = [stage('leave', 2.1, roomView(src), 'Leaving the room',
    `The packet leaves the computer at ${src.name} and slips into the wall socket.`)]

  if (from.id === to.id) {
    stages.push(stage('city-through', 3.6, cityView(from), 'Local exchange',
      `Both computers are in ${from.name}, so the packet only goes through the city exchange and back out.`))
    return [...stages, targetStage(dst, 2.2)]
  }

  const abroad = isAbroad(from) || isAbroad(to)
  if (!abroad) {
    const path = cityPath(from.id, to.id)
    const via = path.slice(1, -1)
    return [...stages,
      stage('city-out', 2.2, cityView(from), 'Local exchange', `It follows the street cable to the ${from.name} exchange.`),
      stage('backbone', 3.1, { level: 'pakistan' }, 'National backbone',
        via.length ? `It crosses the country from city to city, through ${inList(names(via))}.` : `It takes the direct cable from ${from.name} to ${to.name}.`, { path }),
      stage('city-in', 2.1, cityView(to), 'Destination exchange', `It drops into the ${to.name} exchange and heads for ${dst.name}.`),
      targetStage(dst, 2.1),
    ]
  }

  // Cables abroad start and end at the Karachi landing station.
  const homeSide = (city) => (isAbroad(city) ? city.id : 'karachi')
  const route = cableRoute(homeSide(from), homeSide(to))
  const km = kmAlong(route)
  const fromKarachi = from.id === 'karachi'
  const toKarachi = to.id === 'karachi'

  if (!(fromKarachi && src.id === GATEWAY_STATION_ID)) {
    stages.push(stage('city-out', 2, cityView(from), 'Local exchange',
      fromKarachi ? 'It goes through the Karachi exchange and on to the Korangi landing station.'
        : `It follows the street cable to the ${from.name} exchange.`, { gateway: fromKarachi }))
  }
  if (!isAbroad(from)) {
    if (!fromKarachi) {
      stages.push(stage('backbone', 2.8, { level: 'pakistan' }, 'To the gateway',
        'It crosses Pakistan to Karachi, where the undersea cables come ashore.', { path: cityPath(from.id, 'karachi') }))
    }
    stages.push(stage('sea-out', 4, { level: 'coast' }, 'Into the sea',
      'From the Korangi landing station, a thick armoured cable takes it down the beach and under the water.'))
  }
  stages.push(stage('globe', 6, { level: 'world' }, 'Across the world',
    `It races along the cable to ${isAbroad(to) ? `${to.name}, ${COUNTRIES[to.country].name}` : 'Karachi'}.`, { route, km }))
  if (!isAbroad(to)) {
    stages.push(stage('sea-in', 3.2, { level: 'coast' }, 'Landing', 'It climbs out of the sea at Karachi and reaches the Korangi landing station.'))
    if (!toKarachi) {
      stages.push(stage('backbone', 2.8, { level: 'pakistan' }, 'National backbone',
        `It crosses Pakistan from Karachi to ${to.name}.`, { path: cityPath('karachi', to.id) }))
    }
  }
  if (!(toKarachi && dst.id === GATEWAY_STATION_ID)) {
    stages.push(stage('city-in', 2.1, cityView(to), isAbroad(to) ? 'Landing' : 'Destination exchange',
      toKarachi ? `It leaves the landing station, passes the exchange and heads for ${dst.name}.`
        : `It enters the ${to.name} exchange and heads for ${dst.name}.`, { gateway: toKarachi }))
  }
  return [...stages, targetStage(dst, 2.2)]
}

// A real alert only tells us an IP address, so the story starts at the Lahore exchange, not at a guessed place.
function liveStages() {
  const dst = getStation('rrta-office')
  return [
    stage('city-in', 2.6, cityView(cityOf(dst.id)), 'Arriving in Lahore', 'A connection reaches the Lahore exchange. The server knows its IP address, not its city.'),
    targetStage(dst, 2.2),
  ]
}

export function startAttack(sourceId, targetId, { alert = null, live = false, speed = 1 } = {}) {
  if (!live) Object.assign(store, { sourceId, targetId })
  const stages = live ? liveStages() : buildStages(sourceId, targetId)
  store.attack = {
    key: Date.now(),
    sourceId: live ? null : sourceId,
    targetId: live ? 'rrta-office' : targetId,
    stages, index: 0, t: 0, phase: 'travel', endingT: 0,
    paused: false, speed, outcome: null, revealed: false, alert, live,
    straightKm: live ? null : Math.round(cityKm(cityOf(sourceId), cityOf(targetId))),
    crossesBorder: !live && cityOf(sourceId).country !== cityOf(targetId).country,
  }
  goTo(stages[0].view)
  playTick()
}

function reveal(a) {
  a.revealed = true
  store.results = { ...store.results, [a.targetId]: a.outcome }
  store.score[a.outcome] += 1
}

function beginEnding(a) {
  a.index = a.stages.length - 1
  a.t = 1
  a.phase = 'ending'
  a.endingT = 0
  a.outcome = getStation(a.targetId).isCanary ? 'caught' : 'lost'
}

// Moves the attack forward. Called once per frame.
export function advance(dt) {
  const a = store.attack
  if (!a || a.paused || a.phase === 'done') return
  const step = dt * a.speed
  if (a.phase === 'travel') {
    a.t += step / a.stages[a.index].seconds
    if (a.t < 1) return
    if (a.index === a.stages.length - 1) {
      beginEnding(a)
      return
    }
    a.index += 1
    a.t = 0
    goTo(a.stages[a.index].view)
    playTick()
    return
  }
  const before = a.endingT
  a.endingT += step
  const sound = a.outcome === 'caught' ? TIMES.caught.sing : TIMES.lost.power
  if (before < sound && a.endingT >= sound) (a.outcome === 'caught' ? playCanary : playPowerDown)()
  if (!a.revealed && a.endingT >= REVEAL[a.outcome]) reveal(a)
  if (a.endingT >= ENDING[a.outcome]) a.phase = 'done'
}

// Jumps to the ending. The ending itself still plays, because it is the point.
export function skipToEnd() {
  const a = store.attack
  if (!a || a.phase !== 'travel') return
  beginEnding(a)
  a.paused = false
  goTo(a.stages[a.index].view)
}

export function closeAttack() {
  store.attack = null
}

export function resetAll() {
  store.attack = null
  store.tour = null
  store.results = {}
  store.score = { caught: 0, lost: 0 }
  goTo({ level: 'pakistan' })
}

// The opposite kind of target, so the visitor can compare. Stays in the same city when it can.
export function oppositeTarget(targetId, sourceId) {
  const now = getStation(targetId)
  const wanted = !now.isCanary
  const favourite = wanted ? ['rrta-office', 'abdulrafays-mansion'] : ['butt-house', 'tahas-mansion']
  const near = cityOf(targetId).stations.filter((s) => s.isCanary === wanted).map((s) => s.id)
  return [...favourite.filter((id) => near.includes(id)), ...near, ...favourite].find((id) => id !== sourceId)
}

const NUMBER = new Intl.NumberFormat('en')
export const km = (n) => `${NUMBER.format(Math.round(n))} km`
