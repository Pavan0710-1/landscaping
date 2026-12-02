import { gsap } from 'gsap';
import {
  readDesign,
  designBrief,
  budget,
  designFields,
  selectedOption,
  stageNames,
  stageNotes,
} from '../../public/assets/garden-data.js';
import { gardenPlan } from '../../public/assets/garden-plan.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const assetRoot = new URL('./', import.meta.url).href;
const cover = document.querySelector('.cover');
if (cover) {
  const frames = [...cover.querySelectorAll('[data-plate]')];
  let selected = 0;
  function advance(delta) {
    frames[selected].hidden = true;
    selected = (selected + delta + frames.length) % frames.length;
    const frame = frames[selected];
    frame.hidden = false;
    if (!reduced.matches)
      gsap.fromTo(
        frame,
        { clipPath: 'inset(0 0 0 18%)', opacity: 0.35 },
        {
          clipPath: 'inset(0 0 0 0%)',
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
      );
    cover.querySelector('[data-credit-title]').textContent =
      frame.dataset.caption;
    cover.querySelector('[data-plate-count]').textContent =
      '0' + (selected + 1) + ' / 0' + frames.length;
  }
  cover.querySelector('.plate-controls').hidden = false;
  cover.querySelector('[data-plate-prev]').onclick = () => advance(-1);
  cover.querySelector('[data-plate-next]').onclick = () => advance(1);
}

const viewer = document.querySelector('[data-garden-viewer]');
const journey = document.querySelector('.garden-journey');
const form = document.querySelector('[data-design-form]');
const modelRoot = viewer.querySelector('.render-layer');
const plan = viewer.querySelector('.plan-layer');
const description = document.querySelector('[data-stage-description]');
let design = readDesign(new URLSearchParams(location.search)),
  stage = journey ? 0 : 2;
let model,
  loading = false,
  mode = 'plan',
  viewChosen = false,
  stageChosen = false,
  visible = false,
  progress = 0,
  failed = false;
const setStatus = (message) =>
  (viewer.querySelector('.view-message').textContent = message);
viewer.querySelector('.view-tools').hidden = false;

function reflect() {
  plan.innerHTML = gardenPlan(design, stage);
  if (!reduced.matches && mode === 'plan' && visible) {
    gsap.fromTo(
      plan.querySelector('.drawing g'),
      { opacity: 0.4 },
      { opacity: 1, duration: 0.42 },
    );
    const lines = plan.querySelectorAll('path:not(defs path)');
    for (const line of lines) {
      const length = line.getTotalLength();
      gsap.fromTo(
        line,
        { strokeDasharray: length, strokeDashoffset: length },
        {
          strokeDashoffset: 0,
          duration: 0.65,
          clearProps: 'strokeDasharray,strokeDashoffset',
        },
      );
    }
  }
  model?.update(design, stage);
  if (form) {
    document.querySelector('[data-model-selection]').textContent = designFields
      .slice(0, 4)
      .map((field) => selectedOption(field, design)[1])
      .join(' · ');
    document.querySelector('[data-estimate]').textContent = budget(design);
    const url = new URL(document.querySelector('[data-brief-link]').href);
    url.search = new URLSearchParams({ design: '1', ...design }).toString();
    document.querySelector('[data-brief-link]').href = url.href;
  }
  if (journey) {
    journey
      .querySelectorAll('[data-stage]')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === stage)));
    description.textContent = stageNotes[stage];
  }
  viewer.dataset.stage = stageNames[stage];
}
function showMode(next) {
  mode = next;
  plan.hidden = mode !== 'plan';
  modelRoot.hidden = mode !== '3d';
  viewer.dataset.mode = mode;
  viewer.querySelector('.turn-tools').hidden = mode !== '3d';
  viewer.querySelector('[data-view-label]').textContent =
    mode === '3d' ? 'Perspective view' : 'Plan view';
  for (const b of viewer.querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  model?.visible(visible && mode === '3d');
}
function failed3d() {
  failed = true;
  model?.dispose();
  model = null;
  showMode('plan');
  viewer.querySelector('[data-mode="3d"]').disabled = true;
  setStatus('3D is unavailable on this device. The plan shows your design.');
}
async function requestMode(next) {
  if (next === 'plan') {
    showMode('plan');
    setStatus('');
    return;
  }
  if (failed) return;
  if (model) {
    showMode('3d');
    return;
  }
  if (loading) return;
  loading = true;
  setStatus('Preparing the garden model…');
  try {
    const { createGarden } = await import('./garden-render.js');
    model = createGarden(modelRoot, assetRoot, failed3d);
    model.update(design, stage);
    model.travel(progress);
    showMode(
      (viewChosen && desired === 'plan') || (reduced.matches && !viewChosen)
        ? 'plan'
        : '3d',
    );
    setStatus('');
  } catch {
    failed3d();
  }
  loading = false;
}
let desired = 'plan';
for (const b of viewer.querySelectorAll('[data-mode]'))
  b.onclick = () => {
    viewChosen = true;
    desired = b.dataset.mode;
    requestMode(desired);
  };
for (const b of viewer.querySelectorAll('[data-turn]'))
  b.onclick = () => model?.rotate(Number(b.dataset.turn) * 0.24);
let pointerX = null;
modelRoot.onpointerdown = (e) => {
  pointerX = e.clientX;
  modelRoot.setPointerCapture(e.pointerId);
};
modelRoot.onpointermove = (e) => {
  if (pointerX !== null) {
    model?.rotate((pointerX - e.clientX) * 0.006);
    pointerX = e.clientX;
  }
};
modelRoot.onpointerup = modelRoot.onpointercancel = () => (pointerX = null);
if (form) {
  for (const group of form.querySelectorAll('fieldset')) group.disabled = false;
  document.querySelector('[data-brief-link]').addEventListener('click', () => {
    document.dispatchEvent(
      new CustomEvent('verdant:design-brief', { detail: designBrief(design) }),
    );
  });
  for (const [key, value] of Object.entries(design))
    form.elements[key].value = value;
  form.addEventListener('input', () => {
    if (!form.checkValidity()) {
      document.querySelector('[data-estimate]').textContent =
        'Enter an area from 25–240 m²';
      document.querySelector('[data-brief-link]').hidden = true;
      return;
    }
    document.querySelector('[data-brief-link]').hidden = false;
    design = readDesign(new URLSearchParams(new FormData(form)));
    reflect();
  });
}
function updateStage(value) {
  if (value === stage) return;
  stage = value;
  reflect();
}
if (journey) {
  for (const b of journey.querySelectorAll('[data-stage]'))
    b.onclick = () => {
      stageChosen = true;
      updateStage(Number(b.dataset.stage));
      model?.travel(stage / 2);
    };
}
let frame = 0;
function scroll() {
  frame = 0;
  if (!journey || !visible || reduced.matches || stageChosen) return;
  const rect = journey.getBoundingClientRect();
  progress = Math.max(
    0,
    Math.min(
      1,
      (innerHeight * 0.22 - rect.top) /
        Math.max(innerHeight * 0.75, rect.height - innerHeight * 0.7),
    ),
  );
  updateStage(Math.min(2, Math.floor(progress * 3)));
  model?.travel(progress);
}
if (journey)
  addEventListener(
    'scroll',
    () => {
      if (visible && !frame) frame = requestAnimationFrame(scroll);
    },
    { passive: true },
  );
new IntersectionObserver(
  ([entry]) => {
    visible = entry.isIntersecting;
    model?.visible(visible && mode === '3d');
    if (
      visible &&
      !viewChosen &&
      !model &&
      !reduced.matches &&
      !navigator.connection?.saveData
    )
      requestMode('3d');
    if (visible) scroll();
  },
  { rootMargin: '70px' },
).observe(viewer);
reduced.addEventListener('change', () => {
  if (reduced.matches && !viewChosen) requestMode('plan');
});
showMode('plan');
reflect();
