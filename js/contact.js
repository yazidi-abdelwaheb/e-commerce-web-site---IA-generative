/* =========================================
   NOVA SHOP — script.js (Contact Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);

  /* -----------------------------------------
     Contact Form
     ----------------------------------------- */
  const contactForm = $('#contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.NovaToast.show('Thank you! Your message has been received by our support team (prototype simulation).');
      contactForm.reset();
    });
  }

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
});