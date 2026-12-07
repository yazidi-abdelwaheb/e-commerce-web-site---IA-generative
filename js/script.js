(() => {
  let toastTimer;
  let hideTimer;

  function getToastElement() {
    let toast = document.getElementById('toast-notification');
    if (toast) return toast;

    toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.className = 'toast-notification hidden';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.setAttribute('aria-atomic', 'true');

    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'check_circle';

    const message = document.createElement('span');
    message.className = 'toast-message';
    toast.append(icon, message);
    document.body.append(toast);
    return toast;
  }

  window.NovaToast = {
    show(message) {
      const toast = getToastElement();
      const messageElement = toast.querySelector('.toast-message');
      if (!messageElement) {
        console.error('The shared toast is missing its message element.');
        return;
      }

      messageElement.textContent = String(message);
      clearTimeout(toastTimer);
      clearTimeout(hideTimer);
      toast.classList.remove('hidden');
      requestAnimationFrame(() => toast.classList.add('show'));

      toastTimer = setTimeout(() => {
        toast.classList.remove('show');
        hideTimer = setTimeout(() => toast.classList.add('hidden'), 250);
      }, 2400);
    }
  };

  document.addEventListener('DOMContentLoaded', getToastElement);
})();

document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, context = document) => context.querySelector(selector);

  const mobileMenu = $('#mobile-menu') || $('#mobile-nav-drawer');
  const menuOpenButton = $('#mobile-menu-open-btn');
  const menuCloseButton = $('#mobile-menu-close-btn');
  const menuBackdrop = mobileMenu?.querySelector('.mobile-menu-backdrop') || $('#mobile-nav-backdrop');

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }, 250);
  }

  if (menuOpenButton && mobileMenu) {
    menuOpenButton.addEventListener('click', () => {
      mobileMenu.classList.remove('hidden');
      requestAnimationFrame(() => mobileMenu.classList.add('open'));
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  }

  if (menuCloseButton) menuCloseButton.addEventListener('click', closeMenu);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  const mobileSearchBar = $('#mobile-search-bar');
  const mobileSearchToggle = $('#mobile-search-toggle');
  if (mobileSearchBar && mobileSearchToggle) {
    mobileSearchToggle.addEventListener('click', () => {
      mobileSearchBar.classList.toggle('hidden');
      if (!mobileSearchBar.classList.contains('hidden')) {
        $('#mobile-search-input')?.focus();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  document.querySelectorAll('form[data-inline-validation]').forEach(form => {
    const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
    const termsCheckbox = form.querySelector('[data-terms-error]');
    const termsError = termsCheckbox?.closest('.form-section')?.querySelector('[data-terms-error-message]');

    function getErrorMessage(field) {
      if (field.required && field.type !== 'checkbox' && !field.value.trim()) {
        return field.dataset.errorRequired || 'Please complete this field.';
      }
      if (field.validity.valueMissing) {
        return field.dataset.errorRequired || 'Please complete this field.';
      }
      if (field.validity.typeMismatch) {
        return field.dataset.errorType || 'Enter a valid value.';
      }
      if (field.dataset.validation === 'phone' && field.value) {
        const digitCount = field.value.replace(/\D/g, '').length;
        if (!/^[+]?[0-9 ()-]+$/.test(field.value) || digitCount < 8 || digitCount > 15) {
          return field.dataset.errorFormat || 'Enter a phone number with 8 to 15 digits.';
        }
      }
      if (field.validity.tooShort || (field.minLength > 0 && field.value.trim().length < field.minLength)) {
        return field.dataset.errorTooShort || `Enter at least ${field.minLength} characters.`;
      }
      if (field.validity.patternMismatch) {
        return field.dataset.errorPattern || 'Enter a valid value.';
      }
      if (!field.validity.valid) {
        return 'Enter a valid value.';
      }
      return '';
    }

    function showFieldError(field) {
      const error = field.closest('.form-field')?.querySelector('.field-error');
      const message = getErrorMessage(field);
      if (!error) return !message;
      error.textContent = message;
      error.classList.toggle('hidden', !message);
      field.setAttribute('aria-invalid', String(Boolean(message)));
      return !message;
    }

    fields.forEach(field => {
      field.addEventListener('blur', () => showFieldError(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') showFieldError(field);
      });
    });

    if (termsCheckbox && termsError) {
      termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) {
          termsCheckbox.removeAttribute('aria-invalid');
          termsError.classList.add('hidden');
        }
      });
    }

    form.addEventListener('submit', event => {
      let isValid = true;
      let firstInvalidField = null;

      fields.forEach(field => {
        if (!showFieldError(field)) {
          isValid = false;
          firstInvalidField ||= field;
        }
      });

      if (termsCheckbox && !termsCheckbox.checked) {
        isValid = false;
        termsCheckbox.setAttribute('aria-invalid', 'true');
        if (termsError) termsError.classList.remove('hidden');
        firstInvalidField ||= termsCheckbox;
      }

      if (!isValid) {
        event.preventDefault();
        event.stopImmediatePropagation();
        firstInvalidField?.focus();
      }
    });
  });
});
