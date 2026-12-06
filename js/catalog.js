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
  const searchParams = new URLSearchParams(window.location.search);
  const requestedCategory = searchParams.get('category');
  const requestedSearch = searchParams.get('search') || '';
  const availableCategories = new Set(PRODUCTS.map(product => product.category));
  let selectedCategories = new Set(
    requestedCategory && availableCategories.has(requestedCategory) ? [requestedCategory] : []
  );
  let maxPrice = 350;
  let inStockOnly = false;
  let onSaleOnly = false;
  let searchQuery = requestedSearch;
  let sortBy = "featured";
  let currentPage = 1;
  let wishlist = new Set([1, 4]);

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const formatPrice = (n) => `${n.toFixed(0)} TND`;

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
      const prod = PRODUCTS.find((p) => p.id === id);
      if (prod) {
        window.NovaCart.addItem({
          id: `catalog:${prod.id}`,
          name: prod.name,
          category: prod.category,
          price: prod.price,
          image: prod.image
        });
        showToast(`Added "${prod.name}" to cart`);
      }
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
    }
  });

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  $$('.cat-checkbox').forEach(cb => {
    cb.checked = selectedCategories.has(cb.value);
  });
  ['header-search-input', 'mobile-search-input', 'toolbar-search-input'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = searchQuery;
  });
  renderCatalog();
});