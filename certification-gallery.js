(() => {
  const section = document.getElementById('certifications');
  if (!section) return;

  const track = section.querySelector('.credential-track');
  const cards = Array.from(track.children);
  const controls = section.querySelector('.credential-controls');
  const previous = controls.querySelector('[data-page="previous"]');
  const next = controls.querySelector('[data-page="next"]');
  const position = controls.querySelector('.credential-position');
  const size = controls.querySelector('input[type="range"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const last = cards.length - 1;
  let current = 0;
  let target = null;
  let width = track.getBoundingClientRect().width;

  function select(index) {
    current = index;
    previous.disabled = index === 0;
    next.disabled = index === last;
    const label = (index + 1) + ' / ' + cards.length;
    if (position.textContent !== label) position.textContent = label;
    cards.forEach((card, i) => { card.querySelector('a').tabIndex = i === index ? 0 : -1; });
  }

  function goTo(index, animate = true) {
    target = Math.min(last, Math.max(0, index));
    select(target);
    track.scrollTo({
      left: cards[target].offsetLeft,
      behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'
    });
  }

  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  track.addEventListener('keydown', event => {
    const destinations = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last };
    if (!Object.hasOwn(destinations, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    goTo(destinations[event.key]);
    if (event.target.closest('a')) cards[current].querySelector('a').focus({ preventScroll: true });
  });

  for (const type of ['pointerdown', 'touchstart', 'wheel']) {
    track.addEventListener(type, () => { target = null; }, { passive: true });
  }
  track.addEventListener('scroll', () => {
    if (target !== null && Math.abs(track.scrollLeft - cards[target].offsetLeft) > 1) return;
    target = null;
    const nearest = Math.min(last, Math.max(0, Math.round(track.scrollLeft / track.getBoundingClientRect().width)));
    if (nearest !== current) select(nearest);
  }, { passive: true });

  size.addEventListener('input', () => {
    const scale = Number(size.value) / 75;
    section.style.setProperty('--frame-width', 26 * scale + 'rem');
    section.style.setProperty('--frame-share', Math.min(100, 92 * scale) + '%');
    size.setAttribute('aria-valuetext', size.value + '%');
    goTo(current, false);
  });
  new ResizeObserver(() => {
    const nextWidth = track.getBoundingClientRect().width;
    if (nextWidth !== width) {
      width = nextWidth;
      goTo(current, false);
    }
  }).observe(track);

  select(0);
  controls.hidden = false;
})();
