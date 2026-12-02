import {
  designFields,
  readDesign,
  selectedOption,
  budget,
} from './garden-data.js';
const incoming = new URLSearchParams(location.search);
const incomingDesign =
  incoming.get('design') === '1' ? readDesign(incoming) : null;
if (incomingDesign) {
  document.querySelector('[data-design-summary]').textContent =
    'Your Garden Studio concept is included in the brief. Illustrative budget ' +
    budget(incomingDesign) +
    ' AUD.';
  const editor = document.querySelector('.consultation-path a');
  editor.search = incoming.toString();
}
const form = document.querySelector('.planner-form');
const steps = [...form.querySelectorAll('.planner-step')];
const progress = form.querySelector('progress');
const back = form.querySelector('[data-back]');
const next = form.querySelector('[data-next]');
const error = form.querySelector('[data-form-error]');
const result = document.querySelector('.planner-result');
const styles = JSON.parse(
  document.querySelector('#planner-config').textContent,
);
const arrow = next.querySelector('span');
let current = 0;

const groups = [
  ['Outdoor space', 'space'],
  ['Suburb or postcode', 'location'],
  ['Garden use', 'use'],
  ['Retained elements', 'retain'],
  ['Site conditions', 'conditions'],
  ['Preferred timing', 'timing'],
  ['Garden style', 'style'],
  ['Scope', 'requirements'],
  ['Materials', 'materials'],
  ['Colours', 'colours'],
  ['Features', 'features'],
  ['Budget (AUD)', 'budget'],
  ['Project notes', 'notes'],
];
const missing = new Map([
  ['space', 'Choose the outdoor space you’re planning.'],
  ['style', 'Choose a garden style to continue.'],
  ['budget', 'Choose an indicative budget or select “Help me plan a budget”.'],
]);

function entries() {
  const data = new FormData(form);
  const summary = groups.map(([label, key]) => {
    const selections = data
      .getAll(key)
      .map((value) => value.trim())
      .filter(Boolean);
    return [label, selections.join(', ') || 'Undecided'];
  });
  if (incomingDesign) {
    for (const field of designFields)
      summary.push([field.label, selectedOption(field, incomingDesign)[1]]);
    summary.push(
      ['Estimated area', incomingDesign.size + ' m²'],
      ['Illustrative estimate (AUD)', budget(incomingDesign)],
    );
  }
  return summary;
}

function renderBrief(target) {
  const dl = document.createElement('dl');
  for (const [label, value] of entries()) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const definition = document.createElement('dd');
    term.textContent = label;
    definition.textContent = value;
    row.append(term, definition);
    dl.append(row);
  }
  target.replaceChildren(dl);
}

function goTo(index, focus = true) {
  current = index;
  for (const [i, step] of steps.entries()) {
    step.hidden = i !== current;
    for (const field of step.querySelectorAll('input'))
      field.removeAttribute('aria-invalid');
  }
  error.textContent = '';
  progress.value = current + 1;
  form.querySelector('[data-progress-text]').textContent =
    'Step ' + (current + 1) + ' of ' + steps.length;
  form.querySelector('[data-progress-name]').textContent =
    steps[current].dataset.step;
  back.hidden = current === 0;
  const review = current === steps.length - 1;
  next.replaceChildren(review ? 'Simulate quote request ' : 'Continue ', arrow);
  if (review) renderBrief(form.querySelector('[data-review]'));
  if (focus) {
    const heading = steps[current].querySelector('h2');
    heading.focus({ preventScroll: true });
    if (heading.getBoundingClientRect().top < 16)
      heading.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}

document.querySelector('.planner-unavailable').hidden = true;
form.noValidate = true;
form.hidden = false;
goTo(0, false);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const required = steps[current].querySelector('input[required]');
  if (required && !form.elements[required.name].value) {
    error.textContent = missing.get(required.name);
    required.setAttribute('aria-invalid', 'true');
    required.focus();
    return;
  }
  if (current < steps.length - 1) {
    goTo(current + 1);
    return;
  }
  renderBrief(result.querySelector('[data-result]'));
  form.hidden = true;
  result.hidden = false;
  result.querySelector('h2').focus();
});
back.addEventListener('click', () => goTo(current - 1));
result.querySelector('[data-edit]').addEventListener('click', () => {
  result.hidden = true;
  form.hidden = false;
  goTo(steps.length - 1);
});
result.querySelector('[data-download]').addEventListener('click', () => {
  const brief = [
    'VERDANT · Landscaping project brief',
    'Demonstration only. No enquiry was sent and no quote was issued.',
    '',
    ...entries().map(([label, value]) => label + ': ' + value),
  ].join('\n');
  const url = URL.createObjectURL(
    new Blob([brief], { type: 'text/plain;charset=utf-8' }),
  );
  const download = document.createElement('a');
  download.href = url;
  download.download = 'verdant-project-brief.txt';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const model = document.querySelector('.garden-model');
function updateModel() {
  const material = form.querySelector('[name=materials]:checked');
  const colour = form.querySelector('[name=colours]:checked');
  for (const [item, property] of [
    [material, '--model-material'],
    [colour, '--model-colour'],
  ]) {
    if (item)
      model.style.setProperty(
        property,
        item.parentElement
          .querySelector('i')
          .style.getPropertyValue('--swatch'),
      );
    else model.style.removeProperty(property);
  }
  document.querySelector('[data-model-caption]').textContent =
    (material?.value || 'Limestone') +
    ' path and ' +
    (colour?.value || 'Eucalypt') +
    ' planting bed. Schematic preview of the first selected finish and colour.';
}
form.addEventListener('change', (event) => {
  const input = event.target;
  if (input.required) {
    error.textContent = '';
    for (const field of form.querySelectorAll('[aria-invalid]'))
      field.removeAttribute('aria-invalid');
  }
  if (input.name === 'style') {
    const mood = styles.find((item) => item.name === input.value);
    const preview = document.querySelector('.planner-preview');
    preview.src = mood.picture;
    preview.alt = mood.alt;
    document.querySelector('[data-preview-title]').textContent = mood.name;
    document.querySelector('[data-preview-note]').textContent = mood.note;
  }
  if (input.name === 'materials' || input.name === 'colours') updateModel();
});

const booking = document.querySelector('.booking-form');
const bookingStatus = booking.querySelector('.booking-status');
const dateField = booking.elements.date;
const melbourne = 'Australia/Melbourne';
const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: melbourne,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
function minimumDate() {
  const parts = Object.fromEntries(
    today.formatToParts().map((part) => [part.type, part.value]),
  );
  const tomorrow = new Date(
    Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day) + 1,
    ),
  );
  return tomorrow.toISOString().slice(0, 10);
}
dateField.min = minimumDate();
booking.hidden = false;
booking.addEventListener('input', () => {
  bookingStatus.textContent = '';
  dateField.setCustomValidity('');
});
booking.addEventListener('submit', (event) => {
  event.preventDefault();
  dateField.min = minimumDate();
  if (!booking.reportValidity()) return;
  const data = new FormData(booking);
  const date = new Intl.DateTimeFormat('en-AU', {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(new Date(data.get('date') + 'T12:00:00Z'));
  bookingStatus.textContent =
    'Simulation complete: ' +
    data.get('format') +
    ' on ' +
    date +
    ' at ' +
    data.get('time') +
    ' Melbourne time. No appointment was booked.';
});

const clearBooking = booking.querySelector('.booking-clear');
booking.addEventListener('submit', () => {
  clearBooking.hidden = !bookingStatus.textContent;
});
booking.addEventListener('input', () => {
  clearBooking.hidden = true;
});
clearBooking.addEventListener('click', () => {
  booking.reset();
  bookingStatus.textContent = 'Demo selection cleared.';
  clearBooking.hidden = true;
  dateField.focus();
});
