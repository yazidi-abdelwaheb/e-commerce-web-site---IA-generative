/* =========================================
   NOVA SHOP — script.js (Product Detail Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Product Data
     ----------------------------------------- */
  const PRODUCTS = [
    { id: 1, name: "Studio Wireless Headphones", price: 249, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80" },
    { id: 2, name: "Pulse Active Smartwatch", price: 189, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80" },
    { id: 8, name: "Riviera Polarized Sunglasses", price: 89, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&q=80" }
  ];

  const CURRENT_PRODUCT_ID = 1;
  const CURRENT_PRODUCT = PRODUCTS.find(p => p.id === CURRENT_PRODUCT_ID);

  let cart = [
    { id: 1, qty: 1 },
    { id: 8, qty: 1 }
  ];

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const formatPrice = (n) => `${n.toFixed(0)} TND`;
  const formatPriceDecimal = (n) => `${n.toFixed(2)} TND`;

  /* -----------------------------------------
     Toast
     ----------------------------------------- */
  const toastEl = $('#toast-notification');
  const toastMsgEl = $('#toast-message');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = msg;
    toastEl.classList.remove('hidden');
    requestAnimationFrame(() => toastEl.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => toastEl.classList.add('hidden'), 250);
    }, 2400);
  }

  /* -----------------------------------------
     Product Gallery
     ----------------------------------------- */
  const mainImage = $('#main-product-image');
  const thumbs = $$('.thumbnail-item');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const src = thumb.dataset.thumbSrc;
      if (src && mainImage) {
        mainImage.src = src;
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      }
    });
  });

  /* -----------------------------------------
     Quantity Control
     ----------------------------------------- */
  const qtyInput = $('#qty-input');
  const qtyDec = $('#qty-decrease');
  const qtyInc = $('#qty-increase');

  function getQty() {
    const v = parseInt(qtyInput?.value || '1', 10);
    return isNaN(v) ? 1 : Math.min(Math.max(v, 1), 99);
  }

  if (qtyDec) qtyDec.addEventListener('click', () => {
    if (qtyInput) qtyInput.value = Math.max(1, getQty() - 1);
  });
  if (qtyInc) qtyInc.addEventListener('click', () => {
    if (qtyInput) qtyInput.value = Math.min(99, getQty() + 1);
  });
  if (qtyInput) qtyInput.addEventListener('change', () => {
    qtyInput.value = getQty();
  });

  /* -----------------------------------------
     Wishlist Toggle
     ----------------------------------------- */
  const wishlistBtn = $('#wishlist-detail');
  let isWished = false;
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      isWished = !isWished;
      wishlistBtn.classList.toggle('active', isWished);
      showToast(isWished ? 'Saved to wishlist' : 'Removed from wishlist');
    });
  }

  /* -----------------------------------------
     Add to Cart
     ----------------------------------------- */
  const addToCartBtn = $('#add-to-cart-detail');
  if (addToCartBtn && CURRENT_PRODUCT) {
    addToCartBtn.addEventListener('click', () => {
      const qty = getQty();
      const existing = cart.find(c => c.id === CURRENT_PRODUCT.id);
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({ id: CURRENT_PRODUCT.id, qty });
      }
      updateCartUI();
      showToast(`${qty} × "${CURRENT_PRODUCT.name}" added to cart`);
    });
  }

  /* -----------------------------------------
     Tabs
     ----------------------------------------- */
  const tabBtns = $$('.tab-btn');
  const tabPanels = $$('.tab-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('tab-btn-active'));
      btn.classList.add('tab-btn-active');
      tabPanels.forEach(p => {
        p.classList.toggle('hidden', p.id !== `tab-${target}`);
      });
    });
  });

  /* -----------------------------------------
     Cart UI
     ----------------------------------------- */
  const cartBadge = $('#cart-count-badge');
  const cartItemsContainer = $('#cart-items-container');
  const cartSubtotalEl = $('#cart-subtotal');
  const shippingProgressEl = $('#shipping-progress-bar');
  const checkoutOpenBtn = $('#checkout-open-btn');

  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const badgeSpan = cartBadge ? cartBadge.querySelector('span') : null;
    if (badgeSpan) badgeSpan.textContent = totalCount;
    if (cartBadge) cartBadge.classList.toggle('hidden', totalCount === 0);

    const subtotal = cart.reduce((sum, item) => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      return sum + (prod ? prod.price * item.qty : 0);
    }, 0);

    if (cartSubtotalEl) cartSubtotalEl.textContent = formatPriceDecimal(subtotal);
    if (checkoutOpenBtn) checkoutOpenBtn.disabled = cart.length === 0;

    if (shippingProgressEl) {
      if (subtotal >= 150) {
        shippingProgressEl.innerHTML = `<span class="text-success">You unlocked Free Shipping!</span>`;
      } else {
        const remaining = (150 - subtotal).toFixed(0);
        shippingProgressEl.innerHTML = `Add <span class="text-primary">${remaining} TND</span> more for free shipping.`;
      }
    }

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <span class="material-symbols-outlined" aria-hidden="true">shopping_bag</span>
          <p class="cart-empty-title">Your cart is empty</p>
          <p class="cart-empty-text">Add catalog items to test the simulated checkout.</p>
        </div>
      `;
      return;
    }

    cartItemsContainer.innerHTML = cart.map(item => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      if (!prod) return '';
      return `
        <div class="cart-item">
          <img src="${prod.image}" alt="${prod.name}" class="cart-item-image">
          <div class="cart-item-info">
            <h4 class="cart-item-name">${prod.name}</h4>
            <p class="cart-item-price">${formatPrice(prod.price)}</p>
            <div class="cart-item-qty">
              <button type="button" data-qty-dec="${prod.id}" aria-label="Decrease quantity" class="qty-btn">−</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" data-qty-inc="${prod.id}" aria-label="Increase quantity" class="qty-btn">+</button>
            </div>
          </div>
          <button type="button" data-remove-id="${prod.id}" aria-label="Remove item" class="cart-item-remove">
            <span class="material-symbols-outlined" aria-hidden="true">delete</span>
          </button>
        </div>
      `;
    }).join('');
  }

  /* -----------------------------------------
     Cart Item Events
     ----------------------------------------- */
  if (cartItemsContainer) cartItemsContainer.addEventListener('click', (e) => {
    const decBtn = e.target.closest('[data-qty-dec]');
    const incBtn = e.target.closest('[data-qty-inc]');
    const remBtn = e.target.closest('[data-remove-id]');
    if (decBtn) {
      const id = Number(decBtn.dataset.qtyDec);
      const item = cart.find(c => c.id === id);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
        updateCartUI();
      }
    } else if (incBtn) {
      const id = Number(incBtn.dataset.qtyInc);
      const item = cart.find(c => c.id === id);
      if (item) {
        item.qty += 1;
        updateCartUI();
      }
    } else if (remBtn) {
      const id = Number(remBtn.dataset.removeId);
      cart = cart.filter(c => c.id !== id);
      updateCartUI();
    }
  });

  /* -----------------------------------------
     Drawers
     ----------------------------------------- */
  function openDrawer(drawer) {
    if (!drawer) return;
    drawer.classList.remove('hidden');
    requestAnimationFrame(() => drawer.classList.add('open'));
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer(drawer) {
    if (!drawer) return;
    drawer.classList.remove('open');
    setTimeout(() => {
      drawer.classList.add('hidden');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }, 250);
  }

  /* Mobile Nav */
  const mobileNavDrawer = $('#mobile-nav-drawer');
  const mobileMenuOpenBtn = $('#mobile-menu-open-btn');
  const mobileMenuCloseBtn = $('#mobile-menu-close-btn');
  const mobileNavBackdrop = $('#mobile-nav-backdrop');
  if (mobileMenuOpenBtn) mobileMenuOpenBtn.addEventListener('click', () => openDrawer(mobileNavDrawer));
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', () => closeDrawer(mobileNavDrawer));
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', () => closeDrawer(mobileNavDrawer));

  /* Mobile Search */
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

  /* Cart Drawer */
  const cartDrawer = $('#cart-drawer');
  const cartOpenBtn = $('#cart-open-btn');
  const cartCloseBtn = $('#cart-close-btn');
  const cartBackdrop = $('#cart-backdrop');
  if (cartOpenBtn) cartOpenBtn.addEventListener('click', () => openDrawer(cartDrawer));
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => closeDrawer(cartDrawer));
  if (cartBackdrop) cartBackdrop.addEventListener('click', () => closeDrawer(cartDrawer));

  /* Checkout */
  if (checkoutOpenBtn) checkoutOpenBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Your cart is empty');
      return;
    }
    showToast('Checkout not implemented in this demo');
  });

  /* Account */
  const accountBtn = $('#account-btn');
  if (accountBtn) accountBtn.addEventListener('click', () => {
    showToast('Signed in as Guest Student (Demo)');
  });

  /* Search (simple filter on related products) */
  const desktopSearchInput = $('#header-search-input');
  const mobileSearchInput = $('#mobile-search-input');
  function handleSearch(e) {
    const q = e.target.value.trim().toLowerCase();
    $$('.related-card').forEach(card => {
      const name = (card.querySelector('.related-name')?.textContent || '').toLowerCase();
      const match = !q || name.includes(q);
      card.style.display = match ? '' : 'none';
    });
  }
  if (desktopSearchInput) desktopSearchInput.addEventListener('input', handleSearch);
  if (mobileSearchInput) mobileSearchInput.addEventListener('input', handleSearch);

  /* Escape closes drawers */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer(mobileNavDrawer);
      closeDrawer(cartDrawer);
    }
  });

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  updateCartUI();
});