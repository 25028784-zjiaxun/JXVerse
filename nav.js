/* Shared Top Navigation interaction (mobile menu + Projects dropdown) */
(() => {
  const nav = document.querySelector('.top-nav');
  if (!nav) return;

  const toggle = nav.querySelector('.nav-toggle');
  const dropItem = nav.querySelector('.nav-item-drop');
  const dropTrigger = dropItem?.querySelector('.nav-link');

  const setMenuOpen = (open) => {
    nav.classList.toggle('menu-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };

  toggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!nav.classList.contains('menu-open'));
  });

  if (dropItem && dropTrigger) {
    dropTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        dropItem.classList.add('is-open');
        dropItem.querySelector('.nav-dropdown a')?.focus();
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.top-nav')) {
      setMenuOpen(false);
      dropItem?.classList.remove('is-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      dropItem?.classList.remove('is-open');
    }
  });
})();
