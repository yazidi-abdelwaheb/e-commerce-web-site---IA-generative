/* =========================================
   NOVA SHOP — script.js (Checkout Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Cart Items (mirrors cart page)
     ----------------------------------------- */
  const CART_ITEMS = [
    { id: 1, name: "Studio Wireless Headphones", category: "Electronics", price: 249.00, qty: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80" },
    { id: 3, name: "Tailored Navy Overshirt", category: "Fashion", price: 135.00, qty: 1, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200&q=80" },
    { id: 8, name: "Riviera Polarized Sunglasses", category: "Accessories", price: 89.00, qty: 1, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&q=80" }
  ];

  const PROMO_APPLIED = true; // Assume NOVA10 was applied on cart page

  /* -----------------------------------------
     DOM References
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const checkoutItemsEl = $('#checkout-items');
  const summarySubtotal = $('#summary-subtotal');
  const summaryShipping = $('#summary-shipping');
  const summaryDiscount = $('#summary-discount');
  const summaryTotal = $('#summary-total');
  const cartCountBadge = $('#cart-count-badge');
  const checkoutForm = $('#checkout-main-form');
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
     Render Order Summary
     ----------------------------------------- */
  function getDeliveryFee() {
    const selected = document.querySelector('input[name="deliveryMethod"]:checked');
    return selected && selected.value === 'express' ? 15 : 0;
  }

  function renderSummary() {
    const totalQty = CART_ITEMS.reduce((sum, i) => sum + i.qty, 0);
    if (cartCountBadge) {
      const span = cartCountBadge.querySelector('span');
      if (span) span.textContent = totalQty;
    }

    if (checkoutItemsEl) {
      checkoutItemsEl.innerHTML = CART_ITEMS.map(item => `
        <div class="checkout-item">
          <img src="${item.image}" alt="${item.name}" class="checkout-item-image">
          <div class="checkout-item-info">
            <p class="checkout-item-name">${item.name}</p>
            <p class="checkout-item-meta">Qty: ${item.qty} · ${item.category}</p>
          </div>
          <span class="checkout-item-price">${(item.price * item.qty).toFixed(2)} TND</span>
        </div>
      `).join('');
    }

    const subtotal = CART_ITEMS.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryFee = getDeliveryFee();
    const discount = PROMO_APPLIED ? subtotal * 0.1 : 0;
    const total = subtotal + deliveryFee - discount;

    if (summarySubtotal) summarySubtotal.textContent = `${subtotal.toFixed(2)} TND`;
    if (summaryShipping) summaryShipping.textContent = deliveryFee === 0 ? 'Free (0.00 TND)' : `${deliveryFee.toFixed(2)} TND`;
    if (summaryDiscount) summaryDiscount.textContent = discount > 0 ? `-${discount.toFixed(2)} TND` : '0.00 TND';
    if (summaryTotal) summaryTotal.textContent = `${total.toFixed(2)} TND`;
  }

  /* -----------------------------------------
     Delivery Method Radios
     ----------------------------------------- */
  const deliveryRadios = $$('input[name="deliveryMethod"]');
  deliveryRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      deliveryRadios.forEach(r => {
        const card = r.closest('.radio-card');
        if (card) card.classList.toggle('radio-card-active', r.checked);
      });
      renderSummary();
    });
  });

  /* -----------------------------------------
     Payment Method Radios
     ----------------------------------------- */
  const paymentRadios = $$('input[name="paymentMethod"]');
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      paymentRadios.forEach(r => {
        const card = r.closest('.radio-card');
        if (card) card.classList.toggle('radio-card-active', r.checked);
      });
    });
  });

  /* -----------------------------------------
     Submit Order
     ----------------------------------------- */
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const terms = $('#terms-checkbox');
      if (terms && !terms.checked) {
        showToast('Please accept the Terms and Conditions');
        return;
      }
      showToast('Order placed successfully (simulated)');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1200);
    });
  }

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  renderSummary();
});