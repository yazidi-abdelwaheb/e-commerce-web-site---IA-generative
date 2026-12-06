document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const mobileMenu = $('#mobile-menu');
  const menuOpenButton = $('#mobile-menu-open-btn');
  const menuCloseButton = $('#mobile-menu-close-btn');
  const menuBackdrop = mobileMenu ? $('.mobile-menu-backdrop', mobileMenu) : null;

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
      document.body.style.overflow = '';
    }, 250);
  }

  if (menuOpenButton && mobileMenu) {
    menuOpenButton.addEventListener('click', () => {
      mobileMenu.classList.remove('hidden');
      requestAnimationFrame(() => mobileMenu.classList.add('open'));
      document.body.style.overflow = 'hidden';
    });
  }

  if (menuCloseButton) menuCloseButton.addEventListener('click', closeMenu);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeMenu);
  $$('.mobile-nav-link').forEach(link => link.addEventListener('click', closeMenu));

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

  function submitSearch(input) {
    const query = input?.value.trim();
    if (query) {
      window.location.href = `catalog.html?search=${encodeURIComponent(query)}`;
    }
  }

  ['desktop-search-input', 'mobile-search-input'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') submitSearch(input);
      });
    }
  });

  const accountButton = $('#account-btn');
  if (accountButton) {
    accountButton.addEventListener('click', () => {
      alert('Signed in as Guest Student (Demo)');
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
});
