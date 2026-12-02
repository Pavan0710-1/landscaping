import {
  designFields,
  readDesign,
  stageNames,
  stageNotes,
  budget,
} from '../public/assets/garden-data.js';
import { gardenPlan } from '../public/assets/garden-plan.js';

export const plates = [
  {
    image: 'pavilion',
    title: 'The Pavilion Garden',
    place: 'Melbourne, Victoria',
  },
  { image: 'coastal', title: 'Salt & Stone', place: 'Mornington Peninsula' },
  { image: 'country', title: 'Field Notes', place: 'Macedon Ranges' },
];
export const caseNotes = {
  'salt-and-stone': [
    'Design for the lee of a coastal wind.',
    'A slightly sunken seat sits behind a belt of salt-tolerant grasses. A broad limestone walk narrows as it leaves the house, giving the planting more room near the boundary.',
    'Coastal rosemary · tussock grass',
    'Pale limestone · compacted gravel',
  ],
  'the-courtyard': [
    'Bring a canopy into a small footprint.',
    'A central maple gives the terrace a ceiling of leaves. A single change of paving marks the threshold from house to garden, with ferns softening the shaded boundary.',
    'Japanese maple · soft tree fern',
    'Board-formed concrete · blackbutt',
  ],
  'field-notes': [
    'Keep the horizon open.',
    'The gravel walk passes through long planting drifts. Repeated grasses hold their structure in winter while small clearings offer a place to sit away from the house.',
    'Silver tussock · flowering perennials',
    'Local gravel · weathered hardwood',
  ],
  'long-table': [
    'Make shelter part of the garden.',
    'An open-sided timber structure frames a long table. A planted edge offers shelter from the wind while low light keeps the terrace usable after sunset.',
    'Olive · native violet',
    'Oiled timber · dark steel',
  ],
};
export function viewer(journey = false) {
  return `<div class="garden-viewer" data-garden-viewer data-kind="${journey ? 'journey' : 'studio'}">
    <div class="view-ribbon"><span>Verdant / Design model</span><span data-view-label>Plan view</span></div>
    <div class="view-surface"><div class="plan-layer">${gardenPlan(readDesign(), journey ? 0 : 2)}</div><div class="render-layer" hidden></div></div>
    <div class="view-tools" hidden><div class="mode-group"><button type="button" data-mode="plan" aria-pressed="true">Plan</button><button type="button" data-mode="3d" aria-pressed="false">3D view</button></div><div class="turn-tools" hidden><button type="button" data-turn="-1" aria-label="Rotate view left">←</button><button type="button" data-turn="1" aria-label="Rotate view right">→</button></div></div>
    <p class="view-message" role="status"></p></div>`;
}
export function journey(link) {
  return `<section class="garden-journey" id="garden-journey"><div class="journey-grid wrap"><div class="journey-copy"><span class="folio-label">The making of a garden</span><h2>From ground<br>to <em>canopy.</em></h2><p>Follow the same site from bare earth to a planted terrace. Scroll through the model or choose a stage.</p>
    <div class="stage-list">${stageNames.map((name, i) => `<button type="button" data-stage="${i}" aria-pressed="${i === 0}"><small>0${i + 1}</small>${name}</button>`).join('')}</div><p data-stage-description aria-live="polite">${stageNotes[0]}</p>${link('Configure this garden', 'garden-studio')}</div>${viewer(true)}</div></section>`;
}
export function studioPage({ note, href }) {
  return `<section class="workshop wrap"><div class="workshop-heading">${note('Interactive concept design')}<h1>Garden <em>Studio.</em></h1><p>Arrange a garden, explore its materials and work towards an indicative budget.</p></div><div class="workshop-grid"><div class="model-column" id="garden-preview">${viewer()}<p class="model-caption">Fictional design study · Diagrammatic scale</p><p class="model-selection" data-model-selection></p></div>
    <div class="workshop-settings"><div class="settings-head"><h2>Design selections</h2><a href="#garden-preview">View model ↑</a></div><form data-design-form><fieldset disabled><legend>Spatial design</legend>${designFields.slice(0, 4).map(fieldSelect).join('')}</fieldset><fieldset disabled><legend>Outdoor living</legend>${designFields.slice(4, 8).map(fieldSelect).join('')}</fieldset><fieldset disabled><legend>Care & scale</legend>${fieldSelect(designFields[8])}<label>Estimated area (m²)<input name="size" type="number" min="25" max="240" step="1" value="80" required></label></fieldset></form>
    <section class="estimate"><span class="folio-label">Illustrative construction budget · AUD</span><h3 data-estimate aria-live="polite">${budget(readDesign())}</h3><p>Based on your area, materials, planting and selected features. Allowances exclude design fees, permits, difficult access and major earthworks. Site conditions determine a real quote.</p><a class="button button-dark" data-brief-link href="${href('consultation')}">Take design to consultation ↗</a></section>
    <noscript><p>Enable JavaScript to change the concept plan and calculate a budget. You can read the default design above.</p></noscript></div></div></section>`;
}
function fieldSelect(field) {
  return `<label>${field.label}<select name="${field.key}">${field.options.map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select></label>`;
}
export const serviceDetails = {
  design: [
    'Drawing the site',
    'A survey establishes levels, boundaries and retained trees. A concept plan sets out circulation, sightlines and the relationship between indoor and outdoor rooms.',
    'Test a layout in the studio',
  ],
  construction: [
    'A sequence of works',
    'Confirm access and drainage first. Set out retaining and levels, then build surfaces and services before planting. The comparison below illustrates the change in a single site.',
    'Study materials in the studio',
  ],
  maintenance: [
    'The seasonal calendar',
    'In autumn, mulch and establish new planting. Inspect drainage and prune selected species in winter. Through spring and summer, monitor growth, irrigation and soil moisture.',
    'Explore planting and care',
  ],
};
