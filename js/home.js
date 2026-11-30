/* =========================================
   NOVA SHOP — script.js
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     State
     ----------------------------------------- */
  const cart = [
    { id: 'p1', name: 'Aura Wireless Headphones', price: 249, qty: 1, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80' },
    { id: 'p2', name: 'Minimal Chrono Watch', price: 189, qty: 1, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80' }
  ];

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const formatPrice = (n) => `${n} TND`;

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
     Cart Drawer
     ----------------------------------------- */
  const cartDrawer = $('#cart-drawer');
  const cartOpenBtn = $('#cart-open-btn');
  const cartCloseBtn = $('#cart-close-btn');
  const cartBackdrop = cartDrawer ? $('.cart-backdrop', cartDrawer) : null;
  const cartItemsEl = $('#cart-items');
  const cartTotalEl = $('#cart-total');
  const cartCountBadge = $('#cart-count-badge');

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('hidden');
    requestAnimationFrame(() => cartDrawer.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('open');
    setTimeout(() => {
      cartDrawer.classList.add('hidden');
      document.body.style.overflow = '';
    }, 250);
  }

  if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  /* -----------------------------------------
     Cart Render
     ----------------------------------------- */
  function renderCart() {
    if (!cartItemsEl) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
      cartItemsEl.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <img class="cart-item-image" src="${item.image}" alt="${item.name}">
          <div class="cart-item-info">
            <span class="cart-item-name">${item.name}</span>
            <span class="cart-item-price">${formatPrice(item.price)}</span>
            <div class="cart-item-qty">
              <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="cart-item-remove" data-action="remove" data-id="${item.id}" aria-label="Remove item">
            <span class="material-symbols-outlined" aria-hidden="true">delete</span>
          </button>
        </div>
      `).join('');
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (cartTotalEl) cartTotalEl.textContent = formatPrice(total);

    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountBadge) {
      const inner = cartCountBadge.querySelector('span');
      if (inner) inner.textContent = count;
      cartCountBadge.style.display = count > 0 ? '' : 'none';
    }
  }

  /* -----------------------------------------
     Cart Actions (event delegation)
     ----------------------------------------- */
  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (!action || !id) return;

      const item = cart.find(i => i.id === id);
      if (!item) return;

      if (action === 'inc') {
        item.qty += 1;
      } else if (action === 'dec') {
        item.qty -= 1;
        if (item.qty <= 0) {
          const idx = cart.indexOf(item);
          cart.splice(idx, 1);
        }
      } else if (action === 'remove') {
        const idx = cart.indexOf(item);
        cart.splice(idx, 1);
      }

      renderCart();
    });
  }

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

      const existing = cart.find(i => i.name === name);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          id: 'p' + Date.now(),
          name,
          price,
          qty: 1,
          image
        });
      }

      renderCart();
      showToast(`${name} added to cart`);
    });
  });

  /* -----------------------------------------
     Checkout
     ----------------------------------------- */
  const checkoutBtn = $('.cart-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Your cart is empty');
        return;
      }
      showToast('Checkout not implemented in this demo');
    });
  }

  /* -----------------------------------------
     Escape key closes drawers
     ----------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeCart();
    }
  });

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  renderCart();
});