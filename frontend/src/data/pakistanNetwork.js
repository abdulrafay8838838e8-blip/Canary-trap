export const PAKISTAN_BORDER = [
  [-5.25, 11.75], // Karachi Coast
  [-8.6, 11.2],   // Makran / Gwadar Coast
  [-13.5, 10.6],  // Jiwani
  [-12.8, 5.5],   // Balochistan West
  [-11.2, 2.2],   // Taftan
  [-7.5, 1.5],    // Chagai
  [-5.5, -0.4],   // Quetta / Chaman
  [-2.2, -2.8],   // Zhob
  [1.2, -5.5],    // Waziristan
  [3.6, -8.4],    // Khyber / Peshawar
  [5.4, -10.8],   // Chitral
  [8.8, -13.6],   // Hunza / Khunjerab
  [12.2, -12.4],  // Gilgit-Baltistan East
  [11.4, -9.2],   // Skardu / Kashmir Line
  [9.2, -7.2],    // Muzaffarabad / Islamabad North
  [10.8, -3.2],   // Lahore / Wagah
  [8.4, 1.8],     // Bahawalpur
  [4.8, 6.2],     // Cholistan / Sukkur East
  [3.2, 10.5],    // Tharparkar
  [-1.5, 12.1],   // Indus Delta
]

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
]

export const CITIES = [
  {
    id: 'lahore',
    name: 'Lahore',
    region: 'Punjab',
    mapPos: [10.2, -3.0],
    landmarks: [
      { id: 'minar', name: 'Minar-e-Pakistan', type: 'minar', pos: [-2.2, -3.8] },
      { id: 'badshahi', name: 'Badshahi Mosque', type: 'mosque', pos: [-6.4, -3.4] },
    ],
    ixpPos: [0.2, -0.8],
    stations: [
      {
        id: 'rrta-office',
        name: 'RRTA Office',
        cityId: 'lahore',
        ip: '192.168.1.20',
        isCanary: true,
        roomStyle: 'soc',
        cityPos: [5.6, -3.2],
        description: 'Canary-Trap protected SOC & encrypted vault server room.',
      },
      {
        id: 'patchup-gc-hq',
        name: 'Patchup GC HQ',
        cityId: 'lahore',
        ip: '10.20.1.14',
        isCanary: false,
        roomStyle: 'hq',
        cityPos: [-4.8, 3.4],
        description: 'Squad command room with multi-monitor rigs (Unprotected Simple PC).',
      },
      {
        id: 'gulberg-studio',
        name: 'Gulberg Tech Studio',
        cityId: 'lahore',
        ip: '10.20.1.29',
        isCanary: false,
        roomStyle: 'office',
        cityPos: [4.8, 3.6],
        description: 'Commercial creative studio workstation (Unprotected Simple PC).',
      },
    ],
  },
  {
    id: 'islamabad',
    name: 'Islamabad',
    region: 'Federal Capital',
    mapPos: [7.35, -7.7],
    landmarks: [
      { id: 'faisal-mosque', name: 'Faisal Mosque', type: 'faisal', pos: [-3.2, -4.0] },
      { id: 'pak-monument', name: 'Pakistan Monument', type: 'monument', pos: [4.6, -3.8] },
    ],
    ixpPos: [0.0, -0.8],
    stations: [
      {
        id: 'baigys-home',
        name: "Baigy's Home",
        cityId: 'islamabad',
        ip: '10.10.2.14',
        isCanary: false,
        roomStyle: 'home',
        cityPos: [-5.4, 3.2],
        description: 'Residential study PC in F-10 Islamabad (Unprotected Simple PC).',
      },
      {
        id: 'nadeys-hostel',
        name: "Nadey's Hostel",
        cityId: 'islamabad',
        ip: '10.10.2.19',
        isCanary: false,
        roomStyle: 'hostel',
        cityPos: [0.2, 3.8],
        description: 'Student hostel room with shared Wi-Fi router & desk PC (Unprotected Simple PC).',
      },
      {
        id: 'f7-cyber-cell',
        name: 'F-7 Cyber Cell',
        cityId: 'islamabad',
        ip: '10.10.2.50',
        isCanary: true,
        roomStyle: 'soc',
        cityPos: [5.6, 3.0],
        description: 'Federal threat monitoring outpost armed with Canary-Trap decoys.',
      },
    ],
  },
  {
    id: 'karachi',
    name: 'Karachi',
    region: 'Sindh',
    mapPos: [-5.25, 11.75],
    landmarks: [
      { id: 'mazar-quaid', name: 'Mazar-e-Quaid', type: 'mausoleum', pos: [-3.0, -3.8] },
      { id: 'teen-talwar', name: 'Teen Talwar', type: 'talwar', pos: [4.4, -3.6] },
    ],
    ixpPos: [0.0, -0.6],
    stations: [
      {
        id: 'clifton-house',
        name: 'Clifton Trading House',
        cityId: 'karachi',
        ip: '10.30.4.11',
        isCanary: false,
        roomStyle: 'office',
        cityPos: [-4.8, 3.4],
        description: 'Brokerage terminal without Canary-Trap deception (Unprotected Simple PC).',
      },
      {
        id: 'korangi-vault',
        name: 'Korangi Subsea Vault',
        cityId: 'karachi',
        ip: '10.30.4.88',
        isCanary: true,
        roomStyle: 'soc',
        cityPos: [4.8, 3.4],
        description: 'Coastal cable landing station protected by Canary-Trap.',
      },
    ],
  },
  {
    id: 'peshawar',
    name: 'Peshawar',
    region: 'Khyber Pakhtunkhwa',
    mapPos: [4.2, -8.35],
    landmarks: [
      { id: 'bab-e-khyber', name: 'Bab-e-Khyber', type: 'arch', pos: [-3.2, -3.8] },
    ],
    ixpPos: [0.4, -0.8],
    stations: [
      {
        id: 'univ-town-home',
        name: 'University Town Residence',
        cityId: 'peshawar',
        ip: '10.40.1.22',
        isCanary: false,
        roomStyle: 'home',
        cityPos: [-4.4, 3.4],
        description: 'Home desktop workstation (Unprotected Simple PC).',
      },
      {
        id: 'hayatabad-noc',
        name: 'Hayatabad Defense NOC',
        cityId: 'peshawar',
        ip: '10.40.1.90',
        isCanary: true,
        roomStyle: 'soc',
        cityPos: [4.8, 3.4],
        description: 'Regional network operations vault armed with Canary-Trap.',
      },
    ],
  },
  {
    id: 'quetta',
    name: 'Quetta',
    region: 'Balochistan',
    mapPos: [-5.25, 0.0],
    landmarks: [
      { id: 'quetta-clock', name: 'Quetta Clock Tower', type: 'clocktower', pos: [-2.8, -3.8] },
    ],
    ixpPos: [0.4, -0.8],
    stations: [
      {
        id: 'jinnah-town-home',
        name: 'Jinnah Town Home',
        cityId: 'quetta',
        ip: '10.50.3.17',
        isCanary: false,
        roomStyle: 'home',
        cityPos: [-3.6, 3.4],
        description: 'Private residence desktop PC (Unprotected Simple PC).',
      },
    ],
  },
  {
    id: 'multan',
    name: 'Multan',
    region: 'South Punjab',
    mapPos: [4.2, 0.0],
    landmarks: [
      { id: 'rukn-e-alam', name: 'Shah Rukn-e-Alam Tomb', type: 'mausoleum', pos: [-2.8, -3.8] },
    ],
    ixpPos: [0.4, -0.8],
    stations: [
      {
        id: 'cantt-logistics',
        name: 'Cantt Logistics Office',
        cityId: 'multan',
        ip: '10.60.2.31',
        isCanary: false,
        roomStyle: 'office',
        cityPos: [3.8, 3.4],
        description: 'Dispatch office workstation (Unprotected Simple PC).',
      },
    ],
  },
  {
    id: 'faisalabad',
    name: 'Faisalabad',
    region: 'Central Punjab',
    mapPos: [7.55, -2.65],
    landmarks: [
      { id: 'ghanta-ghar', name: 'Ghanta Ghar Clock Tower', type: 'clocktower', pos: [-2.8, -3.8] },
    ],
    ixpPos: [0.4, -0.8],
    stations: [
      {
        id: 'dground-textile',
        name: 'D-Ground Textile Vault',
        cityId: 'faisalabad',
        ip: '10.70.5.44',
        isCanary: true,
        roomStyle: 'soc',
        cityPos: [3.8, 3.4],
        description: 'Enterprise ERP server room protected by Canary-Trap.',
      },
    ],
  },
  {
    id: 'gilgit',
    name: 'Gilgit',
    region: 'Gilgit-Baltistan',
    mapPos: [10.1, -12.5],
    landmarks: [
      { id: 'karakoram-peaks', name: 'Karakoram Ridge', type: 'mountain', pos: [-2.6, -3.8] },
    ],
    ixpPos: [0.6, -0.8],
    stations: [
      {
        id: 'jutial-lodge',
        name: 'Jutial Mountain Lodge',
        cityId: 'gilgit',
        ip: '10.80.1.9',
        isCanary: false,
        roomStyle: 'hostel',
        cityPos: [3.4, 3.4],
        description: 'Remote lodge workstation (Unprotected Simple PC).',
      },
    ],
  },
]

export const ALL_STATIONS = CITIES.flatMap((city) =>
  city.stations.map((st) => ({
    ...st,
    cityName: city.name,
  }))
)

export function getCityById(cityId) {
  return CITIES.find((c) => c.id === cityId) || CITIES[0]
}

export function getStationById(stationId) {
  return ALL_STATIONS.find((s) => s.id === stationId) || ALL_STATIONS[0]
}
