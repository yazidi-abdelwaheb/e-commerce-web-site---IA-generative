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

});