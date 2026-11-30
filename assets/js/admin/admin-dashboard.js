import { avatarFor, mockApi } from "../global/api.js";
import { statusBadge } from "../global/components/ui.js";
import { escapeHtml, formatDate, relativeTime } from "../global/utils.js";

let user = null;

export async function initAdminDashboard(currentUser) {
  user = currentUser;
  document.getElementById("today-label").textContent = formatDate(new Date(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  await loadDashboard();
}

function statCard({ label, value, icon, meta, trend }) {
  return `
    <div class="app-card stat-card h-100">
      <div class="stat-top">
        <div class="stat-icon"><i class="bi ${icon}"></i></div>
        ${trend ? `<span class="badge-app ${trend.type}">${escapeHtml(trend.label)}</span>` : ""}
      </div>
      <div class="stat-value">${value}</div>
      <div class="stat-label">${escapeHtml(label)}</div>
      <div class="stat-meta">${meta}</div>
    </div>
  `;
}

function renderStats(stats) {
  document.getElementById("admin-stats").innerHTML = `
    <div class="col-12 col-sm-6 col-xl-3">${statCard({ label: "Registered users", value: stats.totalUsers, icon: "bi-people", meta: `<span class="up">+${stats.newUsersThisMonth}</span> this month`, trend: { type: "badge-active", label: "Active" } })}</div>
    <div class="col-12 col-sm-6 col-xl-3">${statCard({ label: "Total contacts", value: stats.totalContacts.toLocaleString(), icon: "bi-person-lines-fill", meta: `<span class="up">+${stats.contactsThisMonth}</span> this month` })}</div>
    <div class="col-12 col-sm-6 col-xl-3">${statCard({ label: "Categories", value: stats.totalCategories, icon: "bi-tags", meta: "Across all workspaces" })}</div>
    <div class="col-12 col-sm-6 col-xl-3">${statCard({ label: "Activity · 7 days", value: stats.activityLast7Days, icon: "bi-activity", meta: `${stats.activeUsers} active users` })}</div>
  `;
}

function renderRecentUsers(users) {
  const root = document.getElementById("recent-users");
  if (!users.length) {
    root.innerHTML = '<div class="table-empty">No users yet.</div>';
    return;
  }
  root.innerHTML = `
    <table class="app-table">
      <thead><tr><th>User</th><th>Status</th><th>Joined</th><th></th></tr></thead>
      <tbody>
        ${users
          .map(
            (item) => `
          <tr>
            <td><div class="d-flex align-items-center gap-2">${avatarFor(item, "avatar-sm")}<div><div class="table-title">${escapeHtml(item.name)}</div><div class="table-subtitle">${escapeHtml(item.email)}</div></div></div></td>
            <td>${statusBadge(item.status)}</td>
            <td class="text-app-muted">${relativeTime(item.joinedAt)}</td>
            <td class="text-end"><a class="btn btn-icon" href="users.html" aria-label="View user"><i class="bi bi-chevron-right"></i></a></td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderRecentContacts(contacts) {
  const root = document.getElementById("recent-contacts");
  if (!contacts.length) {
    root.innerHTML =
      '<div class="text-app-muted small text-center py-4">No contacts yet.</div>';
    return;
  }
  root.innerHTML = contacts
    .map(
      (contact) => `
    <div class="activity-item">
      ${contact.photo ? `<img class="avatar avatar-sm" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-sm">${escapeHtml(contact.name.slice(0, 2).toUpperCase())}</span>`}
      <div class="min-w-0 flex-grow-1">
        <strong class="d-block text-truncate">${escapeHtml(contact.name)}</strong>
        <small>${escapeHtml(contact.company || "No company")} · ${relativeTime(contact.createdAt)}</small>
      </div>
      <a class="btn btn-icon" href="contacts.html" aria-label="View contact"><i class="bi bi-eye"></i></a>
    </div>
  `,
    )
    .join("");
}

function renderHealth(stats) {
  const activePercent = Math.round(
    (stats.activeUsers / Math.max(stats.totalUsers, 1)) * 100,
  );
  const favoritePercent = Math.round(
    (stats.favorites / Math.max(stats.totalContacts, 1)) * 100,
  );
  const notesPercent = Math.min(
    100,
    Math.round((stats.totalNotes / Math.max(stats.totalContacts, 1)) * 100),
  );
  const bars = [
    {
      label: "Active users",
      value: `${stats.activeUsers} of ${stats.totalUsers}`,
      percent: activePercent,
    },
    {
      label: "Contacts marked favorite",
      value: `${stats.favorites} contacts`,
      percent: favoritePercent,
    },
    {
      label: "Contacts with notes",
      value: `${stats.totalNotes} notes`,
      percent: notesPercent,
    },
  ];
  document.getElementById("system-health").innerHTML =
    bars
      .map(
        (bar) => `
    <div class="mb-3">


      <div class="d-flex justify-content-between mb-1" style="font-size:.8rem"><span class="fw-semibold">${escapeHtml(bar.label)}</span><span class="text-app-muted">${escapeHtml(bar.value)}</span></div>
      <div class="progress" style="height:7px;border-radius:99px;background:var(--border)"><div class="progress-bar" style="width:${bar.percent}%;background:var(--primary);border-radius:99px"></div></div>
    </div>
  `,
      )
      .join("") +
    '<p class="text-app-muted mb-0" style="font-size:.75rem">Metrics are generated from the local demo dataset.</p>';
}

async function loadDashboard() {
  try {
    const stats = await mockApi.getStats();
    renderStats(stats);
    renderRecentUsers(stats.recentUsers);
    renderRecentContacts(stats.recentContacts);
    renderHealth(stats);
  } catch (error) {
    document.getElementById("admin-stats").innerHTML =
      `<div class="col-12"><div class="app-card app-card-body text-danger">${escapeHtml(error.message)}</div></div>`;
  }
}
