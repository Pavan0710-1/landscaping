document.documentElement.classList.add('js-ready');

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-navigation');
if (menu && nav) {
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  menu.addEventListener('click', () =>
    setMenu(menu.getAttribute('aria-expanded') !== 'true'),
  );
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      menu.getAttribute('aria-expanded') === 'true'
    ) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 710px)').addEventListener('change', () =>
    setMenu(false),
  );
}

if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('awaiting');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.09 },
  );
  document.documentElement.classList.add('motion-ready');
  for (const el of document.querySelectorAll('.reveal')) {
    if (el.getBoundingClientRect().top < innerHeight * 0.96) continue;
    el.classList.add('awaiting');
    observer.observe(el);
  }
  motion.addEventListener('change', (event) => {
    if (event.matches) return;
    document.documentElement.classList.remove('motion-ready');
    observer.disconnect();
  });
}

for (const comparison of document.querySelectorAll('[data-comparison]')) {
  const slider = comparison.querySelector('input');
  const stage = comparison.querySelector('.comparison-stage');
  const update = () => {
    comparison.style.setProperty('--split', slider.value + '%');
    slider.setAttribute(
      'aria-valuetext',
      slider.value + '% before, ' + (100 - Number(slider.value)) + '% after',
    );
  };
  slider.addEventListener('input', update);
  comparison.querySelector('.compare-options').hidden = false;
  for (const button of comparison.querySelectorAll('[data-split]')) {
    button.addEventListener('click', () => {
      slider.focus({ preventScroll: true });
      slider.value = button.dataset.split;
      update();
      button.focus({ preventScroll: true });
    });
  }
  // Scroll can introduce the transformation until the visitor takes control.
  if (motion.matches) {
    let pending = 0;
    function progress() {
      pending = 0;
      const bounds = stage.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0) return;
      const ratio = Math.max(
        0,
        Math.min(1, (innerHeight * 0.87 - bounds.top) / (innerHeight * 0.64)),
      );
      slider.value = String(Math.round(72 - ratio * 45));
      update();
    }
    function queue() {
      if (!pending) pending = requestAnimationFrame(progress);
    }
    function stop() {
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
      if (pending) cancelAnimationFrame(pending);
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    slider.addEventListener('pointerdown', stop, { once: true });
    slider.addEventListener('focus', stop, { once: true });
    motion.addEventListener('change', stop, { once: true });
    queue();
  }
}

const filters = [...document.querySelectorAll('[data-filter]')];
if (filters.length) {
  filters[0].parentElement.hidden = false;
  const status = document.querySelector('[data-filter-status]');
  const cards = [...document.querySelectorAll('[data-filter-item]')];
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      for (const button of filters)
        button.setAttribute('aria-pressed', String(button === filter));
      for (const card of cards)
        card.hidden =
          filter.dataset.filter !== 'All' &&
          card.dataset.filterItem !== filter.dataset.filter;
      const count = cards.filter((card) => !card.hidden).length;
      status.textContent =
        count + (count === 1 ? ' project shown' : ' projects shown');
    });
  }
}

const dialog = document.querySelector('.project-dialog');
if (dialog && typeof dialog.showModal === 'function') {
  const panels = [...dialog.querySelectorAll('[data-project-panel]')];
  const close = dialog.querySelector('.dialog-close');
  const triggers = [...document.querySelectorAll('[data-project]')];
  let current = 0;
  let trigger = null;

  function showPanel(index) {
    current = (index + panels.length) % panels.length;
    dialog.scrollTop = 0;
    for (const [i, panel] of panels.entries()) panel.hidden = i !== current;
    dialog.removeAttribute('aria-label');
    dialog.setAttribute(
      'aria-labelledby',
      panels[current].querySelector('h2').id,
    );
  }
  function openProject(slug, opener) {
    const index = panels.findIndex(
      (panel) => panel.dataset.projectPanel === slug,
    );
    if (index < 0) return;
    trigger = opener;
    showPanel(index);
    if (!dialog.open) dialog.showModal();
    close.focus();
  }
  for (const link of triggers) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      openProject(link.dataset.project, link);
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener('close', () =>
    trigger?.focus({ preventScroll: true }),
  );
  dialog
    .querySelector('[data-project-prev]')
    .addEventListener('click', () => showPanel(current - 1));
  dialog
    .querySelector('[data-project-next]')
    .addEventListener('click', () => showPanel(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPanel(current - 1);
    if (event.key === 'ArrowRight') showPanel(current + 1);
  });
  if (document.body.classList.contains('page-projects')) {
    const openLinkedProject = () => {
      const slug = location.hash.slice(1);
      if (slug)
        openProject(
          slug,
          triggers.find((link) => link.dataset.project === slug),
        );
    };
    openLinkedProject();
    addEventListener('hashchange', openLinkedProject);
  }
}
