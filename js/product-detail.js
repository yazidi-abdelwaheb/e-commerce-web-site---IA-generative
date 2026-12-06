/* =========================================
   NOVA SHOP — script.js (Product Detail Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Product Data
     ----------------------------------------- */
  const PRODUCTS = [
    { id: 1, name: "Studio Wireless Headphones", category: "Electronics", price: 249, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80" },
    { id: 2, name: "Pulse Active Smartwatch", category: "Electronics", price: 189, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80" },
    { id: 8, name: "Riviera Polarized Sunglasses", category: "Accessories", price: 89, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&q=80" }
  ];

  const CURRENT_PRODUCT_ID = 1;
  const CURRENT_PRODUCT = PRODUCTS.find(p => p.id === CURRENT_PRODUCT_ID);

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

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
      window.NovaCart.addItem({
        id: `catalog:${CURRENT_PRODUCT.id}`,
        name: CURRENT_PRODUCT.name,
        category: CURRENT_PRODUCT.category,
        price: CURRENT_PRODUCT.price,
        image: CURRENT_PRODUCT.image
      }, qty);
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
    }
  });
});