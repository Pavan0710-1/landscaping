import {plates, caseNotes, journey, studioPage, serviceDetails} from './experience.mjs';
import { site, seo, services, projects, areas, faqs, styles, planner } from './site.mjs';

export const routes = ['', ...services.map(service => service.slug), 'projects', ...projects.map(p => 'projects/' + p.slug), 'garden-studio', 'about', 'service-areas', 'faq', 'consultation', 'contact'];
const arrow = '<span class="arrow-icon" aria-hidden="true"><svg viewBox="0 0 16 16" width="15" height="15" fill="none"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const lineArrow = '<span class="arrow-icon" aria-hidden="true"><svg viewBox="0 0 18 12" width="16" height="12" fill="none"><path d="M1 6h15m-5-4 5 4-5 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const brandMark = '<svg width="36" height="42" viewBox="0 0 38 42" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M2 5l17 32L36 5M7 5l12 23L31 5M12 5l7 14 7-14M17 5l2 4 2-4"/><path d="M4 38h30" stroke-width=".8"/></g></svg>';
export const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderPage(route) {
  const base = route ? '../'.repeat(route.split('/').length) : './';
  const href = (path = '') => base + (path ? path + '/' : '');
  const picture = (key, className = '', eager = false) => {
    const img = site.images[key];
    const responsive = img.small ? ` srcset="${base}assets/${esc(img.small)} ${img.smallWidth}w, ${base}assets/${esc(img.file)} ${img.width}w" sizes="100vw"` : '';
    return `<img class="${className}" src="${base}assets/${esc(img.file)}"${responsive} alt="${esc(img.alt)}" style="--crop:${esc(img.position)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  const link = (text, path, cls = 'text-link') => `<a class="${cls}" href="${href(path)}">${text} ${arrow}</a>`;
  const note = (text) => `<span class="eyebrow"><i aria-hidden="true"></i>${text}</span>`;
  const demoLabel = site.demo ? 'Demonstration concept' : 'Selected project';
  const brand = (cls = 'brand') => `<a class="${cls}" href="${href()}" aria-label="${esc(site.name)} home">${brandMark}<span><strong>${esc(site.name)}</strong><small>${esc(site.descriptor)}</small></span></a>`;
  const header = `<header class="site-header"><div class="header-inner">${brand()}<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-navigation"><span>Menu</span><b aria-hidden="true"></b></button>
    <nav id="site-navigation" aria-label="Main navigation">
      <a href="${href()}#services"${services.some(service => service.slug === route) ? ' aria-current="true"' : ''}>Services</a><a href="${href('projects')}"${route === 'projects' ? ' aria-current="page"' : ''}>Projects</a><a href="${href('about')}"${route === 'about' ? ' aria-current="page"' : ''}>Studio</a><a href="${href('service-areas')}"${route === 'service-areas' ? ' aria-current="page"' : ''}>Service areas</a>
      <a href="${href('garden-studio')}">Garden Studio</a><a class="header-cta" href="${href('consultation')}"${route === 'consultation' ? ' aria-current="page"' : ''}>Enquire ${arrow}</a>
    </nav></div></header>`;
  const footer = `<footer class="site-footer"><div class="wrap">
    <div class="footer-main"><div>${brand()}<p>Considered outdoor spaces.<br>Melbourne &amp; regional Victoria.</p></div>
    <div class="footer-links"><h2>Explore</h2><a href="${href('projects')}">Projects</a><a href="${href('about')}">Studio</a><a href="${href('service-areas')}">Service areas</a><a href="${href('faq')}">FAQs</a></div>
    <div class="footer-links"><h2>Services</h2>${services.map(s => `<a href="${href(s.slug)}">${esc(s.name)}</a>`).join('')}</div>
    <div class="footer-links"><h2>Get in touch</h2><a href="${href('contact')}">Contact</a><a href="${href('consultation')}">Request a consultation</a></div></div>
    <div class="footer-legal"><p>${site.demo ? `${esc(site.name)} is a fictional landscape studio and a website demonstration by ${esc(site.creator)}.` : esc(site.name)}</p><a href="${esc(site.creatorUrl)}">Want a website like this? ${arrow}</a></div>
  </div></footer>`;
  const cta = (title = 'What could your garden become?') => `<section class="cta-band"><div class="wrap reveal"><div>${note('Your outdoor space')}<h2>${title}</h2></div>${link('Start your garden plan', 'consultation', 'button button-dark')}</div></section>`;
  const compare = () => `<figure class="comparison" data-comparison><div class="comparison-stage">
    ${picture('after', 'comparison-after')}${picture('before', 'comparison-before')}
    <span class="comparison-badge badge-before">Before</span><span class="comparison-badge badge-after">After</span>
    <div class="comparison-divider" aria-hidden="true"><span>‹ &nbsp; ›</span></div>
    <label class="sr-only" for="comparison-position">Amount of the before garden visible</label>
    <input id="comparison-position" type="range" min="0" max="100" value="50" aria-valuetext="50% before, 50% after"></div>
    <figcaption><span>${site.demo ? 'Illustrated transformation · Demonstration concept' : 'Garden transformation'}</span><span>Drag to compare ${lineArrow}</span></figcaption><div class="compare-options" hidden><button type="button" data-split="100">Original site</button><button type="button" data-split="50">Split view</button><button type="button" data-split="0">Garden concept</button></div>
  </figure>`;
  const projectCard = (project) => `<article class="project-card reveal" data-filter-item="${esc(project.type)}"${route === 'projects' ? ` id="${project.slug}"` : ''}>
    <a href="${href('projects/' + project.slug)}" data-project="${project.slug}" aria-haspopup="dialog">
      <div class="photo-mask">${picture(project.image)}<span class="project-open" aria-hidden="true">${arrow}</span></div>
      <div class="project-caption"><div><span class="eyebrow">${esc(project.area)} · ${demoLabel}</span><h3>${esc(project.name)}</h3></div></div>
    </a></article>`;
  const projectDialog = () => `<dialog class="project-dialog" aria-label="Garden project"><button class="dialog-close" type="button" aria-label="Close project">×</button>
    ${projects.map(p => `<article data-project-panel="${p.slug}" hidden>${picture(p.image)}<div class="dialog-copy">${note(`${esc(p.area)} · ${demoLabel}`)}<h2 id="project-title-${p.slug}">${esc(p.name)}</h2><p>${esc(p.detail)}</p><p class="dialog-moves">${esc(p.moves)}</p><section class="case-report"><h3>${esc(caseNotes[p.slug][0])}</h3><p>${esc(caseNotes[p.slug][1])}</p><dl><dt>Botanical palette</dt><dd>${esc(caseNotes[p.slug][2])}</dd><dt>Material study</dt><dd>${esc(caseNotes[p.slug][3])}</dd></dl></section>${link('Read the complete study', 'projects/' + p.slug)}</div></article>`).join('')}
    <div class="dialog-controls"><button type="button" data-project-prev>← Previous</button><button type="button" data-project-next>Next →</button></div>
  </dialog>`;
  const home = () => `
    <section class="cover" aria-label="Featured landscapes">
      <div class="cover-plates">${plates.map((plate,i)=>`<div class="cover-plate" data-plate="${i}" data-caption="${esc(plate.title)}"${i?' hidden':''}>${picture(plate.image,'',i===0)}</div>`).join('')}</div>
      <div class="cover-shade"></div><div class="cover-composition wrap">
        <div class="cover-title"><span class="cover-kicker">Landscape architecture &amp; outdoor living</span><h1>The living<br><em>landscape.</em></h1>
        <p>Gardens shaped by architecture, planting<br class="desktop-br"> and the rhythms of life outdoors.</p>
        <a class="cover-button" href="${href('projects')}">Explore projects ${arrow}</a><a class="cover-secondary" href="${href('garden-studio')}">Garden Studio ${arrow}</a></div>
        <div class="cover-register"><div class="plate-credit" aria-live="polite"><span class="folio-label">Featured concept</span><span data-credit-title>${plates[0].title}</span></div>
          <div class="plate-controls" hidden><button type="button" data-plate-prev aria-label="Previous landscape">←</button><span data-plate-count>01 / 03</span><button type="button" data-plate-next aria-label="Next landscape">→</button></div></div>
      </div></section>
    <div class="colophon"><div class="wrap"><span>Melbourne &amp; regional Victoria</span><span>A demonstration by <a href="${site.creatorUrl}">PAVANP ↗</a></span></div></div>
    <section id="introduction" class="practice-spread wrap"><div class="practice-word">${note('Our practice')}<h2>A sense<br>of <em>place.</em></h2></div><figure>${picture('editorial')}<figcaption>Planting study / Victorian garden</figcaption></figure><div class="practice-text"><p>We begin with what a site gives us. A canopy of leaves. The fall of the land. A patch of evening light.</p><p>From these observations we shape gardens in stone, timber and living things.</p>${link('About the studio','about')}</div></section>
    ${journey(link)}
    <section class="services-section" id="services"><div class="wrap services-grid">
      <div class="reveal">${note('What we do')}<h2>From first sketch<br><em>to deep roots.</em></h2><p>Explore the work that goes into a garden, from drawing and building to helping it thrive.</p></div>
      <div class="service-list">${services.map((s, i) => `<a href="${href(s.slug)}"><small>0${i + 1}</small><span>${esc(s.name)}</span>${arrow}</a>`).join('')}</div>
    </div></section>
    <section class="selected-work wrap"><div class="section-heading reveal"><div>${note('Selected landscapes')}<h2>Ground studies.</h2></div>${link('View the project gallery', 'projects')}</div>
    <div class="project-grid">${projects.slice(0, 3).map(projectCard).join('')}</div></section>
    <section class="transformation"><div class="wrap"><div class="section-heading reveal"><div>${note('Before & after')}<h2>The shape of change.</h2></div><p>See how a new path, planting and a place to pause change the feel of the same garden.</p></div>${compare()}</div></section>
    ${cta()}${projectDialog()}`;
  const serviceBody = (s) => {
    const items = s.terms.map(([title, copy], i) => `<article class="service-step reveal"><small>0${i + 1}</small><h3>${esc(title)}</h3><p>${esc(copy)}</p></article>`).join('');
    return `<section class="service-hero service-${s.layout}"><div class="wrap service-hero-grid">
      <div class="service-copy">${note(esc(s.name))}<h1>${esc(s.headline)}</h1><p>${esc(s.lead)}</p>${link('Start your garden plan', 'consultation', 'button button-dark')}</div>
      <figure class="photo-mask service-photo">${picture(s.image, 'parallax-photo', true)}<figcaption>${demoLabel} / VERDANT</figcaption></figure>
    </div></section>
    ${serviceDetails[s.layout] ? `<aside class="service-fieldnote wrap"><div>${note('Studio notebook')}<h2>${serviceDetails[s.layout][0]}</h2></div><div><p>${serviceDetails[s.layout][1]}</p>${link(serviceDetails[s.layout][2],'garden-studio')}</div></aside>` : ''}
    <section class="service-process"><div class="wrap"><div class="section-heading reveal"><div>${note('Scope of work')}<h2>${['design', 'construction'].includes(s.layout) ? 'How it comes together.' : esc(s.name) + ', in detail.'}</h2></div></div><div class="service-steps">${items}</div></div></section>
    ${s.layout === 'construction' ? `<section class="transformation"><div class="wrap">${compare()}</div></section>` : ''}
    ${s.layout === 'living' || s.layout === 'maintenance' ? `<section class="wrap feature-image reveal">${picture(s.layout === 'living' ? 'courtyard' : 'editorial', 'parallax-photo')}</section>` : ''}
    ${s.layout === 'residential' ? `<section class="wrap related-projects"><div class="section-heading"><h2>Living with a garden.</h2></div><div class="project-grid">${projects.slice(0, 2).map(projectCard).join('')}</div></section>${projectDialog()}` : ''}
    ${s.layout === 'commercial' ? `<section class="commercial-note wrap reveal">${note('Project planning')}<h2>Designing for a shared space means designing for how it will be used, managed and cared for.</h2>${link('Discuss a site', 'contact')}</section>` : ''}${cta()}`;
  };
  const projectPage = () => `<section class="inner-heading project-heading wrap">${note('The portfolio')}<h1>Designed<br><em>landscapes.</em></h1><p>${site.demo ? 'Four fictional garden concepts explore how setting, materials and daily life shape a landscape.' : 'Explore gardens shaped by their setting, materials and daily life.'}</p></section>
    <section class="wrap portfolio"><div class="filters" role="group" aria-label="Filter projects" hidden>${['All', ...projects.map(p => p.type)].map((type, i) => `<button type="button" aria-pressed="${i === 0}" data-filter="${esc(type)}">${esc(type)}</button>`).join('')}</div><p class="sr-only" data-filter-status aria-live="polite"></p>
    <div class="project-grid">${projects.map(projectCard).join('')}</div></section>
    <section class="transformation"><div class="wrap"><div class="section-heading reveal"><div>${note('Garden transformation')}<h2>A garden reimagined.</h2></div><p>Compare the same site before and after a conceptual redesign.</p></div>${compare()}</div></section>${cta()}${projectDialog()}`;
  const studyPage = (p) => {
    const [intent, response, planting, materials] = caseNotes[p.slug];
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    return `<section class="study-hero">${picture(p.image,'',true)}<div class="wrap"><a class="study-back" href="${href('projects')}">← Project index</a><div>${note(esc(p.area) + ' · ' + demoLabel)}<h1>${esc(p.name)}</h1><p>${esc(p.type)} garden study</p></div></div></section>
      <section class="study-notes wrap"><div>${note('Design brief')}<h2>${esc(intent)}</h2></div><div><p>${esc(p.detail)}</p><p>${esc(response)}</p></div></section>
      <section class="material-spread"><div class="wrap"><figure>${picture(p.slug+'-palette')}<figcaption>Material study / ${demoLabel}</figcaption></figure><div>${note('The material palette')}<h2>Texture &amp;<br><em>planting.</em></h2><dl><dt>Hard landscape</dt><dd>${esc(materials)}</dd><dt>Planting direction</dt><dd>${esc(planting)}</dd></dl>${link('Develop your own concept','garden-studio')}</div></div></section>
      <section class="study-next wrap"><span class="folio-label">Next concept</span>${link(esc(next.name),'projects/'+next.slug)}</section>`;
  };
  const about = () => `<section class="about-heading wrap"><div class="inner-heading">${note('The studio')}<h1>Gardens for<br><em>living well.</em></h1></div><p>We’re drawn to places with a little wildness, materials that age well and gardens that are allowed to grow into themselves.</p></section>
    <figure class="about-image photo-mask">${picture('hero', 'parallax-photo', true)}<figcaption>Garden study / ${demoLabel}</figcaption></figure>
    <section class="wrap about-story"><div>${note('Our point of view')}<h2>Work with<br><em>what’s there.</em></h2></div><div><p>We begin with the site. Where does the light fall? What already grows well? Where do you want to sit at the end of the day?</p><p>The answers shape a garden that is comfortable to use and changes gracefully over time. Planting, stone and timber each have a part to play.</p>${site.demo ? `<p class="truth-note">VERDANT is a fictional Melbourne studio created by ${esc(site.creator)} to demonstrate how a landscape business could present its work.</p>` : ''}</div></section>${cta()}`;
  const areaPage = () => `<section class="area-heading"><div class="wrap inner-heading">${note('Service areas')}<h1>Across Melbourne<br><em>&amp; beyond.</em></h1><p>${site.demo ? 'Illustrative coverage for a Melbourne-based landscape practice.' : 'Explore where we work across Melbourne and regional Victoria.'}</p></div></section>
    <section class="wrap area-content"><figure class="photo-mask">${picture('country', 'parallax-photo', true)}<figcaption>Regional planting study</figcaption></figure><div class="area-list">${areas.map(([title, suburbs, scope]) => `<article class="reveal"><h2>${esc(title)}</h2><p>${esc(suburbs)}</p><small>${esc(scope)}</small></article>`).join('')}</div></section>${cta('Tell us where your garden is.')}`;
  const faqPage = () => `<section class="wrap faq-layout"><div class="inner-heading">${note('Frequently asked questions')}<h1>Good to<br><em>know.</em></h1><p>From the first conversation to the practicalities of planning an outdoor space.</p>${link('Ask about your project', 'contact')}</div>
    <div class="faq-groups">${faqs.map(([group, items], i) => `<section aria-labelledby="faq-group-${i}"><h2 id="faq-group-${i}">${esc(group)}</h2>${items.map(([q, a]) => `<details><summary>${esc(q)}<span aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('')}</section>`).join('')}</div></section>`;
  const contactPage = () => `<section class="contact-layout"><div class="wrap contact-grid"><div class="inner-heading">${note('Contact')}<h1>Let’s talk<br><em>gardens.</em></h1><p>Bring a place, a few ideas and the way you’d like to use it. We’ll start there.</p>${link('Request a consultation', 'consultation', 'button button-gold')}</div>
    <figure class="photo-mask">${picture('courtyard', '', true)}<figcaption>Courtyard study / ${demoLabel}</figcaption></figure></div></section>
    <section class="wrap contact-details"><div>${note('Landscape enquiries')}<h2>Begin with a brief.</h2><p>The planner walks you through your outdoor space, ideas, materials and budget.</p>${site.demo ? '<p>Enquiries and appointments are simulated. There is no operating landscape business behind this website.</p>' : ''}${link('Open the garden planner', 'consultation')}</div>
    <div>${note('Location')}<h2>${esc(site.location)}</h2>${site.contact.address ? `<p>${esc(site.contact.address)}</p>` : ''}${site.contact.email ? `<p><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></p>` : ''}${site.contact.phone ? `<p><a href="tel:${esc(site.contact.phone.replace(/[^+\d]/g, ''))}">${esc(site.contact.phone)}</a></p>` : ''}${link('Explore service areas', 'service-areas')}</div>
    ${site.demo ? `<div>${note('Website enquiries')}<h2>Designed by ${esc(site.creator)}.</h2><p>Interested in a website for your business?</p><a class="text-link" href="${esc(site.creatorUrl)}">Want a website like this? ${arrow}</a></div>` : ''}</section>`;
  const options = (name, values, type = 'checkbox') => values.map(value => `<label class="option"><input type="${type}" name="${name}" value="${esc(value)}"${type === 'radio' ? ' required' : ''}><span>${esc(value)}</span></label>`).join('');
  const palette = (name, values) => values.map(({ name: value, colour, texture }) => `<label class="swatch"><input type="checkbox" name="${name}" value="${esc(value)}"><span><i class="${esc(texture || '')}" style="--swatch:${esc(colour)}" aria-hidden="true"></i>${esc(value)}</span></label>`).join('');
  const consultation = () => `<section class="planner-heading"><div class="wrap inner-heading">${note('The garden planner')}<h1>Plan your<br><em>outdoor space.</em></h1><div class="planner-intro"><p>Shape a landscaping brief and try a consultation booking. Both stay in this browser.</p><a class="text-link" href="#booking">Jump to booking ${arrow}</a></div></div></section>
    <div class="consultation-path wrap"><span data-design-summary>Explore layouts, finishes and budgets before your consultation.</span>${link('Open Garden Studio','garden-studio')}</div><section class="wrap planner-layout"><div class="planner-main">
    <p class="planner-unavailable">The interactive planner needs JavaScript to build your brief and try the simulated booking.</p>
    <form class="planner-form" autocomplete="off" hidden>
      <div class="planner-progress"><div><span data-progress-text>Step 1 of 5</span><span data-progress-name>Your space</span></div><progress max="5" value="1" aria-label="Garden planner progress"></progress></div>
      <section class="planner-step" data-step="Your space"><h2 tabindex="-1">Tell us about your space.</h2><fieldset><legend>Which area are you planning?</legend><div class="options">${options('space', planner.spaces, 'radio')}</div></fieldset><label class="field">Suburb or postcode <small>Optional</small><input name="location" maxlength="70" placeholder="e.g. Hawthorn or 3122"></label><details class="discovery"><summary>Site discovery questions (optional)</summary><label class="field">How will you use the garden?<textarea name="use" maxlength="300" placeholder="Daily rituals, household needs and accessibility"></textarea></label><label class="field">What needs to be retained?<textarea name="retain" maxlength="300" placeholder="Trees, existing materials, structures or views"></textarea></label><label class="field">What site conditions should inform the design?<textarea name="conditions" maxlength="300" placeholder="Sun, slope, drainage and construction access"></textarea></label><label class="field">Preferred project timing<input name="timing" maxlength="100"></label></details></section>
      <section class="planner-step" data-step="Garden style" hidden><h2 tabindex="-1">Find your garden style.</h2><fieldset><legend>Select a style for your brief.</legend><div class="style-options">${styles.map(s => `<label class="style-option"><input type="radio" name="style" value="${esc(s.name)}" required><span>${picture(s.image)}<strong>${esc(s.name)}</strong><small>${esc(s.note)}</small></span></label>`).join('')}</div></fieldset></section>
      <section class="planner-step" data-step="Scope & finishes" hidden><h2 tabindex="-1">Choose the details.</h2><fieldset><legend>What work are you considering? <small>Optional</small></legend><div class="options">${options('requirements', planner.requirements)}</div></fieldset><fieldset><legend>Materials <small>Optional</small></legend><div class="swatches">${palette('materials', planner.materials)}</div></fieldset><fieldset><legend>Colours <small>Optional</small></legend><div class="swatches">${palette('colours', planner.colours)}</div></fieldset><fieldset><legend>Garden features <small>Optional</small></legend><div class="options">${options('features', planner.features)}</div></fieldset>
      <div class="palette-preview"><h3>Material and colour study</h3><div class="garden-model" aria-hidden="true"><div class="model-ground"><i class="model-bed"></i><i class="model-path"></i><i class="model-plant"></i><i class="model-plant"></i><i class="model-plant"></i><i class="model-plant"></i><i class="model-plant"></i></div></div><p data-model-caption aria-live="polite">Limestone path and Eucalypt planting bed. Schematic preview.</p></div></section>
      <section class="planner-step" data-step="Budget & notes" hidden><h2 tabindex="-1">Set a budget.</h2><fieldset><legend>Indicative budget in AUD</legend><div class="options">${options('budget', planner.budgets, 'radio')}</div></fieldset><label class="field">Anything else to include? <small>Optional</small><textarea name="notes" rows="4" maxlength="600" placeholder="e.g. Retain the existing tree and add a shaded place to sit"></textarea></label></section>
      <section class="planner-step" data-step="Demo quotation" hidden><h2 tabindex="-1">Review your brief.</h2><div class="brief-summary" data-review></div><p class="truth-note">This is a simulated quotation request. No details are sent or saved by VERDANT. A download stays on your device.</p></section>
      <p class="form-error" data-form-error role="alert"></p>
      <div class="planner-actions"><button class="text-link" type="button" data-back hidden>← Back</button><button class="button button-dark" type="submit" data-next>Continue <span aria-hidden="true">→</span></button></div>
    </form>
    <section class="planner-result" hidden><div role="status"><p class="eyebrow">Simulation complete</p><h2 tabindex="-1">Your brief is ready.</h2><p>A quotation request was simulated in this browser. No enquiry was sent and no quote was issued.</p></div><div class="brief-summary" data-result></div><div class="planner-actions"><button type="button" class="button button-dark" data-download>Download brief ↓</button><button type="button" class="text-link" data-edit>Edit your selections</button></div></section>
    </div><aside class="planner-aside" aria-label="Garden inspiration"><div class="photo-mask">${picture('courtyard', 'planner-preview')}</div><div class="planner-aside-copy">${note('Garden inspiration')}<h2 data-preview-title>Find your direction.</h2><p data-preview-note>See how a palette of planting and materials can shape the feel of an outdoor space.</p>${link('Browse the project gallery', 'projects')}</div></aside></section>
    <section class="booking" id="booking"><div class="wrap booking-grid"><div>${note('Consultation booking demo')}<h2>Make time to talk.</h2><p>Choose a date, a time and a consultation format to see the booking experience. All times are Melbourne local time. Allow 30 minutes to discuss your site, priorities and next steps. No appointment will be made.</p></div>
    <form class="booking-form" autocomplete="off" hidden><label class="field">Demo date<input type="date" name="date" required></label><label class="field">Time<select name="time" required><option value="">Choose a time</option>${planner.slots.map(s => `<option>${esc(s)}</option>`).join('')}</select></label><label class="field">Consultation format<select name="format" required><option>Phone consultation</option><option>Video consultation</option><option>Site visit</option></select></label><button class="button button-gold" type="submit">Simulate booking ${arrow}</button><p class="booking-status" role="status"></p><button type="button" class="text-link booking-clear" hidden>Clear demo booking</button></form>
    </div></section>
    <script id="planner-config" type="application/json">${JSON.stringify(styles.map(s => ({ ...s, picture: base + 'assets/' + site.images[s.image].file, alt: site.images[s.image].alt }))).replace(/</g, '\\u003c')}</script>`;

  const service = services.find(s => s.slug === route);
  const study = projects.find(p => route === 'projects/' + p.slug);
  const pages = { '': home, projects: projectPage, about, 'service-areas': areaPage,
    faq: faqPage, 'garden-studio': () => studioPage({note,href}), consultation, contact: contactPage };
  const [title, description] = service ? [service.name, service.lead] : study ? [study.name, study.detail] : seo[route];
  const render = service ? () => serviceBody(service) : study ? () => studyPage(study) : pages[route];
  const pageTitle = `${title} | ${site.name}`;
  const canonical = site.url ? new URL(route ? route + '/' : './', site.url.replace(/\/*$/, '/')).href : '';
  return `<!doctype html>
<html lang="${esc(site.language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="${esc(site.theme.forest)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="${esc(site.name)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(new URL(base + 'assets/' + site.images[study?.image || 'pavilion'].file, canonical).href)}">` : ''}
<link rel="icon" href="${base}assets/verdant.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/site.css"><link rel="stylesheet" href="${base}assets/theme.css">
<link rel="stylesheet" href="${base}assets/architecture.css"><link rel="preload" href="${base}assets/cormorant.woff2" as="font" type="font/woff2" crossorigin>
${!route || route==='garden-studio' ? `<script type="module" src="${base}assets/experience.js"></script>` : ''}
<script src="${base}assets/site.js" type="module"></script>
${route === 'consultation' ? `<script src="${base}assets/planner.js" type="module"></script>` : ''}
</head><body class="${route ? 'inner-page page-' + route : 'home-page'}">
<a href="#main" class="skip-link">Skip to content</a>${header}<main id="main">${render()}</main>${footer}</body></html>`;
}
