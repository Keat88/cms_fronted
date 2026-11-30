import { avatarFor, mockApi } from "../global/api.js";
import {
  confirmDialog,
  emptyState,
  openModal,
  statusBadge,
  toast,
} from "../global/components/ui.js";
import { debounce, escapeHtml, formatDate, paginate } from "../global/utils.js";

let user = null;
let users = [];
let contactCounts = {};
let filtered = [];
let currentPage = 1;
const pageSize = 7;

export async function initAdminUsers(currentUser) {
  user = currentUser;
  document.getElementById("user-search").addEventListener(
    "input",
    debounce(() => {
      currentPage = 1;
      applyFilters();
    }),
  );
  document
    .getElementById("user-status-filter")
    .addEventListener("change", () => {
      currentPage = 1;
      applyFilters();
    });
  document.getElementById("user-role-filter").addEventListener("change", () => {
    currentPage = 1;
    applyFilters();
  });
  await loadUsers();
}
async function loadUsers() {
  try {
    const [allUsers, contacts] = await Promise.all([
      mockApi.getUsers(),
      mockApi.getContacts(),
    ]);
    users = allUsers;
    contactCounts = contacts.reduce((counts, contact) => {
      counts[contact.ownerId] = (counts[contact.ownerId] || 0) + 1;
      return counts;
    }, {});
    applyFilters();
  } catch (error) {
    document.getElementById("users-table").innerHTML =
      `<div class="alert alert-danger m-3">${escapeHtml(error.message)}</div>`;
  }
}

function applyFilters() {
  const query = document
    .getElementById("user-search")
    .value.trim()
    .toLowerCase();
  const status = document.getElementById("user-status-filter").value;
  const role = document.getElementById("user-role-filter").value;
  filtered = users.filter((item) => {
    const matchesQuery =
      !query ||
      String(item.name || "")
        .toLowerCase()
        .includes(query) ||
      String(item.email || "")
        .toLowerCase()
        .includes(query);
    const matchesStatus = status === "all" || item.status === status;
    const matchesRole = role === "all" || item.role === role;
    return matchesQuery && matchesStatus && matchesRole;
  });
  renderTable();
}

function renderTable() {
  const result = paginate(filtered, currentPage, pageSize);
  currentPage = result.page;
  document.getElementById("user-result-count").textContent =
    `${result.total} result${result.total === 1 ? "" : "s"}`;
  document.getElementById("users-page-info").textContent = result.total
    ? `Showing ${result.start}–${result.end} of ${result.total}`
    : "No users to show";

  const body = document.getElementById("users-table");
  if (!result.items.length) {
    body.innerHTML = emptyState({
      icon: "bi-people",
      title: "No users found",
      message: "Try adjusting your search or filters to find an account.",
    });
  } else {
    body.innerHTML = `
      <table class="app-table">
        <thead><tr><th>User</th><th>Role</th><th>Contacts</th><th>Joined</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          ${result.items
            .map(
              (item) => `
            <tr>
              <td><div class="d-flex align-items-center gap-2">${avatarFor(item, "avatar-sm")}<div><div class="table-title">${escapeHtml(item.name)}</div><div class="table-subtitle">${escapeHtml(item.email)}</div></div></div></td>
              <td><span class="badge-app ${item.role === "ADMIN" ? "badge-info" : "badge-inactive"}">${escapeHtml(item.role)}</span></td>
              <td>${contactCounts[item.id] || 0}</td>
              <td class="text-app-muted">${formatDate(item.joinedAt)}</td>
              <td>${statusBadge(item.status)}</td>
              <td><div class="cell-actions">
                <button type="button" class="btn btn-icon" data-view-user="${item.id}" aria-label="View ${escapeHtml(item.name)}"><i class="bi bi-eye"></i></button>
                ${item.role === "ADMIN" ? '<span class="badge-app badge-inactive">Protected</span>' : `<button type="button" class="btn btn-icon" data-toggle-status="${item.id}" aria-label="Change status for ${escapeHtml(item.name)}"><i class="bi ${item.status === "ACTIVE" ? "bi-pause-circle" : "bi-play-circle"}"></i></button>`}
              </div></td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
    `;
  }
  renderPagination(result);
  bindRowActions();
}

function renderPagination(result) {
  const root = document.getElementById("users-pagination");
  const pageItem = (label, page, disabled = false, active = false) => `
    <li class="page-item ${disabled ? "disabled" : ""} ${active ? "active" : ""}">
      <button type="button" class="page-link" data-page="${page}" ${disabled ? "disabled" : ""}>${label}</button>
    </li>
  `;
  root.innerHTML = [
    pageItem("‹", result.page - 1, result.page === 1),
    ...Array.from({ length: result.totalPages }, (_, index) =>
      pageItem(String(index + 1), index + 1, false, index + 1 === result.page),
    ),
    pageItem("›", result.page + 1, result.page === result.totalPages),
  ].join("");
  root.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      currentPage = Number(button.dataset.page);
      renderTable();
    });
  });
}

function bindRowActions() {
  document.querySelectorAll("[data-view-user]").forEach((button) => {
    button.addEventListener("click", () =>
      openUserDetails(button.dataset.viewUser),
    );
  });
  document.querySelectorAll("[data-toggle-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = users.find(
        (item) => item.id === button.dataset.toggleStatus,
      );
      if (!target) return;
      const nextStatus = target.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
      confirmDialog({
        title: "Change account status",
        message: `${target.name} will be marked ${nextStatus.toLowerCase()}. This is a demo action only.`,
        confirmLabel: nextStatus === "ACTIVE" ? "Activate" : "Suspend",
        onConfirm: async () => {
          await mockApi.updateUserStatus(target.id, nextStatus);
          await loadUsers();
          toast(
            `${target.name} is now ${nextStatus.toLowerCase()}.`,
            "success",
            "Status updated",
          );
        },
      });
    });
  });
}

function openUserDetails(userId) {
  const target = users.find((item) => item.id === userId);
  if (!target) return;
  openModal({
    title: "User details",
    size: "modal-md",
    showConfirm: false,
    cancelLabel: "Close",
    body: `
      <div class="d-flex align-items-center gap-3 mb-4">
        ${avatarFor(target, "avatar-lg")}
        <div><h3 class="mb-1">${escapeHtml(target.name)}</h3><div class="text-app-muted" style="font-size:.82rem">${escapeHtml(target.email)}</div>${statusBadge(target.status)}</div>
      </div>
      <div class="contact-detail-row"><i class="bi bi-person-badge"></i><span><small>Role</small>${escapeHtml(target.role)}</span></div>
      <div class="contact-detail-row"><i class="bi bi-telephone"></i><span><small>Phone</small>${escapeHtml(target.phone || "Not provided")}</span></div>
      <div class="contact-detail-row"><i class="bi bi-building"></i><span><small>Company</small>${escapeHtml(target.company || "Not provided")}</span></div>
      <div class="contact-detail-row"><i class="bi bi-geo-alt"></i><span><small>Location</small>${escapeHtml(target.location || "Not provided")}</span></div>
      <div class="contact-detail-row"><i class="bi bi-calendar-plus"></i><span><small>Joined</small>${formatDate(target.joinedAt)}</span></div>
      <div class="contact-detail-row"><i class="bi bi-person-lines-fill"></i><span><small>Contacts owned</small>${contactCounts[target.id] || 0}</span></div>
    `,
  });
}
