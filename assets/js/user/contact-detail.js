import { openModal } from "../global/components/ui.js";
import {
  escapeHtml,
  formatDate,
  initials,
  nextBirthday,
} from "../global/utils.js";


export function openContactDetailModal(contact, categories = []) {
  if (!contact) return;
  const labels = contact.categoryIds
    .map((id) => categories.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => item.name);
  const birthday = nextBirthday(contact.birthday);

  openModal({
    title: "Contact details",
    showConfirm: false,
    cancelLabel: "Close",
    body: `
      <div class="d-flex align-items-center gap-3 mb-4">
        ${contact.photo ? `<img class="avatar avatar-lg" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-lg">${initials(contact.name)}</span>`}
        <div class="min-w-0">
          <h3 class="mb-1">${escapeHtml(contact.name)}</h3>
          <div class="text-app-muted" style="font-size:.82rem">${escapeHtml(contact.company || "No company")}</div>
          ${contact.favorite ? '<span class="badge-app badge-pending mt-1"><i class="bi bi-star-fill"></i>Favorite</span>' : ""}
        </div>
      </div>
      <div class="row g-3">
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-envelope"></i><span><small>Email</small>${contact.email ? `<a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>` : "Not provided"}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-telephone"></i><span><small>Phone</small>${contact.phone ? `<a href="tel:${escapeHtml(contact.phone.replace(/\s/g, ""))}">${escapeHtml(contact.phone)}</a>` : "Not provided"}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-geo-alt"></i><span><small>Address</small>${escapeHtml(contact.address || "Not provided")}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-cake2"></i><span><small>Birthday</small>${contact.birthday ? `${escapeHtml(contact.birthday)}${birthday ? ` · ${birthday.formatted}` : ""}` : "Not provided"}</span></div></div>
        <div class="col-12"><div class="contact-detail-row"><i class="bi bi-tags"></i><span><small>Categories</small>${labels.length ? labels.map((label) => `<span class="tag-chip me-1">${escapeHtml(label)}</span>`).join("") : "None"}</span></div></div>
        <div class="col-12"><div class="contact-detail-row"><i class="bi bi-sticky"></i><span><small>Notes</small>${escapeHtml(contact.notes || "No notes")}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-calendar-plus"></i><span><small>Added</small>${formatDate(contact.createdAt)}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-clock-history"></i><span><small>Last updated</small>${formatDate(contact.updatedAt)}</span></div></div>
      </div>
    `,
  });
}
