/* =========================================
   NOVA SHOP — script.js (Cart Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Sample Items
     ----------------------------------------- */
  const SAMPLE_ITEMS = [
    { id: 'catalog:1', name: "Studio Wireless Headphones", category: "Electronics", price: 249.00, qty: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80" },
    { id: 'catalog:3', name: "Tailored Navy Overshirt", category: "Fashion", price: 135.00, qty: 1, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200&q=80" },
    { id: 'catalog:8', name: "Riviera Polarized Sunglasses", category: "Accessories", price: 89.00, qty: 1, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&q=80" }
  ];

  let cart = window.NovaCart.getItems();
  let promoApplied = false;

  /* -----------------------------------------
     DOM References
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const populatedView = $('#populated-cart-view');
  const emptyView = $('#empty-cart-view');
  const itemsListEl = $('#cart-items-list');
  const cartBadge = $('#cart-count-badge');
  const cartSubtitle = $('#cart-subtitle');
  const clearCartBtn = $('#clear-cart-btn');
  const shippingBannerText = $('#cart-shipping-banner-text');

  const summarySubtotal = $('#summary-subtotal');
  const summaryShipping = $('#summary-shipping');
  const summaryDiscount = $('#summary-discount');
  const summaryTotal = $('#summary-total');
  const promoForm = $('#promo-form');
  const promoInput = $('#promo-input');
  const promoFeedback = $('#promo-feedback');

  const checkoutModal = $('#checkout-modal');
  const checkoutTotalEl = $('#checkout-total');
  const checkoutForm = $('#checkout-form');
  const checkoutSuccess = $('#checkout-success');
  const toastEl = $('#toast-notification');
  const toastMsgEl = $('#toast-message');
  let toastTimer = null;

  /* -----------------------------------------
     Toast
     ----------------------------------------- */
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
     Render Cart
     ----------------------------------------- */
  function renderCart() {
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    if (cartBadge) {
      const badgeSpan = cartBadge.querySelector('span');
      if (badgeSpan) badgeSpan.textContent = totalQty;
      cartBadge.classList.toggle('hidden', totalQty === 0);
    }

    if (cart.length === 0) {
      if (populatedView) populatedView.classList.add('hidden');
      if (emptyView) emptyView.classList.remove('hidden');
      if (clearCartBtn) clearCartBtn.classList.add('hidden');
      if (cartSubtitle) cartSubtitle.textContent = '0 items in your cart';
      if (itemsListEl) itemsListEl.innerHTML = '';
      if (summarySubtotal) summarySubtotal.textContent = '0.00 TND';
      if (summaryShipping) summaryShipping.textContent = '0.00 TND';
      if (summaryDiscount) summaryDiscount.textContent = '0.00 TND';
      if (summaryTotal) summaryTotal.textContent = '0.00 TND';
      if (checkoutTotalEl) checkoutTotalEl.textContent = '0.00 TND';
      if (shippingBannerText) shippingBannerText.textContent = 'Your cart is empty.';
      return;
    }

    if (populatedView) populatedView.classList.remove('hidden');
    if (emptyView) emptyView.classList.add('hidden');
    if (clearCartBtn) clearCartBtn.classList.remove('hidden');
    if (cartSubtitle) {
      cartSubtitle.textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'} ready for simulated checkout`;
    }

    if (itemsListEl) {
      itemsListEl.innerHTML = cart.map(item => {
        const itemSubtotal = item.price * item.qty;
        return `
          <article class="cart-item-card">
            <img src="${item.image}" alt="${item.name}" class="cart-item-card-image">
            <div class="cart-item-card-info">
              <span class="cart-item-card-category">${item.category}</span>
              <h2 class="cart-item-card-name">${item.name}</h2>
              <p class="cart-item-card-price">Unit price: <strong>${item.price.toFixed(2)} TND</strong></p>
            </div>
            <div class="cart-item-card-controls">
              <div class="quantity-control">
                <button type="button" data-qty-dec="${item.id}" aria-label="Decrease quantity of ${item.name}" class="qty-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">remove</span>
                </button>
                <span class="qty-value">${item.qty}</span>
                <button type="button" data-qty-inc="${item.id}" aria-label="Increase quantity of ${item.name}" class="qty-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">add</span>
                </button>
              </div>
              <div class="cart-item-card-subtotal">
                <div class="cart-item-card-subtotal-info">
                  <span class="cart-item-card-subtotal-label">Subtotal</span>
                  <span class="cart-item-card-subtotal-value">${itemSubtotal.toFixed(2)} TND</span>
                </div>
                <button type="button" data-remove-id="${item.id}" aria-label="Remove ${item.name} from cart" class="cart-item-remove">
                  <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal >= 150 ? 0 : 7;
    const discount = promoApplied ? subtotal * 0.1 : 0;
    const total = subtotal + shipping - discount;

    if (summarySubtotal) summarySubtotal.textContent = `${subtotal.toFixed(2)} TND`;
    if (summaryShipping) summaryShipping.textContent = shipping === 0 ? 'Free (0.00 TND)' : `${shipping.toFixed(2)} TND`;
    if (summaryDiscount) summaryDiscount.textContent = discount > 0 ? `-${discount.toFixed(2)} TND` : '0.00 TND';
    if (summaryTotal) summaryTotal.textContent = `${total.toFixed(2)} TND`;
    if (checkoutTotalEl) checkoutTotalEl.textContent = `${total.toFixed(2)} TND`;

    if (shippingBannerText) {
      if (subtotal >= 150) {
        shippingBannerText.innerHTML = `<span class="text-success">Free shipping unlocked!</span> Your order qualifies for complimentary delivery across Tunisia.`;
      } else {
        const remaining = (150 - subtotal).toFixed(2);
        shippingBannerText.innerHTML = `Add <span class="text-primary">${remaining} TND</span> more to unlock free shipping.`;
      }
    }
  }

  /* -----------------------------------------
     Cart Items Events
     ----------------------------------------- */
  if (itemsListEl) itemsListEl.addEventListener('click', (e) => {
    const decBtn = e.target.closest('[data-qty-dec]');
    const incBtn = e.target.closest('[data-qty-inc]');
    const remBtn = e.target.closest('[data-remove-id]');

    if (decBtn) {
      const id = decBtn.dataset.qtyDec;
      const item = cart.find(c => c.id === id);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
        window.NovaCart.setItems(cart);
      }
    } else if (incBtn) {
      const id = incBtn.dataset.qtyInc;
      const item = cart.find(c => c.id === id);
      if (item) {
        item.qty += 1;
        window.NovaCart.setItems(cart);
      }
    } else if (remBtn) {
      const id = remBtn.dataset.removeId;
      cart = cart.filter(c => c.id !== id);
      showToast('Item removed from cart');
      window.NovaCart.setItems(cart);
    }
  });

  /* -----------------------------------------
     Promo Code
     ----------------------------------------- */
  if (promoForm) promoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = (promoInput?.value || '').trim().toUpperCase();
    if (code === 'NOVA10') {
      promoApplied = true;
      if (promoFeedback) {
        promoFeedback.textContent = 'Promo code NOVA10 applied (10% off).';
        promoFeedback.className = 'promo-feedback success';
      }
      showToast('10% discount applied');
    } else {
      promoApplied = false;
      if (promoFeedback) {
        promoFeedback.textContent = 'Invalid code. Try NOVA10 for 10% off.';
        promoFeedback.className = 'promo-feedback error';
      }
    }
    renderCart();
  });

  /* -----------------------------------------
     Clear / Restore Cart
     ----------------------------------------- */
  if (clearCartBtn) clearCartBtn.addEventListener('click', () => {
    promoApplied = false;
    window.NovaCart.clear();
  });

  const restoreBtn = $('#restore-demo-cart-btn');
  if (restoreBtn) restoreBtn.addEventListener('click', () => {
    window.NovaCart.setItems(SAMPLE_ITEMS);
  });

  /* -----------------------------------------
     Checkout Modal
     ----------------------------------------- */
  function openCheckout() {
    if (!checkoutModal) return;
    if (checkoutForm) checkoutForm.classList.remove('hidden');
    if (checkoutSuccess) checkoutSuccess.classList.add('hidden');
    checkoutModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeCheckout() {
    if (!checkoutModal) return;
    checkoutModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  const proceedBtn = $('#proceed-checkout-btn');
  const checkoutCloseBtn = $('#checkout-close-btn');
  const checkoutBackdrop = $('#checkout-backdrop');
  const checkoutDoneBtn = $('#checkout-done-btn');

  if (proceedBtn) proceedBtn.addEventListener('click', () => {
    window.location.href = 'checkout.html';
  });
  if (checkoutCloseBtn) checkoutCloseBtn.addEventListener('click', closeCheckout);
  if (checkoutBackdrop) checkoutBackdrop.addEventListener('click', closeCheckout);
  if (checkoutDoneBtn) checkoutDoneBtn.addEventListener('click', closeCheckout);

  if (checkoutForm) checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkoutForm.classList.add('hidden');
    if (checkoutSuccess) checkoutSuccess.classList.remove('hidden');
    promoApplied = false;
    window.NovaCart.clear();
  });

  /* -----------------------------------------
     Mobile Search & Nav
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

  const mobileNavDrawer = $('#mobile-nav-drawer');
  const mobileMenuOpenBtn = $('#mobile-menu-open-btn');
  const mobileMenuCloseBtn = $('#mobile-menu-close-btn');
  const mobileNavBackdrop = $('#mobile-nav-backdrop');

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

  if (mobileMenuOpenBtn) mobileMenuOpenBtn.addEventListener('click', () => openDrawer(mobileNavDrawer));
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', () => closeDrawer(mobileNavDrawer));
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', () => closeDrawer(mobileNavDrawer));

  /* -----------------------------------------
     Account & Escape
     ----------------------------------------- */
  const accountBtn = $('#account-btn');
  if (accountBtn) accountBtn.addEventListener('click', () => {
    showToast('Signed in as Guest Student (Demo)');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer(mobileNavDrawer);
      closeCheckout();
    }
  });

  window.addEventListener('nova-cart:change', () => {
    cart = window.NovaCart.getItems();
    renderCart();
  });

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  renderCart();
});