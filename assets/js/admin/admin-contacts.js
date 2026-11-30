import { mockApi } from "../global/api.js";
import { emptyState, openModal } from "../global/components/ui.js";
import {
  createDisposer,
  debounce,
  escapeHtml,
  formatDate,
  initials,
  paginate,
} from "../global/utils.js";

let user = null;
let contacts = [];
let users = [];
let categories = [];
let filtered = [];
let currentPage = 1;
const pageSize = 8;
let disposer = null;

export async function initAdminContacts(currentUser) {
  user = currentUser;
  disposer = createDisposer();
  const query = new URLSearchParams(window.location.search).get("q") || "";
  document.getElementById("contact-search").value = query;
  document.getElementById("contact-search").addEventListener(
    "input",
    debounce(() => {
      currentPage = 1;
      applyFilters();
    }),
  );
  document.getElementById("owner-filter").addEventListener("change", () => {
    currentPage = 1;
    applyFilters();
  });
  document.getElementById("category-filter").addEventListener("change", () => {
    currentPage = 1;
    applyFilters();
  });
  disposer.add(window, "app:search", (event) => {
    document.getElementById("contact-search").value = event.detail.query;
    currentPage = 1;
    applyFilters();
  });
  await loadContacts();
  return () => disposer?.run();
}

async function loadContacts() {
  try {
    const [allContacts, allUsers] = await Promise.all([
      mockApi.getContacts(),
      mockApi.getUsers(),
    ]);
    contacts = allContacts;
    users = allUsers;
    categories = await getEveryCategory();
    populateFilters();
    applyFilters();
  } catch (error) {
    document.getElementById("contacts-table").innerHTML =
      `<div class="alert alert-danger m-3">${escapeHtml(error.message)}</div>`;
  }
}

async function getEveryCategory() {
  const perUser = await Promise.all(
    users.map((item) => mockApi.getCategories(item.id)),
  );
  return perUser.flat();
}

function populateFilters() {
  const owner = document.getElementById("owner-filter");
  const category = document.getElementById("category-filter");
  owner.innerHTML =
    '<option value="all">All owners</option>' +
    users
      .map(
        (item) =>
          `<option value="${item.id}">${escapeHtml(item.name)}</option>`,
      )
      .join("");
  category.innerHTML =
    '<option value="all">All categories</option>' +
    categories
      .map(
        (item) =>
          `<option value="${item.id}">${escapeHtml(item.name)}</option>`,
      )
      .join("");
}

function ownerFor(contact) {
  return (
    users.find((item) => item.id === contact.ownerId) || {
      name: "Unknown",
      email: "—",
    }
  );
}

function categoryLabels(contact) {
  return contact.categoryIds
    .map((id) => categories.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => item.name);
}

function applyFilters() {
  const query = document
    .getElementById("contact-search")
    .value.trim()
    .toLowerCase();
  const ownerId = document.getElementById("owner-filter").value;
  const categoryId = document.getElementById("category-filter").value;
  filtered = contacts.filter((contact) => {
    const owner = ownerFor(contact);
    const matchesQuery =
      !query ||
      [
        contact.name,
        contact.email,
        contact.phone,
        contact.company,
        owner.name,
      ].some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(query),
      );
    const matchesOwner = ownerId === "all" || contact.ownerId === ownerId;
    const matchesCategory =
      categoryId === "all" || contact.categoryIds.includes(categoryId);
    return matchesQuery && matchesOwner && matchesCategory;
  });
  renderTable();
}

function renderTable() {
  const result = paginate(filtered, currentPage, pageSize);
  currentPage = result.page;
  document.getElementById("contact-result-count").textContent =
    `${result.total} contact${result.total === 1 ? "" : "s"}`;
  document.getElementById("contacts-page-info").textContent = result.total
    ? `Showing ${result.start}–${result.end} of ${result.total}`
    : "No contacts to show";

  const body = document.getElementById("contacts-table");
  if (!result.items.length) {
    body.innerHTML = emptyState({
      icon: "bi-person-x",
      title: "No contacts found",
      message: "Try a different search term or clear the filters.",
    });
  } else {
    body.innerHTML = `
      <table class="app-table">
        <thead><tr><th>Contact</th><th>Contact details</th><th>Owner</th><th>Categories</th><th>Created</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          ${result.items
            .map((contact) => {
              const owner = ownerFor(contact);
              const labels = categoryLabels(contact);
              return `
              <tr>
                <td><div class="d-flex align-items-center gap-2">${contact.photo ? `<img class="avatar avatar-sm" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-sm">${initials(contact.name)}</span>`}<div><div class="table-title">${escapeHtml(contact.name)}</div><div class="table-subtitle">${escapeHtml(contact.company || "No company")}</div></div></div></td>
                <td><div class="table-subtitle">${escapeHtml(contact.email || "—")}</div><div class="table-subtitle">${escapeHtml(contact.phone || "—")}</div></td>
                <td><div class="table-title" style="font-size:.8rem">${escapeHtml(owner.name)}</div><div class="table-subtitle">${escapeHtml(owner.email)}</div></td>
                <td>${labels.length ? labels.map((label) => `<span class="tag-chip">${escapeHtml(label)}</span>`).join(" ") : '<span class="text-app-muted" style="font-size:.78rem">—</span>'}</td>
                <td class="text-app-muted">${formatDate(contact.createdAt)}</td>
                <td><div class="cell-actions"><button type="button" class="btn btn-icon" data-view-contact="${contact.id}" aria-label="View ${escapeHtml(contact.name)}"><i class="bi bi-eye"></i></button></div></td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }
  renderPagination(result);
  document.querySelectorAll("[data-view-contact]").forEach((button) => {
    button.addEventListener("click", () =>
      openContactDetails(button.dataset.viewContact),
    );
  });
}

function renderPagination(result) {
  const root = document.getElementById("contacts-pagination");
  const item = (label, page, disabled = false, active = false) =>
    `<li class="page-item ${disabled ? "disabled" : ""} ${active ? "active" : ""}"><button type="button" class="page-link" data-page="${page}" ${disabled ? "disabled" : ""}>${label}</button></li>`;
  root.innerHTML = [
    item("‹", result.page - 1, result.page === 1),
    ...Array.from({ length: result.totalPages }, (_, index) =>
      item(String(index + 1), index + 1, false, index + 1 === result.page),
    ),
    item("›", result.page + 1, result.page === result.totalPages),
  ].join("");
  root.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      currentPage = Number(button.dataset.page);
      renderTable();
    });
  });
}

function openContactDetails(contactId) {
  const contact = contacts.find((item) => item.id === contactId);
  if (!contact) return;
  const owner = ownerFor(contact);
  const labels = categoryLabels(contact);
  openModal({
    title: "Contact details",
    showConfirm: false,
    cancelLabel: "Close",
    body: `
      <div class="d-flex align-items-center gap-3 mb-4">
        ${contact.photo ? `<img class="avatar avatar-lg" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-lg">${initials(contact.name)}</span>`}
        <div><h3 class="mb-1">${escapeHtml(contact.name)}</h3><div class="text-app-muted" style="font-size:.82rem">${escapeHtml(contact.company || "No company")}</div><span class="badge-app badge-info">Owned by ${escapeHtml(owner.name)}</span></div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-envelope"></i><span><small>Email</small>${escapeHtml(contact.email || "Not provided")}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-telephone"></i><span><small>Phone</small>${escapeHtml(contact.phone || "Not provided")}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-geo-alt"></i><span><small>Address</small>${escapeHtml(contact.address || "Not provided")}</span></div></div>
        <div class="col-md-6"><div class="contact-detail-row"><i class="bi bi-cake2"></i><span><small>Birthday</small>${escapeHtml(contact.birthday || "Not provided")}</span></div></div>
      </div>
      ${contact.notes ? `<div class="contact-detail-row"><i class="bi bi-sticky"></i><span><small>Notes</small>${escapeHtml(contact.notes)}</span></div>` : ""}
      <div class="contact-detail-row"><i class="bi bi-tags"></i><span><small>Categories</small>${labels.length ? labels.map((label) => escapeHtml(label)).join(", ") : "None"}</span></div>
      <div class="contact-detail-row"><i class="bi bi-clock"></i><span><small>Created</small>${formatDate(contact.createdAt)}</span></div>
      <div class="alert alert-info mt-3 mb-0" style="font-size:.76rem"><i class="bi bi-lock me-2"></i>This view is read-only for administrators.</div>
    `,
  });
}
