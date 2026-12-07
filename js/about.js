/* =========================================
   NOVA SHOP — script.js (About Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const showToast = message => window.NovaToast.show(message);

  /* -----------------------------------------
     Account
     ----------------------------------------- */
  const accountBtn = $('#account-btn');
  if (accountBtn) accountBtn.addEventListener('click', () => {
    showToast('Signed in as Guest Student (Demo)');
  });

  /* -----------------------------------------
     Header search → redirect to catalog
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
     Subtle entrance animations
     ----------------------------------------- */
  const animatedEls = $$('.value-card, .department-card, .about-hero-copy, .about-hero-image-col');
  animatedEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'opacity 400ms ease-out, transform 400ms ease-out';
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 80 + i * 80);
  });
});