(() => {
  const gallery = document.querySelector('.credential-gallery');
  if (!gallery) return;

  const track = gallery.querySelector('.credential-track');
  const cards = Array.from(track.children);
  const controls = gallery.querySelector('.credential-controls');
  const previous = controls.querySelector('[data-page="previous"]');
  const next = controls.querySelector('[data-page="next"]');
  const position = controls.querySelector('.credential-position');
  const size = controls.querySelector('input[type="range"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let destination = null;

  function maxScroll() {
    return Math.max(0, track.scrollWidth - track.clientWidth);
  }

  function update() {
    const left = track.scrollLeft;
    const right = left + track.clientWidth;
    const visible = cards.filter(card =>
      card.offsetLeft + card.offsetWidth > left + 2 && card.offsetLeft < right - 2
    );
    if (!visible.length) return;
    const first = cards.indexOf(visible[0]) + 1;
    const last = first + visible.length - 1;
    const label = (first === last ? first : first + '–' + last) + ' / ' + cards.length;
    if (position.textContent !== label) position.textContent = label;
    previous.disabled = left <= 1;
    next.disabled = left >= maxScroll() - 1;
    if (Math.abs(left - destination) < 2) destination = null;
  }

  function slideTo(left, animate = true) {
    destination = Math.max(0, Math.min(maxScroll(), left));
    track.scrollTo({ left: destination, behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
  }

  function advance(direction, byPage) {
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const count = byPage ? Math.max(1, Math.floor((track.clientWidth + stride - cards[0].offsetWidth) / stride)) : 1;
    const from = (destination ?? track.scrollLeft) / stride;
    const index = direction > 0 ? Math.floor(from + .01) + count : Math.ceil(from - .01) - count;
    slideTo(index * stride);
  }

  previous.addEventListener('click', () => advance(-1, true));
  next.addEventListener('click', () => advance(1, true));
  track.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (!['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(key)) return;
    event.preventDefault();
    const focused = cards.indexOf(event.target.closest('.credential-slide'));
    if (focused >= 0) {
      let index = focused + (key === 'ArrowLeft' ? -1 : 1);
      if (key === 'Home') index = 0;
      if (key === 'End') index = cards.length - 1;
      const card = cards[Math.max(0, Math.min(cards.length - 1, index))];
      card.querySelector('a').focus({ preventScroll: true });
      slideTo(card.offsetLeft);
    } else if (key === 'Home' || key === 'End') {
      slideTo(key === 'Home' ? 0 : maxScroll());
    } else {
      advance(key === 'ArrowLeft' ? -1 : 1, false);
    }
  });

  for (const type of ['pointerdown', 'wheel', 'focusin']) {
    track.addEventListener(type, () => { destination = null; }, { passive: true });
  }
  track.addEventListener('scroll', update, { passive: true });
  size.addEventListener('input', () => {
    const first = cards.find(card => card.offsetLeft + card.offsetWidth / 2 >= track.scrollLeft) || cards[0];
    const atEnd = track.scrollLeft >= maxScroll() - 1;
    const scale = Number(size.value) / 75;
    gallery.style.setProperty('--card-width', 11.5 * scale + 'rem');
    gallery.style.setProperty('--card-share', 46 * scale + '%');
    size.setAttribute('aria-valuetext', size.value + '%');
    slideTo(atEnd ? maxScroll() : first.offsetLeft, false);
    update();
  });

  controls.hidden = false;
  new ResizeObserver(update).observe(track);
  update();
})();
