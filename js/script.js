document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, context = document) => context.querySelector(selector);

  const mobileMenu = $('#mobile-menu') || $('#mobile-nav-drawer');
  const menuOpenButton = $('#mobile-menu-open-btn');
  const menuCloseButton = $('#mobile-menu-close-btn');
  const menuBackdrop = mobileMenu?.querySelector('.mobile-menu-backdrop') || $('#mobile-nav-backdrop');

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }, 250);
  }

  if (menuOpenButton && mobileMenu) {
    menuOpenButton.addEventListener('click', () => {
      mobileMenu.classList.remove('hidden');
      requestAnimationFrame(() => mobileMenu.classList.add('open'));
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  }

  if (menuCloseButton) menuCloseButton.addEventListener('click', closeMenu);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  const mobileSearchBar = $('#mobile-search-bar');
  const mobileSearchToggle = $('#mobile-search-toggle');
  if (mobileSearchBar && mobileSearchToggle) {
    mobileSearchToggle.addEventListener('click', () => {
      mobileSearchBar.classList.toggle('hidden');
      if (!mobileSearchBar.classList.contains('hidden')) {
        $('#mobile-search-input')?.focus();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
});
