document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, context = document) => context.querySelector(selector);

  function submitSearch(input) {
    const query = input?.value.trim();
    if (query) {
      window.location.href = `catalog.html?search=${encodeURIComponent(query)}`;
    }
  }

  ['desktop-search-input', 'mobile-search-input'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') submitSearch(input);
      });
    }
  });

  const accountButton = $('#account-btn');
  if (accountButton) {
    accountButton.addEventListener('click', () => {
      alert('Signed in as Guest Student (Demo)');
    });
  }

});
