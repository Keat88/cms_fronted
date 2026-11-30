import { mockApi } from "../global/api.js";
import {
  confirmDialog,
  emptyState,
  openModal,
  toast,
} from "../global/components/ui.js";
import { escapeHtml, formatDate } from "../global/utils.js";

let user = null;
let categories = [];
let contacts = [];

export async function initUserCategories(currentUser) {
  user = currentUser;
  const name = document.getElementById("category-name");
  name.addEventListener("input", () => {
    name.classList.remove("is-invalid-app");
    document.getElementById("category-name-error").textContent = "";
  });

  document
    .getElementById("category-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = name.value.trim();
      if (!value) {
        name.classList.add("is-invalid-app");
        document.getElementById("category-name-error").textContent =
          "Category name is required.";
        name.focus();
        return;
      }
      const button = event.submitter;
      button.disabled = true;
      try {
        await mockApi.createCategory(user.id, {
          name: value,
          color: document.getElementById("category-color").value,
        });
        name.value = "";
        toast("Category created.", "success", "Saved");
        await loadCategories();
      } catch (error) {
        toast(error.message, "error", "Unable to create");
      } finally {
        button.disabled = false;
      }
    });

  await loadCategories();
}

async function loadCategories() {
  try {
    const [allCategories, allContacts] = await Promise.all([
      mockApi.getCategories(user.id),
      mockApi.getContacts({ ownerId: user.id }),
    ]);
    categories = allCategories;
    contacts = allContacts;
    renderCategories();
  } catch (error) {
    document.getElementById("categories-list").innerHTML =
      `<div class="alert alert-danger m-3">${escapeHtml(error.message)}</div>`;
  }
}

function renderCategories() {
  document.getElementById("category-count").textContent = String(
    categories.length,
  );
  const root = document.getElementById("categories-list");
  if (!categories.length) {
    root.innerHTML = emptyState({
      icon: "bi-tags",
      title: "No categories yet",
      message: "Create your first category to organize your contacts.",
    });
    return;
  }
  root.innerHTML = `
    <div class="table-responsive-app">
      <table class="app-table">
        <thead><tr><th>Category</th><th>Contacts</th><th>Created</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          ${categories
            .map((category) => {
              const count = contacts.filter((contact) =>
                contact.categoryIds.includes(category.id),
              ).length;
              return `
              <tr>
                <td><div class="d-flex align-items-center gap-2"><span class="category-swatch" style="background:${escapeHtml(category.color)}"></span><div><div class="table-title">${escapeHtml(category.name)}</div><div class="table-subtitle">Marker color</div></div></div></td>
                <td><span class="badge-app badge-emerald">${count}</span></td>
                <td class="text-app-muted">${formatDate(category.createdAt)}</td>
                <td><div class="cell-actions">
                  <button type="button" class="btn btn-icon" data-edit="${category.id}" aria-label="Edit ${escapeHtml(category.name)}"><i class="bi bi-pencil"></i></button>
                  <button type="button" class="btn btn-icon danger" data-delete="${category.id}" aria-label="Delete ${escapeHtml(category.name)}"><i class="bi bi-trash3"></i></button>
                </div></td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  root.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () =>
      openEditModal(categories.find((item) => item.id === button.dataset.edit)),
    );
  });
  root.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const category = categories.find(
        (item) => item.id === button.dataset.delete,
      );
      if (!category) return;
      confirmDialog({
        title: "Delete category",
        message: `${category.name} will be removed from all contacts. Contacts themselves will not be deleted.`,
        confirmLabel: "Delete category",
        onConfirm: async () => {
          await mockApi.deleteCategory(category.id);
          await loadCategories();
          toast(`${category.name} was deleted.`, "success", "Category removed");
        },
      });
    });
  });
}

function openEditModal(category) {
  if (!category) return;
  openModal({
    title: "Edit category",
    size: "modal-md",
    body: `
      <div class="mb-3"><label class="form-label" for="edit-category-name">Category name</label><input class="form-control" id="edit-category-name" value="${escapeHtml(category.name)}"><div class="field-error" id="edit-category-name-error"></div></div>
      <div class="mb-1"><label class="form-label" for="edit-category-color">Color</label><input class="form-control form-control-color" type="color" id="edit-category-color" value="${escapeHtml(category.color)}"></div>
    `,
    confirmLabel: "Save changes",
    onConfirm: async (modal) => {
      const nameInput = modal.querySelector("#edit-category-name");
      const name = nameInput.value.trim();
      if (!name) {
        nameInput.classList.add("is-invalid-app");
        modal.querySelector("#edit-category-name-error").textContent =
          "Category name is required.";
        return false;
      }
      await mockApi.updateCategory(category.id, {
        name,
        color: modal.querySelector("#edit-category-color").value,
      });
      await loadCategories();
      toast("Category updated.", "success", "Saved");
    },
  });
}
