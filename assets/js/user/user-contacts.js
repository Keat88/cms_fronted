import { mockApi } from "../global/api.js";
import { openContactDetailModal } from "./contact-detail.js";
import {
  confirmDialog,
  emptyState,
  openModal,
  toast,
} from "../global/components/ui.js";
import {
  createDisposer,
  debounce,
  escapeHtml,
  formatDate,
  initials,
  isValidEmail,
  paginate,
} from "../global/utils.js";

let user = null;
let contacts = [];
let categories = [];
let filtered = [];
let currentPage = 1;
const pageSize = 7;
let disposer = null;

export async function initUserContacts(currentUser) {
  user = currentUser;
  disposer = createDisposer();
  const query = new URLSearchParams(window.location.search).get("q") || "";
  document.getElementById("contact-search").value = query;

  document
    .querySelector('[data-action="new-contact"]')
    .addEventListener("click", () => openContactModal());
  document.getElementById("contact-search").addEventListener(
    "input",
    debounce(() => {
      currentPage = 1;
      applyFilters();
    }),
  );
  ["category-filter", "favorite-filter", "sort-filter"].forEach((id) => {
    document.getElementById(id).addEventListener("change", () => {
      currentPage = 1;
      applyFilters();
    });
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
    const [allContacts, allCategories] = await Promise.all([
      mockApi.getContacts({ ownerId: user.id }),
      mockApi.getCategories(user.id),
    ]);
    contacts = allContacts;
    categories = allCategories;
    document.getElementById("category-filter").innerHTML =
      '<option value="all">All categories</option>' +
      categories
        .map(
          (item) =>
            `<option value="${item.id}">${escapeHtml(item.name)}</option>`,
        )
        .join("");
    applyFilters();
  } catch (error) {
    document.getElementById("contacts-table").innerHTML =
      `<div class="alert alert-danger m-3">${escapeHtml(error.message)}</div>`;
  }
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
  const categoryId = document.getElementById("category-filter").value;
  const favorite = document.getElementById("favorite-filter").value;
  const sort = document.getElementById("sort-filter").value;

  filtered = contacts.filter((contact) => {
    const matchesQuery =
      !query ||
      [
        contact.name,
        contact.email,
        contact.phone,
        contact.company,
        contact.address,
      ].some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(query),
      );
    const matchesCategory =
      categoryId === "all" || contact.categoryIds.includes(categoryId);
    const matchesFavorite =
      favorite === "all" ||
      (favorite === "yes" ? contact.favorite : !contact.favorite);
    return matchesQuery && matchesCategory && matchesFavorite;
  });

  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "oldest")
    filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (sort === "newest")
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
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
      icon: "bi-person-plus",
      title: contacts.length
        ? "No matching contacts"
        : "Your contact list is empty",
      message: contacts.length
        ? "Try another search or clear the filters."
        : "Add your first contact to start building your network.",
      actionLabel: contacts.length ? "" : "Add contact",
      actionAttrs: contacts.length ? "" : "data-empty-add",
    });
    const addButton = body.querySelector("[data-empty-add]");
    if (addButton)
      addButton.addEventListener("click", () => openContactModal());
  } else {
    body.innerHTML = `
      <table class="app-table">
        <thead><tr><th>Contact</th><th>Phone / Email</th><th>Categories</th><th>Added</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          ${result.items
            .map((contact) => {
              const labels = categoryLabels(contact);
              return `
              <tr>
                <td><div class="d-flex align-items-center gap-2">${contact.photo ? `<img class="avatar avatar-sm" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-sm">${initials(contact.name)}</span>`}<div><div class="table-title">${escapeHtml(contact.name)} ${contact.favorite ? '<i class="bi bi-star-fill text-warning ms-1" style="font-size:.72rem"></i>' : ""}</div><div class="table-subtitle">${escapeHtml(contact.company || "No company")}</div></div></div></td>
                <td><div class="table-subtitle">${escapeHtml(contact.phone || "—")}</div><div class="table-subtitle">${escapeHtml(contact.email || "—")}</div></td>
                <td>${
                  labels.length
                    ? labels
                        .slice(0, 2)
                        .map(
                          (label) =>
                            `<span class="tag-chip">${escapeHtml(label)}</span>`,
                        )
                        .join(" ")
                    : '<span class="text-app-muted" style="font-size:.78rem">—</span>'
                }</td>
                <td class="text-app-muted">${formatDate(contact.createdAt)}</td>
                <td><div class="cell-actions">
                  <button type="button" class="btn btn-icon" data-view="${contact.id}" aria-label="View ${escapeHtml(contact.name)}"><i class="bi bi-eye"></i></button>
                  <button type="button" class="btn btn-icon" data-favorite="${contact.id}" aria-label="Toggle favorite for ${escapeHtml(contact.name)}"><i class="bi ${contact.favorite ? "bi-star-fill text-warning" : "bi-star"}"></i></button>
                  <button type="button" class="btn btn-icon" data-edit="${contact.id}" aria-label="Edit ${escapeHtml(contact.name)}"><i class="bi bi-pencil"></i></button>
                  <button type="button" class="btn btn-icon danger" data-delete="${contact.id}" aria-label="Delete ${escapeHtml(contact.name)}"><i class="bi bi-trash3"></i></button>
                </div></td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }
  renderPagination(result);
  bindRowActions();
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

function bindRowActions() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () =>
      openContactDetailModal(
        contacts.find((item) => item.id === button.dataset.view),
        categories,
      ),
    );
  });
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await mockApi.toggleFavorite(button.dataset.favorite);
        await loadContacts();
        toast("Favorite status updated.", "success", "Contact updated");
      } catch (error) {
        toast(error.message, "error", "Unable to update");
      }
    });
  });
  document.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () =>
      openContactModal(
        contacts.find((item) => item.id === button.dataset.edit),
      ),
    );
  });
  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const contact = contacts.find(
        (item) => item.id === button.dataset.delete,
      );
      if (!contact) return;
      confirmDialog({
        title: "Delete contact",
        message: `${contact.name} and its notes will be removed from your workspace.`,
        confirmLabel: "Delete contact",
        onConfirm: async () => {
          await mockApi.deleteContact(contact.id);
          await loadContacts();
          toast(`${contact.name} was deleted.`, "success", "Contact removed");
        },
      });
    });
  });
}

function contactFormBody(contact) {
  const value = (field) => escapeHtml(contact?.[field] || "");
  const selected = new Set(contact?.categoryIds || []);
  return `
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label" for="contact-name">Full name <span class="text-danger">*</span></label><input class="form-control" id="contact-name" value="${value("name")}" required><div class="field-error" id="contact-name-error"></div></div>
      <div class="col-md-6"><label class="form-label" for="contact-email">Email address</label><input class="form-control" type="email" id="contact-email" value="${value("email")}"><div class="field-error" id="contact-email-error"></div></div>
      <div class="col-md-6"><label class="form-label" for="contact-phone">Phone number</label><input class="form-control" type="tel" id="contact-phone" value="${value("phone")}"></div>
      <div class="col-md-6"><label class="form-label" for="contact-company">Company</label><input class="form-control" id="contact-company" value="${value("company")}"></div>
      <div class="col-12"><label class="form-label" for="contact-address">Address</label><input class="form-control" id="contact-address" value="${value("address")}"></div>
      <div class="col-md-6"><label class="form-label" for="contact-birthday">Birthday</label><input class="form-control" type="date" id="contact-birthday" value="${value("birthday")}"></div>
      <div class="col-md-6"><label class="form-label" for="contact-photo-input">Photo</label><div class="d-flex align-items-center gap-2"><span class="avatar avatar-sm" id="contact-photo-preview">${contact?.photo ? `<img class="avatar avatar-sm" src="${value("photo")}" alt="">` : initials(contact?.name || "?")}</span><input class="form-control form-control-sm" type="file" id="contact-photo-input" accept="image/*"></div><input type="hidden" id="contact-photo" value="${value("photo")}"></div>
      <div class="col-12"><label class="form-label" for="contact-notes">Notes</label><textarea class="form-control" id="contact-notes" rows="3">${value("notes")}</textarea></div>
      <div class="col-12">
        <label class="form-label">Categories</label>
        <div class="d-flex flex-wrap gap-3">
          ${
            categories.length
              ? categories
                  .map(
                    (category) => `
            <div class="form-check">
              <input class="form-check-input" type="checkbox" id="category-${category.id}" value="${category.id}" ${selected.has(category.id) ? "checked" : ""}>
              <label class="form-check-label" for="category-${category.id}" style="font-size:.82rem"><span class="category-swatch d-inline-block me-1" style="background:${escapeHtml(category.color)}"></span>${escapeHtml(category.name)}</label>
            </div>
          `,
                  )
                  .join("")
              : '<span class="text-app-muted" style="font-size:.8rem">No categories yet. Create one on the Categories page.</span>'
          }
        </div>
      </div>
    </div>
  `;
}

function openContactModal(contact = null) {
  const element = openModal({
    title: contact ? `Edit ${contact.name}` : "Add new contact",
    body: contactFormBody(contact),
    confirmLabel: contact ? "Save changes" : "Add contact",
    onConfirm: async (modal) => {
      const nameInput = modal.querySelector("#contact-name");
      const emailInput = modal.querySelector("#contact-email");
      nameInput.classList.remove("is-invalid-app");
      emailInput.classList.remove("is-invalid-app");
      modal.querySelector("#contact-name-error").textContent = "";
      modal.querySelector("#contact-email-error").textContent = "";

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      if (!name) {
        nameInput.classList.add("is-invalid-app");
        modal.querySelector("#contact-name-error").textContent =
          "Full name is required.";
        nameInput.focus();
        return false;
      }
      if (email && !isValidEmail(email)) {
        emailInput.classList.add("is-invalid-app");
        modal.querySelector("#contact-email-error").textContent =
          "Enter a valid email address.";
        emailInput.focus();
        return false;
      }

      const payload = {
        name,
        email,
        phone: modal.querySelector("#contact-phone").value.trim(),
        company: modal.querySelector("#contact-company").value.trim(),
        address: modal.querySelector("#contact-address").value.trim(),
        birthday: modal.querySelector("#contact-birthday").value,
        photo: modal.querySelector("#contact-photo").value,
        notes: modal.querySelector("#contact-notes").value.trim(),
        categoryIds: [
          ...modal.querySelectorAll('input[type="checkbox"]:checked'),
        ].map((input) => input.value),
      };

      if (contact) {
        await mockApi.updateContact(contact.id, payload);
        toast("Contact updated successfully.", "success", "Saved");
      } else {
        await mockApi.createContact(user.id, payload);
        toast("New contact added.", "success", "Created");
      }
      await loadContacts();
    },
  });

  if (!element) return;
  const photoInput = element.querySelector("#contact-photo-input");
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Choose an image file.", "error", "Invalid file");
      return;
    }
    if (file.size > 1024 * 1024) {
      toast(
        "Please choose an image smaller than 1 MB for this demo.",
        "error",
        "File too large",
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      element.querySelector("#contact-photo").value = reader.result;
      const preview = element.querySelector("#contact-photo-preview");
      preview.textContent = "";
      const image = document.createElement("img");
      image.className = "avatar avatar-sm";
      image.src = reader.result;
      image.alt = "";
      preview.appendChild(image);
    };
    reader.onerror = () =>
      toast("That image could not be read.", "error", "Invalid file");
    reader.readAsDataURL(file);
  });
}
