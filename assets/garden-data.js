// Each rate is a fictional design allowance in AUD, for demonstration only.
export const designFields = [
  {
    key: 'layout',
    label: 'Garden layout',
    options: [
      ['court', 'Courtyard', 0],
      ['axis', 'Axial walk', 35],
      ['grove', 'Olive grove', 55],
    ],
  },
  {
    key: 'character',
    label: 'Garden style',
    options: [
      ['mediterranean', 'Mediterranean court', 0],
      ['bush', 'Australian woodland', 20],
      ['modern', 'Modern pavilion', 45],
    ],
  },
  {
    key: 'plants',
    label: 'Planting',
    options: [
      ['native', 'Native grasses', 70],
      ['woodland', 'Woodland layers', 110],
      ['meadow', 'Flowering drifts', 90],
    ],
  },
  {
    key: 'surface',
    label: 'Paving & decking',
    options: [
      ['stone', 'Honed limestone', 145],
      ['deck', 'Timber decking', 180],
      ['gravel', 'Crushed gravel', 65],
    ],
  },
  {
    key: 'light',
    label: 'Outdoor lighting',
    options: [
      ['sun', 'Daylight only', 0],
      ['path', 'Path lanterns', 2400],
      ['wash', 'Wall wash', 3800],
    ],
  },
  {
    key: 'water',
    label: 'Water feature',
    options: [
      ['pool', 'Reflecting pool', 8800],
      ['bowl', 'Stone basin', 2300],
      ['none', 'Dry garden', 0],
    ],
  },
  {
    key: 'kitchen',
    label: 'Outdoor kitchen',
    options: [
      ['none', 'No kitchen', 0],
      ['grill', 'Grill bench', 6200],
      ['island', 'Kitchen island', 12500],
    ],
  },
  {
    key: 'hosting',
    label: 'Entertainment area',
    options: [
      ['table', 'Dining terrace', 5400],
      ['lounge', 'Sunken lounge', 7600],
      ['open', 'Open terrace', 1900],
    ],
  },
  {
    key: 'care',
    label: 'Maintenance',
    options: [
      ['season', 'Seasonal visits', 0],
      ['low', 'Low intervention', -15],
      ['hands', 'Hands-on gardening', 20],
    ],
  },
];
export const stageNames = ['Site survey', 'Built form', 'Living garden'];
export const stageNotes = [
  'Read the existing ground, the tree canopy and the boundary walls.',
  'Set the terrace, lay the paths and give the garden a sheltered edge.',
  'Bring in layers of foliage, water and places to gather.',
];
export function readDesign(params = new URLSearchParams()) {
  const state = {};
  for (const field of designFields) {
    state[field.key] =
      field.options.find(([id]) => id === params.get(field.key))?.[0] ??
      field.options[0][0];
  }
  const size = Number(params.get('size') || 80);
  state.size = Math.min(
    240,
    Math.max(25, Math.round(Number.isFinite(size) ? size : 80)),
  );
  return state;
}
export function selectedOption(field, state) {
  return field.options.find(([id]) => id === state[field.key]);
}
export function budget(state) {
  const rateKeys = ['layout', 'character', 'plants', 'surface', 'care'];
  let perMetre = 110;
  let fixed = 4500;
  for (const field of designFields) {
    const value = selectedOption(field, state)[2];
    if (rateKeys.includes(field.key)) perMetre += value;
    else fixed += value;
  }
  const mid = fixed + state.size * perMetre;
  const currency = (n) =>
    '$' + (Math.round(n / 1000) * 1000).toLocaleString('en-AU');
  return currency(mid * 0.8) + ' – ' + currency(mid * 1.25);
}
// World coordinates in metres, shared by the plan drawing and perspective scene.
export function geometryFor(s) {
  const patio = s.layout === 'court' ? -2.4 : s.layout === 'axis' ? 0 : 2.8;
  const trees =
    s.layout === 'grove'
      ? [
          [-7, -4],
          [-7, 1],
          [-6, 6],
          [6, -3],
          [7, 4],
        ]
      : [
          [-7, -3],
          [6, -4],
          [7, 4],
        ];
  const plants = [];
  const count = s.care === 'low' ? 28 : s.care === 'hands' ? 64 : 47;
  for (let i = 0; i < count; i++) {
    const edge = i % 3,
      offset = ((i * 73) % 101) / 100,
      other = ((i * 37) % 79) / 79;
    const x =
      edge === 0
        ? -8.1 + other * 2.1
        : edge === 1
          ? 8.3 - other * 1.9
          : -7.5 + offset * 15;
    const z = edge === 2 ? 6.9 - other * 1.1 : -5 + offset * 10;
    plants.push([x, z, 0.55 + other * 0.65]);
  }
  return { patio, trees, plants, waterX: patio > 1 ? -3.1 : 4.1 };
}

// Versioned, non-personal handoff for a future PAVANP Studio integration.
export function designBrief(state) {
  return {
    schemaVersion: 1,
    studio: 'VERDANT',
    demo: true,
    areaM2: state.size,
    selections: Object.fromEntries(
      designFields.map((field) => [field.key, selectedOption(field, state)[1]]),
    ),
    illustrativeBudget: { currency: 'AUD', range: budget(state) },
  };
}
