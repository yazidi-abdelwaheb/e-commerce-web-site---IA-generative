/* =========================================
   NOVA SHOP — script.js (Order Confirmation Page)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     Helpers
     ----------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* -----------------------------------------
     Generate Order Number (display only)
     ----------------------------------------- */
  const orderNumberEl = $('.meta-value.mono');
  if (orderNumberEl) {
    // Keep the fixed prototype number for design parity, but we could randomize:
    // const randomNum = Math.floor(100 + Math.random() * 900);
    // orderNumberEl.textContent = `#NS-2026-${randomNum}`;
  }

  /* -----------------------------------------
     Print Receipt (bonus interaction)
     ----------------------------------------- */
  const actions = $('.confirmation-actions');
  if (actions) {
    const printBtn = document.createElement('button');
    printBtn.type = 'button';
    printBtn.className = 'btn btn-secondary';
    printBtn.innerHTML = `
      <span class="material-symbols-outlined" aria-hidden="true">print</span>
      <span>Print Receipt</span>
    `;
    printBtn.addEventListener('click', () => window.print());
    actions.appendChild(printBtn);
  }

  /* -----------------------------------------
     Subtle entrance animation
     ----------------------------------------- */
  const animatedEls = $$('.confirmation-hero, .next-steps, .confirmation-card');
  animatedEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'opacity 400ms ease-out, transform 400ms ease-out';
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 80 + i * 100);
  });
});