(function () {
  const STORAGE_KEY = 'nova-shop-cart';
  const DEFAULT_ITEMS = [
    { id: 'catalog:1', name: 'Studio Wireless Headphones', category: 'Electronics', price: 249, qty: 1, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80' },
    { id: 'catalog:3', name: 'Tailored Navy Overshirt', category: 'Fashion', price: 135, qty: 1, image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200&q=80' },
    { id: 'catalog:8', name: 'Riviera Polarized Sunglasses', category: 'Accessories', price: 89, qty: 1, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&q=80' }
  ];

  function normalizeItems(items) {
    if (!Array.isArray(items)) return [];
    return items.filter(item =>
      item &&
      item.id !== undefined &&
      typeof item.name === 'string' &&
      Number.isFinite(Number(item.price)) &&
      Number.isInteger(Number(item.qty)) &&
      Number(item.qty) > 0
    ).map(item => ({
      id: String(item.id),
      name: item.name,
      category: typeof item.category === 'string' ? item.category : '',
      price: Number(item.price),
      qty: Number(item.qty),
      image: typeof item.image === 'string' ? item.image : ''
    }));
  }

  function readStoredItems() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === null) return null;
      return normalizeItems(JSON.parse(stored));
    } catch (error) {
      console.error('Unable to read the saved shopping cart.', error);
      return null;
    }
  }

  let items = readStoredItems();
  const needsInitialSave = items === null;
  if (items === null) items = DEFAULT_ITEMS.map(item => ({ ...item }));

  function publish() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Unable to save the shopping cart.', error);
    }
    window.dispatchEvent(new CustomEvent('nova-cart:change'));
  }

  function setItems(nextItems) {
    items = normalizeItems(nextItems);
    publish();
  }

  const cartStore = {
    getItems() {
      return items.map(item => ({ ...item }));
    },
    addItem(product, quantity = 1) {
      const amount = Math.floor(Number(quantity));
      if (!product || product.id === undefined || !product.name || !Number.isFinite(Number(product.price)) || !Number.isFinite(amount) || amount < 1) {
        console.error('Unable to add an invalid product to the shopping cart.', product);
        return;
      }
      const id = String(product.id);
      const existing = items.find(item => item.id === id);
      if (existing) {
        existing.qty += amount;
      } else {
        items.push({
          id,
          name: String(product.name),
          category: typeof product.category === 'string' ? product.category : '',
          price: Number(product.price),
          qty: amount,
          image: typeof product.image === 'string' ? product.image : ''
        });
      }
      publish();
    },
    setItems,
    setQuantity(id, quantity) {
      const itemId = String(id);
      const amount = Math.floor(Number(quantity));
      if (!Number.isFinite(amount)) {
        console.error('Unable to set an invalid shopping cart quantity.', quantity);
        return;
      }
      if (amount < 1) {
        this.removeItem(itemId);
        return;
      }
      const item = items.find(entry => entry.id === itemId);
      if (!item) return;
      item.qty = amount;
      publish();
    },
    removeItem(id) {
      const itemId = String(id);
      items = items.filter(item => item.id !== itemId);
      publish();
    },
    clear() {
      setItems([]);
    }
  };

  window.NovaCart = cartStore;

  document.addEventListener('DOMContentLoaded', () => {
    const isNestedPage = window.location.pathname.includes('/html/');
    const cartPage = isNestedPage ? 'cart.html' : 'html/cart.html';
    const drawer = document.createElement('div');
    drawer.className = 'global-cart-drawer';
    drawer.id = 'global-cart-drawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <div class="global-cart-backdrop" data-cart-close></div>
      <aside class="global-cart-panel" role="dialog" aria-modal="true" aria-labelledby="global-cart-title">
        <div class="global-cart-header">
          <div class="global-cart-heading">
            <span class="material-symbols-outlined" aria-hidden="true">shopping_bag</span>
            <h2 id="global-cart-title">Your Cart</h2>
          </div>
          <button type="button" class="global-cart-close" aria-label="Close shopping cart" data-cart-close>
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </div>
        <div class="global-cart-items" id="global-cart-items"></div>
        <div class="global-cart-footer">
          <div class="global-cart-total">
            <span>Total</span>
            <span id="global-cart-total">0.00 TND</span>
          </div>
          <a class="global-cart-details" href="${cartPage}">Voir le détail</a>
        </div>
      </aside>
    `;
    document.body.appendChild(drawer);

    const list = drawer.querySelector('#global-cart-items');
    const total = drawer.querySelector('#global-cart-total');

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]);
    }

    function render() {
      const count = items.reduce((sum, item) => sum + item.qty, 0);
      document.querySelectorAll('#cart-count-badge').forEach(badge => {
        const label = badge.querySelector('span');
        if (label) label.textContent = count;
        badge.style.display = count > 0 ? '' : 'none';
      });

      list.innerHTML = items.length ? items.map(item => `
        <article class="global-cart-item">
          <img class="global-cart-item-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
          <div class="global-cart-item-info">
            <span class="global-cart-item-name">${escapeHtml(item.name)}</span>
            <span class="global-cart-item-price">${item.price.toFixed(2)} TND</span>
            <div class="global-cart-item-controls">
              <button type="button" class="global-cart-qty-button" data-cart-action="decrease" data-cart-id="${escapeHtml(item.id)}" aria-label="Decrease quantity of ${escapeHtml(item.name)}">−</button>
              <span>${item.qty}</span>
              <button type="button" class="global-cart-qty-button" data-cart-action="increase" data-cart-id="${escapeHtml(item.id)}" aria-label="Increase quantity of ${escapeHtml(item.name)}">+</button>
            </div>
          </div>
          <button type="button" class="global-cart-remove" data-cart-action="remove" data-cart-id="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)} from cart">
            <span class="material-symbols-outlined" aria-hidden="true">delete</span>
          </button>
        </article>
      `).join('') : '<p class="global-cart-empty">Your cart is empty.</p>';

      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      total.textContent = `${subtotal.toFixed(2)} TND`;
    }

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      drawer.querySelector('.global-cart-close').focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.addEventListener('click', event => {
      const trigger = event.target.closest('.cart-btn');
      if (trigger) {
        event.preventDefault();
        openDrawer();
        return;
      }

      if (event.target.closest('[data-cart-close]')) {
        closeDrawer();
        return;
      }

      const actionButton = event.target.closest('[data-cart-action]');
      if (!actionButton) return;
      const item = items.find(entry => entry.id === actionButton.dataset.cartId);
      if (!item) return;

      if (actionButton.dataset.cartAction === 'increase') {
        cartStore.setQuantity(item.id, item.qty + 1);
      } else if (actionButton.dataset.cartAction === 'decrease') {
        cartStore.setQuantity(item.id, item.qty - 1);
      } else if (actionButton.dataset.cartAction === 'remove') {
        cartStore.removeItem(item.id);
      }
    }, true);

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeDrawer();
    });

    window.addEventListener('nova-cart:change', render);
    window.addEventListener('storage', event => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        items = [];
        render();
        return;
      }
      try {
        items = normalizeItems(JSON.parse(event.newValue));
        render();
      } catch (error) {
        console.error('Unable to sync the shopping cart from another tab.', error);
      }
    });

    render();
    if (needsInitialSave) publish();
  });
})();
