/* =========================================
   NOVA SHOP — script.js
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* -----------------------------------------
     Mobile Menu
     ----------------------------------------- */
  const mobileMenu = $('#mobile-menu');
  const mobileMenuOpenBtn = $('#mobile-menu-open-btn');
  const mobileMenuCloseBtn = $('#mobile-menu-close-btn');
  const mobileMenuBackdrop = mobileMenu ? $('.mobile-menu-backdrop', mobileMenu) : null;

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('hidden');
    requestAnimationFrame(() => mobileMenu.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
      document.body.style.overflow = '';
    }, 250);
  }

  if (mobileMenuOpenBtn) mobileMenuOpenBtn.addEventListener('click', openMobileMenu);
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', closeMobileMenu);
  if (mobileMenuBackdrop) mobileMenuBackdrop.addEventListener('click', closeMobileMenu);

  $$('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* -----------------------------------------
     Mobile Search Bar
     ----------------------------------------- */
  const mobileSearchToggle = $('#mobile-search-toggle');
  const mobileSearchBar = $('#mobile-search-bar');

  if (mobileSearchToggle && mobileSearchBar) {
    mobileSearchToggle.addEventListener('click', () => {
      mobileSearchBar.classList.toggle('hidden');
      if (!mobileSearchBar.classList.contains('hidden')) {
        const input = $('#mobile-search-input');
        if (input) input.focus();
      }
    });
  }

  /* -----------------------------------------
     Search Inputs
     ----------------------------------------- */
  const desktopSearchInput = $('#desktop-search-input');
  const mobileSearchInput = $('#mobile-search-input');

  function handleSearch(e) {
    const q = e.target.value.trim().toLowerCase();
    $$('.product-card').forEach(card => {
      const name = (card.querySelector('.product-name')?.textContent || '').toLowerCase();
      const category = (card.querySelector('.product-category')?.textContent || '').toLowerCase();
      const match = !q || name.includes(q) || category.includes(q);
      card.style.display = match ? '' : 'none';
    });
  }

  if (desktopSearchInput) desktopSearchInput.addEventListener('input', handleSearch);
  if (mobileSearchInput) mobileSearchInput.addEventListener('input', handleSearch);

  /* -----------------------------------------
     Featured Product Filters
     ----------------------------------------- */
  const filterBtns = $$('.filter-btn');
  const productCards = $$('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('filter-btn-active'));
      btn.classList.add('filter-btn-active');

      const filter = btn.dataset.filter;
      productCards.forEach(card => {
        const cat = card.dataset.category || '';
        const show = filter === 'all' || cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* -----------------------------------------
     Category Filter (from category cards)
     ----------------------------------------- */
  $$('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const filter = card.dataset.categoryFilter;
      if (!filter) return;
      const matchingBtn = filterBtns.find(b => b.dataset.filter === filter);
      if (matchingBtn) matchingBtn.click();
    });
  });

  /* -----------------------------------------
     Wishlist Toggle
     ----------------------------------------- */
  $$('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
    });
  });

  /* -----------------------------------------
     Add to Cart
     ----------------------------------------- */
  $$('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      if (!name || isNaN(price)) return;

      const card = btn.closest('.product-card');
      const image = card ? card.querySelector('.product-image')?.src : '';
      const category = card?.querySelector('.product-category')?.textContent.trim() || '';
      const id = `home:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      window.NovaCart.addItem({ id, name, category, price, image });
      showToast(`${name} added to cart`);
    });
  });

  /* -----------------------------------------
     Escape key closes drawers
     ----------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
    }
  });
});