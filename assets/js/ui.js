import { escapeHtml } from './utils.js';

let activeModal = null;

export function toast(message, type = 'success', title = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const element = document.createElement('div');
  element.className = `cx-toast ${type}`;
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
  confirmClass = 'btn-cx',
  showConfirm = true
}) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  closeModal();

  root.innerHTML = `
    <div class="modal fade modal-cx" tabindex="-1" aria-labelledby="cx-modal-title" aria-hidden="true">
      <div class="modal-dialog ${size} modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="cx-modal-title">${escapeHtml(title)}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">${body}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-cx-outline" data-bs-dismiss="modal">${escapeHtml(cancelLabel)}</button>
            ${showConfirm ? `<button type="button" class="btn ${confirmClass}" id="cx-modal-confirm">${escapeHtml(confirmLabel)}</button>` : ''}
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

  const confirmButton = element.querySelector('#cx-modal-confirm');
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
    body: `<p class="mb-0 text-cx-muted" style="font-size:.88rem">${escapeHtml(message)}</p>`,
    confirmLabel,
    confirmClass: 'btn-danger',
    onConfirm
  });
}

export function emptyState({ icon = 'bi-inbox', title, message, actionLabel = '', actionHref = '', actionAttrs = '' }) {
  const action = actionLabel
    ? (actionHref
      ? `<a class="btn btn-cx btn-sm" href="${escapeHtml(actionHref)}" ${actionAttrs}>${escapeHtml(actionLabel)}</a>`
      : `<button type="button" class="btn btn-cx btn-sm" ${actionAttrs}>${escapeHtml(actionLabel)}</button>`)
    : '';
  return `
    <div class="cx-empty">
      <div class="cx-empty-icon"><i class="bi ${icon}"></i></div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      ${action}
    </div>
  `;
}

export function skeletonRows(rows = 5, columns = 5) {
  return Array.from({ length: rows }, () => `
    <tr>
      ${Array.from({ length: columns }, () => '<td><div class="cx-skeleton cx-skeleton-line" style="width:78%"></div></td>').join('')}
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
  return `<span class="badge-cx ${className}"><i class="bi bi-circle-fill" style="font-size:.4rem"></i>${label}</span>`;
}
