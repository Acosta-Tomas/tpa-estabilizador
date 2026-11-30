document.querySelectorAll('[data-document-page]').forEach(page => {
  const outline = page.querySelector('[data-document-outline]');
  const opener = page.querySelector('[data-open-outline]');
  const closer = page.querySelector('[data-close-outline]');
  const links = [...outline.querySelectorAll('a[href^="#"]')];
  const desktop = window.matchMedia('(min-width: 1024px)');
  const previousOverflow = document.documentElement.style.overflow;

  function synchronizeState() {
    const modal = outline.matches(':modal');
    opener.setAttribute('aria-expanded', String(modal));
    document.documentElement.style.overflow = modal ? 'hidden' : previousOverflow;
  }
  function synchronizeLayout() {
    if (desktop.matches) {
      if (outline.matches(':modal')) outline.close();
      outline.setAttribute('role', 'complementary');
      if (!outline.open) outline.show();
    } else {
      outline.setAttribute('role', 'dialog');
      if (outline.open && !outline.matches(':modal')) outline.close();
    }
    synchronizeState();
  }
  function highlightLocation() {
    const target = decodeURIComponent(location.hash);
    links.forEach(link => {
      if (decodeURIComponent(link.hash) === target) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  opener.addEventListener('click', () => {
    if (desktop.matches) return;
    outline.showModal();
    synchronizeState();
  });
  closer.addEventListener('click', () => { if (!desktop.matches) outline.close(); });
  outline.addEventListener('cancel', event => { if (desktop.matches) event.preventDefault(); });
  outline.addEventListener('close', synchronizeState);
  outline.addEventListener('click', event => {
    if (desktop.matches || event.target !== outline) return;
    const rect = outline.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) outline.close();
  });
  links.forEach(link => link.addEventListener('click', () => {
    if (!desktop.matches && outline.matches(':modal')) outline.close();
  }));
  desktop.addEventListener('change', synchronizeLayout);
  window.addEventListener('hashchange', highlightLocation);
  synchronizeLayout();
  highlightLocation();
});
