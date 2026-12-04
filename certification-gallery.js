(() => {
  const gallery = document.querySelector('.credential-gallery');
  if (!gallery) return;

  const track = gallery.querySelector('.credential-track');
  const entries = Array.from(track.querySelectorAll('.credential-entry'));
  const controls = gallery.querySelector('.credential-controls');
  const previous = controls.querySelector('[data-page="previous"]');
  const next = controls.querySelector('[data-page="next"]');
  const position = controls.querySelector('.credential-position');
  const size = controls.querySelector('input[type="range"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const last = entries.length - 1;
  let current = 0;
  let destination = null;

  function showPosition(index) {
    current = index;
    previous.disabled = index === 0;
    next.disabled = index === last;
    const label = (index + 1) + ' / ' + entries.length;
    if (position.textContent !== label) position.textContent = label;
    entries.forEach((entry, i) => { entry.tabIndex = i === index ? 0 : -1; });
  }

  function goTo(index, moveFocus = false) {
    index = Math.max(0, Math.min(index, last));
    destination = index;
    showPosition(index);
    if (moveFocus) entries[index].focus({ preventScroll: true });
    track.scrollTo({
      left: entries[index].parentElement.offsetLeft - entries[0].parentElement.offsetLeft,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  }

  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  track.addEventListener('keydown', event => {
    const targets = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last };
    if (!Object.hasOwn(targets, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    goTo(targets[event.key], event.target !== track);
  });

  // A touch, wheel, or scrollbar gesture takes control of an in-flight button animation.
  for (const type of ['pointerdown', 'wheel']) {
    track.addEventListener(type, () => { destination = null; }, { passive: true });
  }
  track.addEventListener('scroll', () => {
    const width = track.getBoundingClientRect().width;
    if (!width) return;
    const index = Math.max(0, Math.min(last, Math.round(track.scrollLeft / width)));
    if (destination !== null && Math.abs(track.scrollLeft - destination * width) > 1) return;
    destination = null;
    if (index !== current) showPosition(index);
  }, { passive: true });

  // Keep the selected certificate centered as the frame or the viewport changes size.
  function alignCurrent() {
    destination = null;
    track.scrollTo({ left: entries[current].parentElement.offsetLeft - entries[0].parentElement.offsetLeft, behavior: 'instant' });
  }
  size.addEventListener('input', () => {
    const percentage = size.value + '%';
    gallery.style.setProperty('--frame-size', percentage);
    gallery.style.setProperty('--frame-limit', (22 * Number(size.value) / 75) + 'rem');
    size.setAttribute('aria-valuetext', percentage);
    alignCurrent();
  });
  new ResizeObserver(alignCurrent).observe(track);
  showPosition(0);
  controls.hidden = false;
})();
