import { escapeHtml } from '../utils.js';

let activeModal = null;
let authModalKeyHandler = null;
const authStatusIcons = {
  loading: new URL('../../../svg/loading.svg', import.meta.url).href,
  success: new URL('../../../svg/Success.svg', import.meta.url).href,
  fail: new URL('../../../svg/fail.svg', import.meta.url).href
};

const authStatusDefaults = {
  loading: { title: 'Please wait', message: 'Signing you in…' },
  success: { title: 'Success', message: 'You are all set.' },
  fail: { title: 'Sign in failed', message: 'Please try again.' }
};
export function closeAuthModal() {
  const root = document.getElementById('auth-modal-root');
  if (authModalKeyHandler) {
    document.removeEventListener('keydown', authModalKeyHandler);
    authModalKeyHandler = null;
  }
  if (!root) return;
  root.innerHTML = '';
  document.body.classList.remove('auth-modal-open');
}

export function showAuthModal(type, options = {}) {
  const icon = authStatusIcons[type];
  if (!icon) return null;
  closeAuthModal();

  const defaults = authStatusDefaults[type];
  const title = options.title || defaults.title;
  const message = options.message || defaults.message;
  const dismissible = options.dismissible ?? type === 'fail';

  let root = document.getElementById('auth-modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'auth-modal-root';
    document.body.appendChild(root);
  }
  root.innerHTML = `
    <div class="auth-status-backdrop" data-auth-type="${type}">
      <div class="auth-status-card" role="dialog" aria-modal="true" aria-labelledby="auth-status-title" aria-describedby="auth-status-message">
        ${dismissible ? '<button type="button" class="auth-status-close" aria-label="Close"><i class="bi bi-x-lg"></i></button>' : ''}
        <div class="auth-status-icon"><img src="${icon}" alt=""></div>
        <h5 class="auth-status-title" id="auth-status-title">${escapeHtml(title)}</h5>
        <p class="auth-status-message" id="auth-status-message">${escapeHtml(message)}</p>
      </div>
    </div>
  `;
  document.body.classList.add('auth-modal-open');
  const element = root.querySelector('.auth-status-backdrop');
  const closeButton = element.querySelector('.auth-status-close');

  if (dismissible) {
    closeButton.addEventListener('click', closeAuthModal);
    element.addEventListener('click', (event) => {
      if (event.target === element) closeAuthModal();
    });
    authModalKeyHandler = (event) => {
      if (event.key === 'Escape') closeAuthModal();
    };
    document.addEventListener('keydown', authModalKeyHandler);
    closeButton.focus();
  }

  return element;
}

export function toast(message, type = 'success', title = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const element = document.createElement('div');
  element.className = `app-toast ${type}`;
  element.setAttribute('role', type === 'error' ? 'alert' : 'status');
  element.innerHTML = `
    ${title ? `<strong>${escapeHtml(title)}</strong>` : ''}
    <div>${escapeHtml(message)}</div>
  `;
  root.appendChild(element);
  setTimeout(() => element.remove(), 4200);
}

export function openModal({
  title,
  body,
  confirmLabel = 'Save changes',
  cancelLabel = 'Cancel',
  size = 'modal-lg',
  onConfirm = null,
  confirmClass = 'btn-app',
  showConfirm = true
}) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  closeModal();

  root.innerHTML = `
    <div class="modal fade modal-app" tabindex="-1" aria-labelledby="app-modal-title" aria-hidden="true">
      <div class="modal-dialog ${size} modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="app-modal-title">${escapeHtml(title)}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">${body}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-app-outline" data-bs-dismiss="modal">${escapeHtml(cancelLabel)}</button>
            ${showConfirm ? `<button type="button" class="btn ${confirmClass}" id="app-modal-confirm">${escapeHtml(confirmLabel)}</button>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;

  const element = root.querySelector('.modal');
  activeModal = window.bootstrap.Modal.getOrCreateInstance(element);
  element.addEventListener('hidden.bs.modal', () => {
    activeModal = null;
    root.innerHTML = '';
  }, { once: true });

  const confirmButton = element.querySelector('#app-modal-confirm');
  if (confirmButton && onConfirm) {
    confirmButton.addEventListener('click', async () => {
      confirmButton.disabled = true;
      const original = confirmButton.innerHTML;
      confirmButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Working…';
      try {
        const result = await onConfirm(element);
        if (result !== false) activeModal?.hide();
      } catch (error) {
        toast(error.message, 'error', 'Unable to complete');
      } finally {
        confirmButton.disabled = false;
        confirmButton.innerHTML = original;
      }
    });
  }

  activeModal.show();
  return element;
}

export function closeModal(force = false) {
  const root = document.getElementById('modal-root');
  if (!activeModal) {
    if (force && root) root.innerHTML = '';
    return;
  }
  if (force) {
    activeModal.dispose();
    activeModal = null;
    if (root) root.innerHTML = '';
    return;
  }
  activeModal.hide();
  activeModal = null;
}

export function confirmDialog({ title = 'Please confirm', message, confirmLabel = 'Delete', onConfirm }) {
  return openModal({
    title,
    size: 'modal-md',
    body: `<p class="mb-0 text-app-muted" style="font-size:.88rem">${escapeHtml(message)}</p>`,
    confirmLabel,
    confirmClass: 'btn-danger',
    onConfirm
  });
}

export function emptyState({ icon = 'bi-inbox', title, message, actionLabel = '', actionHref = '', actionAttrs = '' }) {
  const action = actionLabel
    ? (actionHref
      ? `<a class="btn btn-app btn-sm" href="${escapeHtml(actionHref)}" ${actionAttrs}>${escapeHtml(actionLabel)}</a>`
      : `<button type="button" class="btn btn-app btn-sm" ${actionAttrs}>${escapeHtml(actionLabel)}</button>`)
    : '';
  return `
    <div class="app-empty">
      <div class="app-empty-icon"><i class="bi ${icon}"></i></div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      ${action}
    </div>
  `;
}

export function skeletonRows(rows = 5, columns = 5) {
  return Array.from({ length: rows }, () => `
    <tr>
      ${Array.from({ length: columns }, () => '<td><div class="app-skeleton app-skeleton-line" style="width:78%"></div></td>').join('')}
    </tr>
  `).join('');
}

export function statusBadge(status) {
  const normalized = String(status || '').toUpperCase();
  const map = {
    ACTIVE: ['badge-active', 'Active'],
    SUSPENDED: ['badge-suspended', 'Suspended'],
    PENDING: ['badge-pending', 'Pending']
  };
  const [className, label] = map[normalized] || ['badge-inactive', normalized || 'Unknown'];
  return `<span class="badge-app ${className}"><i class="bi bi-circle-fill" style="font-size:.4rem"></i>${escapeHtml(label)}</span>`;
}
