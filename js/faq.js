/* =========================================
   NOVA SHOP — script.js (FAQ Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* -----------------------------------------
     FAQ Data
     ----------------------------------------- */
  const FAQS = [
    { cat: 'Orders', q: 'How do I place an order on NOVA SHOP?', a: 'Browse the catalog, add items to your cart, and proceed to the simulated checkout page to enter your delivery details and confirm your order.' },
    { cat: 'Orders', q: 'Can I modify or cancel my order after placing it?', a: 'In a live store, orders can be modified within 2 hours of confirmation by contacting customer support with your order number.' },
    { cat: 'Delivery', q: 'How much does shipping cost across Tunisia?', a: 'Standard delivery is free on all orders over 150 TND. Orders under 150 TND have a flat 7 TND standard shipping fee, or 15 TND for express next-day delivery.' },
    { cat: 'Delivery', q: 'How long does delivery take?', a: 'Standard delivery takes 2 to 3 business days across all Tunisian governorates. Express delivery arrives the next business day.' },
    { cat: 'Payments', q: 'What payment methods are supported?', a: 'This university prototype simulates Cash on Delivery (COD) in Tunisian Dinars (TND). No real credit card or online payment gateway is connected.' },
    { cat: 'Returns', q: 'What is your return and exchange policy?', a: 'Unused items in original packaging can be returned or exchanged within 14 days of delivery.' },
    { cat: 'Products', q: 'Are NOVA SHOP products covered by a warranty?', a: 'Yes, electronics and accessories include a 1-year quality coverage against manufacturing defects.' }
  ];

  let activeCat = 'All';
  let openIdx = 0;

  const listEl = $('#faq-accordion-list');

  /* -----------------------------------------
     Render FAQ List
     ----------------------------------------- */
  function renderFaqs() {
    if (!listEl) return;
    const items = activeCat === 'All' ? FAQS : FAQS.filter(f => f.cat === activeCat);

    listEl.innerHTML = items.map((item, idx) => {
      const isOpen = idx === openIdx;
      return `
        <div class="faq-item ${isOpen ? 'faq-item-open' : ''}">
          <button type="button" data-faq-idx="${idx}" aria-expanded="${isOpen}" class="faq-toggle-btn">
            <div class="faq-toggle-left">
              <span class="faq-category-tag">${item.cat}</span>
              <span class="faq-question">${item.q}</span>
            </div>
            <span class="material-symbols-outlined faq-toggle-icon" aria-hidden="true">expand_more</span>
          </button>
          <div class="faq-answer">${item.a}</div>
        </div>
      `;
    }).join('');
  }

  /* -----------------------------------------
     Toggle Accordion
     ----------------------------------------- */
  if (listEl) {
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.faq-toggle-btn');
      if (!btn) return;
      const idx = Number(btn.dataset.faqIdx);
      openIdx = openIdx === idx ? -1 : idx;
      renderFaqs();
    });
  }

  /* -----------------------------------------
     Category Pills
     ----------------------------------------- */
  $$('.faq-cat-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      activeCat = pill.dataset.faqCat;
      openIdx = 0;
      $$('.faq-cat-pill').forEach(p => {
        p.classList.toggle('faq-cat-pill-active', p.dataset.faqCat === activeCat);
      });
      renderFaqs();
    });
  });

  /* -----------------------------------------
     Mobile Nav Drawer
     ----------------------------------------- */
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
     Account Button
     ----------------------------------------- */
  const accountBtn = $('#account-btn');
  if (accountBtn) {
    accountBtn.addEventListener('click', () => {
      alert('Signed in as Guest Student (Demo)');
    });
  }

  /* -----------------------------------------
     Escape closes drawer
     ----------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer(mobileNavDrawer);
  });

  /* -----------------------------------------
     Header search → catalog
     ----------------------------------------- */
  const headerSearchInput = $('#header-search-input');
  if (headerSearchInput) {
    headerSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = headerSearchInput.value.trim();
        if (q) window.location.href = `catalog.html?search=${encodeURIComponent(q)}`;
      }
    });
  }

  /* -----------------------------------------
     Init
     ----------------------------------------- */
  renderFaqs();
});