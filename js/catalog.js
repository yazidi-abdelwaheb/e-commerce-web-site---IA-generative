/* =========================================
   NOVA SHOP — script.js (Catalog Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Product Data
     ----------------------------------------- */
  const PRODUCTS = [
    { id: 1, name: "Studio Wireless Headphones", category: "Electronics", price: 249, prevPrice: 310, discount: "-20%", rating: 4.8, reviews: 124, inStock: true, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80" },
    { id: 2, name: "Pulse Active Smartwatch", category: "Electronics", price: 189, prevPrice: null, discount: null, rating: 4.7, reviews: 89, inStock: true, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80" },
    { id: 3, name: "Tailored Navy Overshirt", category: "Fashion", price: 135, prevPrice: 169, discount: "-20%", rating: 4.6, reviews: 64, inStock: true, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80" },
    { id: 4, name: "Classic Court Leather Sneakers", category: "Fashion", price: 179, prevPrice: null, discount: null, rating: 4.9, reviews: 152, inStock: true, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80" },
    { id: 5, name: "Nordic Brass Desk Lamp", category: "Home & Living", price: 119, prevPrice: 149, discount: "-20%", rating: 4.8, reviews: 47, inStock: true, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80" },
    { id: 6, name: "Echo Mini Bluetooth Speaker", category: "Electronics", price: 95, prevPrice: null, discount: null, rating: 4.5, reviews: 73, inStock: true, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80" },
    { id: 7, name: "Metro Commuter Backpack", category: "Accessories", price: 145, prevPrice: 185, discount: "-22%", rating: 4.7, reviews: 91, inStock: true, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80" },
    { id: 8, name: "Riviera Polarized Sunglasses", category: "Accessories", price: 89, prevPrice: null, discount: null, rating: 4.6, reviews: 58, inStock: true, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80" },
    { id: 9, name: "Aero True Wireless Earbuds", category: "Electronics", price: 129, prevPrice: 159, discount: "-19%", rating: 4.7, reviews: 112, inStock: true, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80" },
    { id: 10, name: "Essential Heavyweight Hoodie", category: "Fashion", price: 115, prevPrice: null, discount: null, rating: 4.8, reviews: 83, inStock: false, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80" },
    { id: 11, name: "Matte Ceramic Mug Set", category: "Home & Living", price: 55, prevPrice: null, discount: null, rating: 4.9, reviews: 41, inStock: true, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80" },
    { id: 12, name: "Heritage Leather Wristwatch", category: "Accessories", price: 295, prevPrice: 350, discount: "-16%", rating: 4.9, reviews: 67, inStock: true, image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80" }
  ];

  /* -----------------------------------------
     State
     ----------------------------------------- */
  const PER_PAGE = 8;
  let selectedCategories = new Set();
  let maxPrice = 350;
  let inStockOnly = false;
  let onSaleOnly = false;
  let searchQuery = "";
  let sortBy = "featured";
  let currentPage = 1;
  let wishlist = new Set([1, 4]);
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
     DOM References
     ----------------------------------------- */
  const grid = $('#catalog-products-grid');
  const emptyState = $('#catalog-empty-state');
  const countDisplay = $('#product-count-display');
  const pageNumbersEl = $('#page-numbers');
  const prevBtn = $('#prev-page-btn');
  const nextBtn = $('#next-page-btn');
  const paginationNav = $('#pagination-nav');

  const cartBadge = $('#cart-count-badge');
  const cartDrawer = $('#cart-drawer');
  const cartItemsContainer = $('#cart-items-container');
  const cartSubtotalEl = $('#cart-subtotal');
  const shippingProgressEl = $('#shipping-progress-bar');
  const checkoutOpenBtn = $('#checkout-open-btn');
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
     Stars Renderer
     ----------------------------------------- */
  function renderStars(rating) {
    const full = Math.floor(rating);
    let html = '';
    for (let i = 0; i < 5; i++) {
      const cls = i < full ? 'star-filled' : 'star-empty';
      html += `<span class="material-symbols-outlined ${cls}" aria-hidden="true">star</span>`;
    }
    return html;
  }

  /* -----------------------------------------
     Filtering
     ----------------------------------------- */
  function getFilteredProducts() {
    let list = PRODUCTS.filter((p) => {
      if (selectedCategories.size > 0 && !selectedCategories.has(p.category)) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      if (onSaleOnly && !p.discount) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'name-asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }

  /* -----------------------------------------
     Render Catalog
     ----------------------------------------- */
  function renderCatalog() {
    if (!grid) return;
    const filtered = getFilteredProducts();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + PER_PAGE);

    if (total === 0) {
      grid.innerHTML = '';
      emptyState.classList.remove('hidden');
      paginationNav.classList.add('hidden');
      countDisplay.textContent = 'Showing 0 products';
      return;
    }

    emptyState.classList.add('hidden');
    paginationNav.classList.remove('hidden');
    const endIdx = Math.min(startIdx + pageItems.length, total);
    countDisplay.textContent = `Showing ${startIdx + 1}–${endIdx} of ${total} products`;

    grid.innerHTML = pageItems.map((product) => {
      const isWished = wishlist.has(product.id);
      return `
        <article class="product-card">
          <div class="product-image-wrap">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            ${product.discount ? `<span class="product-discount">${product.discount}</span>` : ''}
            ${!product.inStock ? `<span class="product-out-stock">Out of Stock</span>` : ''}
            <button type="button" data-wishlist-id="${product.id}" aria-label="Toggle wishlist for ${product.name}" class="wishlist-btn ${isWished ? 'active' : ''}">
              <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0};" aria-hidden="true">favorite</span>
            </button>
          </div>

          <div class="product-body">
            <div class="product-info">
              <p class="product-category">${product.category}</p>
              <div class="product-rating">
                <div class="rating-stars">${renderStars(product.rating)}</div>
                <span class="rating-count">(${product.reviews})</span>
              </div>
              <h3 class="product-name">${product.name}</h3>
              <div class="product-price-row">
                <span class="price-current">${formatPrice(product.price)}</span>
                ${product.prevPrice ? `<span class="price-old">${formatPrice(product.prevPrice)}</span>` : ''}
              </div>
            </div>
            <footer class="product-footer">
              <button type="button" data-add-cart-id="${product.id}" ${!product.inStock ? 'disabled' : ''} class="add-to-cart-btn">
                <span class="material-symbols-outlined" aria-hidden="true">shopping_cart</span>
                <span>${product.inStock ? 'Add to Cart' : 'Unavailable'}</span>
              </button>
            </footer>
          </div>
        </article>
      `;
    }).join('');

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;

    let pagesHtml = '';
    for (let i = 1; i <= totalPages; i++) {
      const isCurrent = i === currentPage;
      pagesHtml += `<button type="button" data-page="${i}" class="page-num-btn ${isCurrent ? 'active' : ''}">${i}</button>`;
    }
    pageNumbersEl.innerHTML = pagesHtml;
  }

  /* -----------------------------------------
     Cart UI
     ----------------------------------------- */
  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const badgeSpan = cartBadge ? cartBadge.querySelector('span') : null;
    if (badgeSpan) badgeSpan.textContent = totalCount;
    if (cartBadge) cartBadge.classList.toggle('hidden', totalCount === 0);

    const subtotal = cart.reduce((sum, item) => {
      const prod = PRODUCTS.find((p) => p.id === item.id);
      return sum + (prod ? prod.price * item.qty : 0);
    }, 0);

    if (cartSubtotalEl) cartSubtotalEl.textContent = formatPriceDecimal(subtotal);
    const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 7;
    if (checkoutTotalEl) checkoutTotalEl.textContent = formatPriceDecimal(subtotal + shipping);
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

    cartItemsContainer.innerHTML = cart.map((item) => {
      const prod = PRODUCTS.find((p) => p.id === item.id);
      if (!prod) return '';
      return `
        <div class="cart-item">
          <img src="${prod.image}" alt="${prod.name}" class="cart-item-image">
          <div class="cart-item-info">
            <h4 class="cart-item-name">${prod.name}</h4>
            <p class="cart-item-price">${formatPrice(prod.price)}</p>
            <div class="cart-item-qty">
              <button type="button" data-qty-dec="${prod.id}" aria-label="Decrease quantity" class="qty-btn">-</button>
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
     Category Checkboxes
     ----------------------------------------- */
  $$('.cat-checkbox').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) selectedCategories.add(cb.value);
      else selectedCategories.delete(cb.value);
      $$(`.cat-checkbox[value="${cb.value}"]`).forEach((el) => { el.checked = cb.checked; });
      currentPage = 1;
      renderCatalog();
    });
  });

  /* -----------------------------------------
     Price Sliders
     ----------------------------------------- */
  $$('.price-slider').forEach((slider) => {
    slider.addEventListener('input', () => {
      maxPrice = Number(slider.value);
      $$('.price-slider').forEach((el) => { el.value = maxPrice; });
      const desktopLabel = $('#desktop-max-price-label');
      const mobileLabel = $('#mobile-max-price-label');
      if (desktopLabel) desktopLabel.textContent = `Up to ${maxPrice} TND`;
      if (mobileLabel) mobileLabel.textContent = `Up to ${maxPrice} TND`;
      currentPage = 1;
      renderCatalog();
    });
  });

  /* -----------------------------------------
     Availability Checkboxes
     ----------------------------------------- */
  $$('.in-stock-checkbox').forEach((cb) => {
    cb.addEventListener('change', () => {
      inStockOnly = cb.checked;
      $$('.in-stock-checkbox').forEach((el) => { el.checked = inStockOnly; });
      currentPage = 1;
      renderCatalog();
    });
  });
  $$('.on-sale-checkbox').forEach((cb) => {
    cb.addEventListener('change', () => {
      onSaleOnly = cb.checked;
      $$('.on-sale-checkbox').forEach((el) => { el.checked = onSaleOnly; });
      currentPage = 1;
      renderCatalog();
    });
  });

  /* -----------------------------------------
     Clear Filters
     ----------------------------------------- */
  $$('.clear-filters-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCategories.clear();
      maxPrice = 350;
      inStockOnly = false;
      onSaleOnly = false;
      searchQuery = '';
      currentPage = 1;
      $$('.cat-checkbox, .in-stock-checkbox, .on-sale-checkbox').forEach((el) => { el.checked = false; });
      $$('.price-slider').forEach((el) => { el.value = 350; });
      const desktopLabel = $('#desktop-max-price-label');
      const mobileLabel = $('#mobile-max-price-label');
      if (desktopLabel) desktopLabel.textContent = 'Up to 350 TND';
      if (mobileLabel) mobileLabel.textContent = 'Up to 350 TND';
      ['header-search-input', 'mobile-search-input', 'toolbar-search-input'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      renderCatalog();
    });
  });

  /* -----------------------------------------
     Search Inputs (synced)
     ----------------------------------------- */
  ['header-search-input', 'mobile-search-input', 'toolbar-search-input'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      ['header-search-input', 'mobile-search-input', 'toolbar-search-input'].forEach((otherId) => {
        const other = document.getElementById(otherId);
        if (other && other !== el) other.value = searchQuery;
      });
      currentPage = 1;
      renderCatalog();
    });
  });

  /* -----------------------------------------
     Sort
     ----------------------------------------- */
  const sortSelect = $('#sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      currentPage = 1;
      renderCatalog();
    });
  }

  /* -----------------------------------------
     Pagination
     ----------------------------------------- */
  if (prevBtn) prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage -= 1;
      renderCatalog();
    }
  });
  if (nextBtn) nextBtn.addEventListener('click', () => {
    currentPage += 1;
    renderCatalog();
  });
  if (pageNumbersEl) pageNumbersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.page-num-btn');
    if (btn) {
      currentPage = Number(btn.dataset.page);
      renderCatalog();
    }
  });

  /* -----------------------------------------
     Grid Events (wishlist + add to cart)
     ----------------------------------------- */
  if (grid) grid.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('.wishlist-btn');
    if (wishBtn) {
      const id = Number(wishBtn.dataset.wishlistId);
      if (wishlist.has(id)) {
        wishlist.delete(id);
        showToast('Removed from wishlist');
      } else {
        wishlist.add(id);
        showToast('Saved to wishlist');
      }
      renderCatalog();
      return;
    }
    const cartBtn = e.target.closest('.add-to-cart-btn');
    if (cartBtn) {
      const id = Number(cartBtn.dataset.addCartId);
      const existing = cart.find((c) => c.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id, qty: 1 });
      updateCartUI();
      const prod = PRODUCTS.find((p) => p.id === id);
      if (prod) showToast(`Added "${prod.name}" to cart`);
    }
  });

  /* -----------------------------------------
     Cart Item Events
     ----------------------------------------- */
  if (cartItemsContainer) cartItemsContainer.addEventListener('click', (e) => {
    const decBtn = e.target.closest('[data-qty-dec]');
    const incBtn = e.target.closest('[data-qty-inc]');
    const remBtn = e.target.closest('[data-remove-id]');
    if (decBtn) {
      const id = Number(decBtn.dataset.qtyDec);
      const item = cart.find((c) => c.id === id);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter((c) => c.id !== id);
        updateCartUI();
      }
    } else if (incBtn) {
      const id = Number(incBtn.dataset.qtyInc);
      const item = cart.find((c) => c.id === id);
      if (item) {
        item.qty += 1;
        updateCartUI();
      }
    } else if (remBtn) {
      const id = Number(remBtn.dataset.removeId);
      cart = cart.filter((c) => c.id !== id);
      updateCartUI();
    }
  });

  /* -----------------------------------------
     Drawers / Modals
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

  /* Mobile Filter Drawer */
  const mobileFilterDrawer = $('#mobile-filter-drawer');
  const mobileFilterOpenBtn = $('#mobile-filter-open-btn');
  const mobileFilterCloseBtn = $('#mobile-filter-close-btn');
  const mobileFilterBackdrop = $('#mobile-filter-backdrop');
  const mobileFilterApplyBtn = $('#mobile-filter-apply-btn');

  if (mobileFilterOpenBtn) mobileFilterOpenBtn.addEventListener('click', () => openDrawer(mobileFilterDrawer));
  if (mobileFilterCloseBtn) mobileFilterCloseBtn.addEventListener('click', () => closeDrawer(mobileFilterDrawer));
  if (mobileFilterBackdrop) mobileFilterBackdrop.addEventListener('click', () => closeDrawer(mobileFilterDrawer));
  if (mobileFilterApplyBtn) mobileFilterApplyBtn.addEventListener('click', () => closeDrawer(mobileFilterDrawer));

  /* Mobile Nav Drawer */
  const mobileNavDrawer = $('#mobile-nav-drawer');
  const mobileMenuOpenBtn = $('#mobile-menu-open-btn');
  const mobileMenuCloseBtn = $('#mobile-menu-close-btn');
  const mobileNavBackdrop = $('#mobile-nav-backdrop');

  if (mobileMenuOpenBtn) mobileMenuOpenBtn.addEventListener('click', () => openDrawer(mobileNavDrawer));
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', () => closeDrawer(mobileNavDrawer));
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', () => closeDrawer(mobileNavDrawer));

  /* Mobile Search Toggle */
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
  const cartOpenBtn = $('#cart-open-btn');
  const cartCloseBtn = $('#cart-close-btn');
  const cartBackdrop = $('#cart-backdrop');

  if (cartOpenBtn) cartOpenBtn.addEventListener('click', () => openDrawer(cartDrawer));
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => closeDrawer(cartDrawer));
  if (cartBackdrop) cartBackdrop.addEventListener('click', () => closeDrawer(cartDrawer));

  /* Checkout Modal */
  function openCheckout() {
    closeDrawer(cartDrawer);
    if (!checkoutModal) return;
    if (checkoutForm) checkoutForm.classList.remove('hidden');
    if (checkoutSuccess) checkoutSuccess.classList.add('hidden');
    checkoutModal.classList.remove('hidden');
    checkoutModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeCheckout() {
    if (!checkoutModal) return;
    checkoutModal.classList.add('hidden');
    checkoutModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (checkoutOpenBtn) checkoutOpenBtn.addEventListener('click', openCheckout);
  const checkoutCloseBtn = $('#checkout-close-btn');
  const checkoutBackdrop = $('#checkout-backdrop');
  const checkoutDoneBtn = $('#checkout-done-btn');
  if (checkoutCloseBtn) checkoutCloseBtn.addEventListener('click', closeCheckout);
  if (checkoutBackdrop) checkoutBackdrop.addEventListener('click', closeCheckout);
  if (checkoutDoneBtn) checkoutDoneBtn.addEventListener('click', closeCheckout);

  if (checkoutForm) checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkoutForm.classList.add('hidden');
    if (checkoutSuccess) checkoutSuccess.classList.remove('hidden');
    cart = [];
    updateCartUI();
  });

  /* Account */
  const accountBtn = $('#account-btn');
  if (accountBtn) accountBtn.addEventListener('click', () => {
    showToast('Signed in as Guest Student (Demo)');
  });

  /* Escape closes drawers/modals */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer(mobileFilterDrawer);
      closeDrawer(mobileNavDrawer);
      closeDrawer(cartDrawer);
      closeCheckout();
    }
  });

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  renderCatalog();
  updateCartUI();
});