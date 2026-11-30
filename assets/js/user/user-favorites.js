import { mockApi } from "../global/api.js";
import { openContactDetailModal } from "./contact-detail.js";
import { emptyState, toast } from "../global/components/ui.js";
import { debounce, escapeHtml, initials } from "../global/utils.js";

let user = null;
let favorites = [];
let categories = [];

export async function initUserFavorites(currentUser) {
  user = currentUser;
  document
    .getElementById("favorite-search")
    .addEventListener("input", debounce(renderFavorites));
  await loadFavorites();
}

async function loadFavorites() {
  try {
    const [contacts, allCategories] = await Promise.all([
      mockApi.getContacts({ ownerId: user.id }),
      mockApi.getCategories(user.id),
    ]);
    favorites = contacts.filter((contact) => contact.favorite);
    categories = allCategories;
    renderFavorites();
  } catch (error) {
    document.getElementById("favorites-grid").innerHTML =
      `<div class="alert alert-danger">${escapeHtml(error.message)}</div>`;
  }
}

function renderFavorites() {
  const query = document
    .getElementById("favorite-search")
    .value.trim()
    .toLowerCase();
  const visible = favorites.filter(
    (contact) =>
      !query ||
      [contact.name, contact.email, contact.company].some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(query),
      ),
  );
  document.getElementById("favorite-count").innerHTML =
    `<i class="bi bi-star-fill"></i>${favorites.length} favorite${favorites.length === 1 ? "" : "s"}`;

  const grid = document.getElementById("favorites-grid");
  if (!visible.length) {
    grid.className = "app-card";
    grid.innerHTML = emptyState({
      icon: "bi-star",
      title: favorites.length ? "No matching favorites" : "No favorites yet",
      message: favorites.length
        ? "Try a different search term."
        : "Star a contact from My Contacts to see it here.",
      actionLabel: favorites.length ? "" : "Browse contacts",
      actionHref: favorites.length ? "" : "contacts.html",
    });
    return;
  }

  grid.className = "contact-grid";
  grid.innerHTML = visible
    .map((contact) => {
      const labels = contact.categoryIds
        .map((id) => categories.find((item) => item.id === id))
        .filter(Boolean)
        .map((item) => item.name);
      return `
      <article class="app-card contact-tile">
        <div class="contact-tile-top">
          ${contact.photo ? `<img class="avatar" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar">${initials(contact.name)}</span>`}
          <i class="bi bi-star-fill text-warning fs-5"></i>
        </div>
        <h3>${escapeHtml(contact.name)}</h3>
        <p>${escapeHtml(contact.company || "No company")}</p>
        <div class="mt-3" style="font-size:.78rem">
          <div class="text-app-muted mb-1"><i class="bi bi-envelope me-2"></i>${escapeHtml(contact.email || "—")}</div>
          <div class="text-app-muted"><i class="bi bi-telephone me-2"></i>${escapeHtml(contact.phone || "—")}</div>
        </div>
        <div class="mt-3">${
          labels.length
            ? labels
                .slice(0, 2)
                .map(
                  (label) =>
                    `<span class="tag-chip me-1">${escapeHtml(label)}</span>`,
                )
                .join("")
            : ""
        }</div>
        <div class="contact-tile-actions">
          <button type="button" class="btn btn-app-soft btn-sm flex-fill" data-view="${contact.id}"><i class="bi bi-eye me-1"></i>View</button>
          <button type="button" class="btn btn-app-outline btn-sm flex-fill" data-remove="${contact.id}"><i class="bi bi-star me-1"></i>Remove</button>
        </div>
      </article>
    `;
    })
    .join("");

  grid.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () =>
      openContactDetailModal(
        favorites.find((item) => item.id === button.dataset.view),
        categories,
      ),
    );
  });
  grid.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", async () => {
      const contact = favorites.find(
        (item) => item.id === button.dataset.remove,
      );
      if (!contact) return;
      try {
        await mockApi.toggleFavorite(contact.id);
        await loadFavorites();
        toast(
          `${contact.name} removed from favorites.`,
          "success",
          "Favorites updated",
        );
      } catch (error) {
        toast(error.message, "error", "Unable to update");
      }
    });
  });
}
