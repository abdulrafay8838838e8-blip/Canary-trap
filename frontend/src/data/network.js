// Every place on the site. Room and building shapes live in src/scene.
const place = (id, name, ip, isCanary, cityPos, house, room, description) => ({
  id, name, ip, isCanary, cityPos, house, room, description,
})
const landmark = (id, name, local, type, pos) => ({ id, name, local, type, pos })

export const COUNTRIES = {
  pakistan: { name: 'Pakistan', local: 'پاکستان', utcOffset: 5 },
  azerbaijan: { name: 'Azerbaijan', local: 'Azərbaycan', utcOffset: 4 },
  malaysia: { name: 'Malaysia', local: 'Malaysia', utcOffset: 8 },
}

// Direct cable links between Pakistani cities. The packet takes the shortest path through them.
export const NATIONAL_LINKS = [
  ['islamabad', 'peshawar'],
  ['islamabad', 'gilgit'],
  ['islamabad', 'lahore'],
  ['islamabad', 'faisalabad'],
  ['lahore', 'faisalabad'],
  ['faisalabad', 'multan'],
  ['multan', 'quetta'],
  ['multan', 'karachi'],
  ['quetta', 'karachi'],
  ['gilgit', 'hunza'],
  ['multan', 'haroonabad'],
  ['haroonabad', 'lahore'],
]

export const GATEWAY_STATION_ID = 'korangi-vault'

const cities = [
  {
    id: 'lahore', name: 'Lahore', local: 'لاہور', country: 'pakistan', region: 'Punjab',
    mapPos: [10.2, -3.0], board: [30, 24], ixpPos: [0.2, -0.8],
    blurb: 'Old walls, wide roads and nine computers. Only three have a canary.',
    landmarks: [
      landmark('minar', 'Minar-e-Pakistan', 'مینارِ پاکستان', 'minar', [-2.2, -3.8]),
      landmark('badshahi', 'Badshahi Mosque', 'بادشاہی مسجد', 'badshahi', [-6.4, -3.4]),
    ],
    stations: [
      place('rrta-office', 'RRTA Office', '192.168.1.20', true, [5.6, -3.2], 'rrta', 'soc',
        'The office that runs the real vault. Its canary listens day and night.'),
      place('patchup-gc-hq', 'Patchup GC HQ', '10.20.1.14', false, [-4.8, 3.4], 'hq', 'hq',
        'The group chat has a headquarters, three monitors and no protection at all.'),
      place('gulberg-studio', 'Gulberg Tech Studio', '10.20.1.29', false, [4.8, 3.6], 'studio', 'studio',
        'A design studio with good lamps, big ideas and an unguarded computer.'),
      place('tahas-mansion', "Taha's Mansion", '10.20.2.11', false, [-11.5, 3.4], 'taha', 'taha',
        'White cubes, a pool and an ultrawide monitor. Nobody is watching the files.'),
      place('rayans-mansion', "Rayan's Mansion", '10.20.2.12', false, [-11.5, 8.6], 'rayan', 'rayan',
        'A red-brick kothi with a library. The old family house has a canary. This one does not.'),
      place('alis-mansion', "Ali's Mansion", '10.20.2.13', false, [-4.8, 8.8], 'ali', 'ali',
        'Three storeys, a roof terrace and a projector. The computer is on its own.'),
      place('abdulrafays-mansion', "Abdulrafay's Mansion", '10.20.2.14', true, [11.5, -3.2], 'abdulrafay', 'abdulrafay',
        'Columns, a dome and a proper home lab, with the canary in the middle of it.'),
      place('mateens-mansion', "Mateen's Mansion", '10.20.2.15', true, [11.5, 3.6], 'mateen', 'mateen',
        'A quiet courtyard house around one big tree. The canary sits by the window.'),
      place('butt-house', 'Butt House', '10.20.2.16', false, [4.8, 8.8], 'butt', 'butt',
        'The gate is open, the tandoor is hot, and so is the unlocked computer in the corner.'),
    ],
  },
  {
    id: 'islamabad', name: 'Islamabad', local: 'اسلام آباد', country: 'pakistan', region: 'Federal Capital',
    mapPos: [7.35, -7.7], board: [22, 17], ixpPos: [0, -0.8],
    blurb: 'Straight avenues under the Margalla Hills.',
    landmarks: [
      landmark('faisal-mosque', 'Faisal Mosque', 'فیصل مسجد', 'faisal', [-3.2, -4.0]),
      landmark('pak-monument', 'Pakistan Monument', 'یادگارِ پاکستان', 'monument', [4.6, -3.8]),
    ],
    stations: [
      place('baigys-home', "Baigy's Home", '10.10.2.14', false, [-5.4, 3.2], 'bungalow', 'home',
        'A study PC in F-10. Handy for homework, and wide open.'),
      place('nadeys-hostel', "Nadey's Hostel", '10.10.2.19', false, [0.2, 3.8], 'hostel', 'hostel',
        'One bed, one desk, and Wi-Fi shared with the whole floor.'),
      place('f7-cyber-cell', 'F-7 Cyber Cell', '10.10.2.50', true, [5.6, 3.0], 'cell', 'soc',
        'A small team that watches for threats, with a canary to help.'),
    ],
  },
  {
    id: 'karachi', name: 'Karachi', local: 'کراچی', country: 'pakistan', region: 'Sindh',
    mapPos: [-5.25, 11.75], board: [22, 18], ixpPos: [0, -0.6],
    blurb: 'The port where Pakistan’s undersea cables come ashore.',
    landmarks: [
      landmark('mazar-quaid', 'Mazar-e-Quaid', 'مزارِ قائد', 'mazar', [-3.0, -3.8]),
      landmark('teen-talwar', 'Teen Talwar', 'تین تلوار', 'talwar', [4.4, -3.6]),
    ],
    stations: [
      place('clifton-house', 'Clifton Trading House', '10.30.4.11', false, [-4.8, 3.4], 'trading', 'trading',
        'A sea-view trading desk. Fast deals, no alarm.'),
      place('korangi-vault', 'Korangi Subsea Vault', '10.30.4.88', true, [4.8, 3.4], 'landing', 'landing',
        'The landing station. Every packet going abroad passes this canary.'),
    ],
  },
  {
    id: 'peshawar', name: 'Peshawar', local: 'پشاور', country: 'pakistan', region: 'Khyber Pakhtunkhwa',
    mapPos: [4.2, -8.35], board: [21, 16], ixpPos: [0.4, -0.8],
    blurb: 'The old gateway to the Khyber Pass.',
    landmarks: [landmark('bab-e-khyber', 'Bab-e-Khyber', 'بابِ خیبر', 'khyber', [-3.2, -3.8])],
    stations: [
      place('univ-town-home', 'University Town Residence', '10.40.1.22', false, [-4.4, 3.4], 'bungalow2', 'home',
        'A home desktop with years of family photos and no guard.'),
      place('hayatabad-noc', 'Hayatabad Defense NOC', '10.40.1.90', true, [4.8, 3.4], 'noc', 'soc',
        'Keeps the regional network running, with a canary on the roof.'),
    ],
  },
  {
    id: 'quetta', name: 'Quetta', local: 'کوئٹہ', country: 'pakistan', region: 'Balochistan',
    mapPos: [-5.25, 0.0], board: [21, 16], ixpPos: [0.4, -0.8],
    blurb: 'A high, dry valley ringed by bare mountains.',
    landmarks: [landmark('quetta-clock', 'Quetta Clock Tower', 'کوئٹہ گھنٹہ گھر', 'clock', [-2.8, -3.8])],
    stations: [
      place('jinnah-town-home', 'Jinnah Town Home', '10.50.3.17', false, [-3.6, 3.4], 'stonehouse', 'home',
        'A family PC beside a gas heater. Nobody has thought about security.'),
    ],
  },
  {
    id: 'multan', name: 'Multan', local: 'ملتان', country: 'pakistan', region: 'South Punjab',
    mapPos: [4.2, 0.0], board: [21, 16], ixpPos: [0.4, -0.8],
    blurb: 'City of saints, blue tiles and very good halwa.',
    landmarks: [landmark('rukn-e-alam', 'Shah Rukn-e-Alam Tomb', 'مزار شاہ رکنِ عالم', 'rukn', [-2.8, -3.8])],
    stations: [
      place('cantt-logistics', 'Cantt Logistics Office', '10.60.2.31', false, [3.8, 3.4], 'depot', 'office',
        'Trucks in, trucks out. The dispatch PC is never locked.'),
      place('seraiki-house', 'Seraiki House', '10.60.2.44', true, [-5.2, 3.4], 'haveli', 'seraiki',
        'A blue-tiled haveli with a jharokha, a swing and a canary.'),
    ],
  },
  {
    id: 'faisalabad', name: 'Faisalabad', local: 'فیصل آباد', country: 'pakistan', region: 'Central Punjab',
    mapPos: [7.55, -2.65], board: [21, 16], ixpPos: [0.4, -0.8],
    blurb: 'Eight bazaars around one clock tower, and a lot of cloth.',
    landmarks: [landmark('ghanta-ghar', 'Ghanta Ghar Clock Tower', 'گھنٹہ گھر', 'ghanta', [-2.8, -3.8])],
    stations: [
      place('dground-textile', 'D-Ground Textile Vault', '10.70.5.44', true, [3.8, 3.4], 'mill', 'textile',
        'Orders for half the city’s cloth, with a canary among the rolls.'),
    ],
  },
  {
    id: 'gilgit', name: 'Gilgit', local: 'گلگت', country: 'pakistan', region: 'Gilgit-Baltistan',
    mapPos: [10.1, -12.5], board: [21, 16], ixpPos: [0.6, -0.8],
    blurb: 'Where three great mountain ranges meet.',
    landmarks: [landmark('karakoram-peaks', 'Karakoram Ridge', 'قراقرم', 'ridge', [-2.6, -3.8])],
    stations: [
      place('jutial-lodge', 'Jutial Mountain Lodge', '10.80.1.9', false, [3.4, 3.4], 'lodge', 'lodge',
        'A trekkers’ lodge. The booking PC is as open as the front door.'),
    ],
  },
  {
    id: 'hunza', name: 'Hunza', local: 'ہنزہ', country: 'pakistan', region: 'Gilgit-Baltistan',
    mapPos: [10.8, -13.5], board: [30, 24], ixpPos: [0.6, 0.6],
    blurb: 'Blossom, terraces and a turquoise lake under Rakaposhi.',
    landmarks: [
      landmark('baltit-fort', 'Baltit Fort', 'بلتت قلعہ', 'baltit', [-6.2, -4.6]),
      landmark('rakaposhi', 'Rakaposhi', 'راکاپوشی', 'rakaposhi', [0.6, -10.2]),
      landmark('attabad-lake', 'Attabad Lake', 'عطا آباد جھیل', 'attabad', [9.4, 3.6]),
      landmark('passu-cones', 'Passu Cones', 'پسو کونز', 'passu', [9.6, -7.6]),
      landmark('hussaini-bridge', 'Hussaini Suspension Bridge', 'حسینی پل', 'hussaini', [6.0, 9.2]),
    ],
    stations: [
      place('patchup-hunza-inn', "Patchup GC's Hunza Inn", '10.81.1.10', false, [-3.4, 4.4], 'inn', 'inn',
        'Warm windows, a fireplace and a front desk PC that trusts everyone.'),
      place('baltit-archive', 'Baltit Fort Archive', '10.81.1.20', true, [-8.0, -0.8], 'archive', 'archive',
        'Centuries of records in a stone room, watched by a canary.'),
      place('attabad-boathouse', 'Attabad Lake Boathouse', '10.81.1.30', false, [5.4, 2.4], 'boathouse', 'boathouse',
        'Tickets for the painted boats. The till PC has no lock.'),
      place('blossom-cafe', 'Karimabad Blossom Café', '10.81.1.40', false, [-10.2, 5.8], 'cafe', 'cafe',
        'Apricot cake, public Wi-Fi and an open laptop on the counter.'),
      place('passu-basecamp', 'Passu Cones Base Camp', '10.81.1.50', false, [5.4, -4.2], 'basecamp', 'basecamp',
        'A weather station and one tough laptop in a tent.'),
    ],
  },
  {
    id: 'haroonabad', name: 'Haroonabad', local: 'ہارون آباد', country: 'pakistan', region: 'South Punjab',
    mapPos: [7.6, 1.3], board: [22, 17], ixpPos: [0.4, -0.8],
    blurb: 'Cotton, wheat and a canal at the edge of the Cholistan desert.',
    landmarks: [landmark('canal-mosque', 'Bazaar Mosque', 'بازار مسجد', 'smallmosque', [-3.4, -3.8])],
    stations: [
      place('rayans-hometown', "Rayan's Hometown House", '10.90.1.12', true, [-5.2, 3.4], 'village', 'village',
        'Rayan’s big Lahore mansion has no canary. The old family house does.'),
      place('grain-market', 'Grain Market Office', '10.90.1.30', false, [4.6, 3.2], 'grain', 'grain',
        'Sacks of wheat, thick ledgers and a dusty, trusting PC.'),
    ],
  },
  {
    id: 'baku', name: 'Baku', local: 'Bakı', country: 'azerbaijan', region: 'Azerbaijan',
    lat: 40.41, lon: 49.87, board: [30, 24], ixpPos: [0.2, -0.8],
    blurb: 'The windy city on the Caspian Sea.',
    landmarks: [
      landmark('flame-towers', 'Flame Towers', 'Alov Qüllələri', 'flame', [-8.4, -6.0]),
      landmark('maiden-tower', 'Maiden Tower', 'Qız Qalası', 'maiden', [-2.0, -4.8]),
      landmark('heydar-aliyev', 'Heydar Aliyev Center', 'Heydər Əliyev Mərkəzi', 'heydar', [7.6, -5.4]),
    ],
    stations: [
      place('shariqs-dorm', "Shariq's Dorm", '10.100.1.21', false, [-4.6, 3.2], 'dormBaku', 'dormBaku',
        'A student room near the boulevard, 2,400 km from Lahore, with no canary.'),
    ],
  },
  {
    id: 'kuala-lumpur', name: 'Kuala Lumpur', local: 'Kuala Lumpur', country: 'malaysia', region: 'Malaysia',
    lat: 3.14, lon: 101.69, board: [30, 24], ixpPos: [0.2, -0.8],
    blurb: 'Twin towers, warm rain and a monorail.',
    landmarks: [
      landmark('petronas', 'Petronas Twin Towers', 'Menara Berkembar Petronas', 'petronas', [0.4, -6.4]),
      landmark('kl-tower', 'KL Tower', 'Menara Kuala Lumpur', 'kltower', [-7.0, -5.4]),
      landmark('merdeka-118', 'Merdeka 118', 'Merdeka 118', 'merdeka', [7.8, -5.8]),
    ],
    stations: [
      place('hussains-dorm', "Hussain's Dorm", '10.110.1.21', true, [5.0, 3.4], 'dormKl', 'dormKl',
        'A high-rise student room with a ceiling fan and a canary by the desk.'),
    ],
  },
]

export const CITIES = cities.map((c) => ({
  ...c,
  lat: c.lat ?? 30.2 - c.mapPos[1] / 2.2,
  lon: c.lon ?? 69.5 + c.mapPos[0] / 2.1,
  stations: c.stations.map((s) => ({ ...s, cityId: c.id })),
}))
export const ALL_STATIONS = CITIES.flatMap((c) => c.stations)

const cityIndex = new Map(CITIES.map((c) => [c.id, c]))
const stationIndex = new Map(ALL_STATIONS.map((s) => [s.id, s]))

export const getCity = (id) => cityIndex.get(id)
export const getStation = (id) => stationIndex.get(id)
export const cityOf = (stationId) => getCity(getStation(stationId).cityId)
export const countryOf = (stationId) => COUNTRIES[cityOf(stationId).country]
export const isAbroad = (city) => city.country !== 'pakistan'
