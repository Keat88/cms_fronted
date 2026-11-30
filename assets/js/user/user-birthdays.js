import { mockApi } from "../global/api.js";
import { openContactDetailModal } from "./contact-detail.js";
import { emptyState } from "../global/components/ui.js";
import { debounce, escapeHtml, initials } from "../global/utils.js";

let user = null;
let birthdays = [];
let categories = [];

export async function initUserBirthdays(currentUser) {
  user = currentUser;
  document
    .getElementById("birthday-search")
    .addEventListener("input", debounce(renderBirthdays));
  document
    .getElementById("birthday-window")
    .addEventListener("change", renderBirthdays);
  await loadBirthdays();
}

async function loadBirthdays() {
  try {
    const [allBirthdays, allCategories] = await Promise.all([
      mockApi.getUpcomingBirthdays(user.id, 365),
      mockApi.getCategories(user.id),
    ]);
    birthdays = allBirthdays;
    categories = allCategories;
    renderStats();
    renderBirthdays();
  } catch (error) {
    document.getElementById("birthday-list").innerHTML =
      `<div class="alert alert-danger">${escapeHtml(error.message)}</div>`;
  }
}

function renderStats() {
  const today = birthdays.filter((item) => item.isToday).length;
  const week = birthdays.filter((item) => item.daysUntil <= 7).length;
  const stat = (label, value, icon, meta) => `
    <div class="col-12 col-sm-6 col-xl-4"><div class="app-card stat-card h-100">
      <div class="stat-top"><div class="stat-icon"><i class="bi ${icon}"></i></div></div>
      <div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-meta">${meta}</div>
    </div></div>
  `;
  document.getElementById("birthday-stats").innerHTML = [
    stat(
      "Today",
      today,
      "bi-cake2",
      today ? "Celebrate with your contacts" : "No birthdays today",
    ),
    stat("Next 7 days", week, "bi-calendar-week", "Based on saved birthdays"),
    stat(
      "All upcoming",
      birthdays.length,
      "bi-calendar3",
      "Within the next year",
    ),
  ].join("");
}

function renderBirthdays() {
  const windowDays = Number(document.getElementById("birthday-window").value);
  const query = document
    .getElementById("birthday-search")
    .value.trim()
    .toLowerCase();
  const visible = birthdays.filter(
    (item) =>
      item.daysUntil <= windowDays &&
      (!query ||
        String(item.name || "")
          .toLowerCase()
          .includes(query) ||
        String(item.contact.company || "")
          .toLowerCase()
          .includes(query)),
  );
  document.getElementById("birthday-count").textContent =
    `${visible.length} birthday${visible.length === 1 ? "" : "s"}`;

  const root = document.getElementById("birthday-list");
  if (!visible.length) {
    root.innerHTML = emptyState({
      icon: "bi-cake2",
      title: "No birthdays found",
      message: "Try a wider time window or add a birthday to a contact.",
    });
    return;
  }

  root.innerHTML = visible
    .map((item) => {
      const date = new Date(item.date);
      return `
      <div class="birthday-item ${item.isToday ? "birthday-today rounded-3 px-2" : ""}">
        <div class="birthday-date ${item.isToday ? "birthday-today" : ""}">
          <strong>${date.getUTCDate()}</strong>
          <small>${new Intl.DateTimeFormat("en-US", { month: "short" }).format(date)}</small>
        </div>
        ${item.contact.photo ? `<img class="avatar" src="${escapeHtml(item.contact.photo)}" alt="">` : `<span class="avatar">${initials(item.name)}</span>`}
        <div class="min-w-0 flex-grow-1">
          <strong class="d-block" style="font-size:.86rem">${escapeHtml(item.name)} ${item.isToday ? '<span class="badge-app badge-pending ms-1">Today</span>' : ""}</strong>
          <small class="text-app-muted" style="font-size:.74rem">${escapeHtml(item.contact.company || "Personal contact")} · ${escapeHtml(item.formatted)}${item.age ? ` · turning ${item.age}` : ""}</small>
        </div>
        <span class="badge-app ${item.isToday ? "badge-active" : "badge-inactive"}">${item.isToday ? "Today" : item.daysUntil === 1 ? "Tomorrow" : `${item.daysUntil} days`}</span>
        <button type="button" class="btn btn-icon" data-birthday-contact="${item.id}" aria-label="View ${escapeHtml(item.name)}"><i class="bi bi-eye"></i></button>
      </div>
    `;
    })
    .join("");

  root.querySelectorAll("[data-birthday-contact]").forEach((button) => {
    button.addEventListener("click", () => {
      openContactDetailModal(
        birthdays.find((item) => item.id === button.dataset.birthdayContact)
          ?.contact,
        categories,
      );
    });
  });
}
