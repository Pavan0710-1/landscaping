import { geometryFor } from './garden-data.js';
export function gardenPlan(state, stage = 2) {
  const { patio, trees, plants, waterX } = geometryFor(state);
  const x = (v) => 160 + v * 12,
    y = (v) => 117 + v * 12;
  const rect = (a, b, w, h, fill, extra = '') =>
    `<rect x="${x(a)}" y="${y(b)}" width="${w * 12}" height="${h * 12}" fill="${fill}" ${extra}/>`;
  const circle = (a, b, r, fill) =>
    `<circle cx="${x(a)}" cy="${y(b)}" r="${r * 12}" fill="${fill}"/>`;
  const built = stage > 0,
    living = stage > 1;
  const wall = { mediterranean: '#bab6a3', bush: '#807c62', modern: '#666a65' }[
    state.character
  ];
  const surface = { stone: '#dcd4bd', deck: '#bc9a73', gravel: '#cebf9f' }[
    state.surface
  ];
  const shade = { native: '#92996c', woodland: '#596f54', meadow: '#a39e71' }[
    state.plants
  ];
  return `<svg class="drawing" viewBox="0 0 320 238" role="img" aria-label="Garden plan, ${stage === 0 ? 'existing site' : stage === 1 ? 'construction' : 'completed design'}">
  <defs><pattern id="plan-grid" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M7 0H0V7" fill="none" stroke="#7f866e" stroke-width=".2"/></pattern></defs>
  <rect width="320" height="238" fill="#eae7d9"/><rect width="320" height="238" fill="url(#plan-grid)"/>
  <g stroke="#535d46" stroke-width=".7">${rect(-9, -7, 18, 14, '#d0c7af')}${rect(-9, -7, 18, 1.5, wall)}
  ${built ? rect(patio - 3.3, -4.8, 6.6, 5.8, surface) + Array.from({ length: 7 }, (_, i) => rect(patio - 1.1, 1.1 + i * 0.76, 2.2, 0.6, surface)).join('') + rect(-5.8, -6, 11.6, 1.25, '#8f8875') : ''}
  ${built ? Array.from({ length: 12 }, (_, i) => rect(patio - 3.1 + i * 0.54, -4.7, 0.04, 5.4, '#988c72')).join('') : ''}
  ${living ? plants.map(([a, b, r]) => circle(a, b, r, shade)).join('') : ''}
  ${(living ? trees : trees.slice(0, 1)).map(([a, b]) => `<g>${circle(a, b, 1.5, '#a2ab86')}${circle(a - 0.2, b + 0.12, 1.1, 'none')}<path d="M${x(a) - 6} ${y(b)}h12m-6-6v12"/></g>`).join('')}
  ${built && state.water === 'pool' ? rect(waterX - 1, -1.7, 2, 5, '#819e94') : built && state.water === 'bowl' ? circle(waterX, 1, 1, '#849b92') : ''}
  ${living && state.hosting !== 'open' ? rect(patio - 1.1, -2.6, 2.2, state.hosting === 'table' ? 0.95 : 1.8, '#917c60') : ''}
  ${living && state.kitchen !== 'none' ? rect(patio - 2.9, -4.3, state.kitchen === 'island' ? 4 : 2.4, 0.75, '#5c5e52') : ''}
  ${living && state.light !== 'sun' ? Array.from({ length: 5 }, (_, i) => circle(state.light === 'path' ? patio - 1.4 : i * 2.8 - 5.6, state.light === 'path' ? 1 + i : -5.2, 0.22, '#f9df82')).join('') : ''}</g>
  <g stroke="#4e5945" fill="none" stroke-width=".6"><path d="M52 212H268m-216-3v6m216-6v6M39 33v168m-3-168h6m-6 168h6"/><path d="M289 56V35l-3 7m3-7 3 7"/></g>
  <g fill="#404e3d" font-family="monospace" font-size="5"><text x="286" y="31">N</text><text x="135" y="223">CONCEPT PLAN</text></g></svg>`;
}
