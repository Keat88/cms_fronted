import { escapeHtml } from "../utils.js";

const adminNav = [
  {
    section: "Overview",
    items: [
      { href: "dashboard.html", icon: "bi-grid-1x2", label: "Dashboard" },
      { href: "users.html", icon: "bi-people", label: "User Management" },
      {
        href: "contacts.html",
        icon: "bi-person-lines-fill",
        label: "All Contacts",
      },
    ],
  },
  {
    section: "Account",
    items: [
      { href: "profile.html", icon: "bi-person-circle", label: "My Profile" },
      { href: "settings.html", icon: "bi-sliders2", label: "System Settings" },
    ],
  },
];

const userNav = [
  {
    section: "Workspace",
    items: [
      { href: "dashboard.html", icon: "bi-grid-1x2", label: "Dashboard" },
      {
        href: "contacts.html",
        icon: "bi-person-lines-fill",
        label: "My Contacts",
      },
      { href: "favorites.html", icon: "bi-star", label: "Favorites" },
      { href: "categories.html", icon: "bi-tags", label: "Categories" },
      { href: "notes.html", icon: "bi-journal-text", label: "Notes" },
      { href: "birthdays.html", icon: "bi-cake2", label: "Birthday Reminder" },
    ],
  },
  {
    section: "Account",
    items: [
      { href: "profile.html", icon: "bi-person-circle", label: "My Profile" },
      { href: "settings.html", icon: "bi-sliders2", label: "Settings" },
    ],
  },
];

function navMarkup(user) {
  const groups = user.role === "ADMIN" ? adminNav : userNav;
  const current = window.location.pathname.split("/").pop() || "dashboard.html";
  return groups
    .map(
      (group) => `
    <div class="sidebar-section">
      <div class="sidebar-section-title">${group.section}</div>
      <nav class="side-nav" aria-label="${escapeHtml(group.section)}">
        ${group.items
          .map(
            (item) => `
          <a class="side-nav-link ${item.href === current ? "active" : ""}" href="${item.href}" data-spa-link ${item.href === current ? 'aria-current="page"' : ""}>
            <i class="bi ${item.icon}" aria-hidden="true"></i>
            <span>${item.label}</span>
          </a>
        `,
          )
          .join("")}
      </nav>
    </div>
  `,
    )
    .join("");
}

function sidebarMarkup(user, offcanvas = false) {
  const id = offcanvas ? "mobileSidebarLabel" : "desktopSidebarLabel";
  return `
    <div class="brand">
      <div class="brand-mark"><i class="bi bi-diagram-3-fill"></i></div>
      <div class="brand-word" id="${id}">Contact<span>CMS</span></div>
    </div>
    ${navMarkup(user)}
    <div class="sidebar-footer">
      <div class="sidebar-user">
        ${user.avatar ? `<img class="avatar avatar-sm" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">` : `<span class="avatar avatar-sm">${escapeHtml((user.name || "U").slice(0, 2).toUpperCase())}</span>`}
        <div class="min-w-0">
          <strong class="text-truncate d-block">${escapeHtml(user.name)}</strong>
          <small>${escapeHtml(user.role)}</small>
        </div>
      </div>
      <button type="button" class="side-nav-link w-100 border-0 bg-transparent" data-action="logout">
        <i class="bi bi-box-arrow-left" aria-hidden="true"></i>
        <span>Log out</span>
      </button>
    </div>
  `;
}

function profileButtonContent(user) {
  return `
    ${user.avatar ? `<img class="avatar" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">` : `<span class="avatar">${escapeHtml((user.name || "U").slice(0, 2).toUpperCase())}</span>`}
    <i class="bi bi-chevron-down small text-app-muted d-none d-sm-inline"></i>
  `;
}

function topbarMarkup(user, title, subtitle) {
  const crumb =
    user.role === "ADMIN" ? "Admin workspace" : "Personal workspace";
  return `
    <div class="topbar-left">
      <button type="button" class="topbar-icon d-lg-none" data-action="toggle-sidebar" aria-label="Open navigation">
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>
      <div class="min-w-0">
        <div class="topbar-title text-truncate" id="topbar-title">${escapeHtml(title)}</div>
        <div class="topbar-subtitle d-none d-sm-block" id="topbar-subtitle">${escapeHtml(crumb)} · ${escapeHtml(subtitle || "Connectly")}</div>
      </div>
    </div>
    <div class="topbar-right">
      <div class="topbar-search d-none d-md-block">
        <div class="input-group topbar-search-group">
          <span class="input-group-text bg-transparent border-end-0 text-app-muted"><i class="bi bi-search" aria-hidden="true"></i></span>
          <input type="search" class="form-control border-start-0" id="topbar-search" placeholder="Search contacts…" aria-label="Search contacts">
        </div>
      </div>
      <div class="topbar-actions">
        <button type="button" class="topbar-icon" data-action="cycle-theme" aria-label="Toggle color theme">
          <i class="bi bi-moon-stars" aria-hidden="true"></i>
        </button>
        <div class="dropdown">
          <button class="topbar-icon position-relative" type="button" id="notificationDropdown" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifications">
            <i class="bi bi-bell" aria-hidden="true"></i>
            <span class="badge rounded-pill bg-danger notification-badge d-none" id="notification-count">0</span>
          </button>
          <div class="dropdown-menu dropdown-menu-end dropdown-app-menu notification-menu" aria-labelledby="notificationDropdown">
            <div class="d-flex align-items-center justify-content-between px-2 py-1">
              <strong class="notification-menu-title">Notifications</strong>
              <button type="button" class="btn btn-link btn-sm p-0 notification-mark-all" data-action="mark-all-read">Mark all read</button>
            </div>
            <div id="notification-list" class="notification-list px-1 py-1">
              <div class="text-app-muted small p-3 text-center">Loading…</div>
            </div>
          </div>
        </div>
        <div class="dropdown topbar-profile-wrap">
          <button class="topbar-profile" type="button" id="profileDropdown" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Account menu">
            ${profileButtonContent(user)}
          </button>
          <div class="dropdown-menu dropdown-menu-end dropdown-app-menu" aria-labelledby="profileDropdown">
            <div class="px-3 py-2 border-bottom mb-1">
              <strong class="d-block profile-menu-name">${escapeHtml(user.name)}</strong>
              <small class="text-app-muted profile-menu-email">${escapeHtml(user.email)}</small>
            </div>
            <a class="dropdown-item" href="${user.role === "ADMIN" ? "../admin/profile.html" : "../user/profile.html"}" data-spa-link><i class="bi bi-person me-2"></i>My Profile</a>
            <a class="dropdown-item" href="${user.role === "ADMIN" ? "../admin/settings.html" : "../user/settings.html"}" data-spa-link><i class="bi bi-sliders2 me-2"></i>Settings</a>
            <div class="dropdown-divider"></div>
            <button type="button" class="dropdown-item" data-action="logout"><i class="bi bi-box-arrow-left me-2"></i>Log out</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function footerMarkup() {
  return `
    <div class="d-flex flex-wrap justify-content-between gap-2">
      <span>© ${new Date().getFullYear()} CMS Built for better relationships.</span>
     
    </div>
  `;
}

export function mountShell({ user, title, subtitle }) {
  const sidebarRoot = document.getElementById("sidebar-root");
  const topbarRoot = document.getElementById("topbar-root");
  const footerRoot = document.getElementById("footer-root");

  if (sidebarRoot) {
    sidebarRoot.innerHTML = `
      <aside class="app-sidebar d-none d-lg-flex" aria-label="Primary navigation">${sidebarMarkup(user)}</aside>
      <div class="offcanvas offcanvas-start app-sidebar-offcanvas" tabindex="-1" id="mobileSidebar" aria-labelledby="mobileSidebarLabel">
        ${sidebarMarkup(user, true)}
      </div>
    `;
  }

  if (topbarRoot) {
    topbarRoot.innerHTML = topbarMarkup(user, title, subtitle);
    topbarRoot.dataset.role = user.role;
  }
  if (footerRoot) footerRoot.innerHTML = footerMarkup();

  if (!document.getElementById("toast-root")) {
    const toastRoot = document.createElement("div");
    toastRoot.id = "toast-root";
    toastRoot.className = "app-toast-stack";
    toastRoot.setAttribute("aria-live", "polite");
    document.body.appendChild(toastRoot);
  }

  if (!document.getElementById("modal-root")) {
    const modalRoot = document.createElement("div");
    modalRoot.id = "modal-root";
    document.body.appendChild(modalRoot);
  }

  document.title = `${title} · Connectly`;
  updateActiveNav();
}

export function updateActiveNav(pathname = window.location.pathname) {
  const current = pathname.split("?")[0].split("/").pop() || "dashboard.html";
  document.querySelectorAll("#sidebar-root [data-spa-link]").forEach((link) => {
    const href = link.getAttribute("href") || "";
    const target = href.split("?")[0].split("/").pop();
    const active = target === current;
    link.classList.toggle("active", active);
    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

export function updateShellTitles(title, subtitle = "") {
  const root = document.getElementById("topbar-root");
  const crumb =
    root?.dataset.role === "ADMIN" ? "Admin workspace" : "Personal workspace";
  const titleEl = document.getElementById("topbar-title");
  const subtitleEl = document.getElementById("topbar-subtitle");
  if (titleEl) titleEl.textContent = title;
  if (subtitleEl)
    subtitleEl.textContent = subtitle ? `${crumb} · ${subtitle}` : crumb;
  document.title = `${title} · Connectly`;
}

export function updateShellUser(user) {
  document
    .querySelectorAll("#sidebar-root .sidebar-user")
    .forEach((container) => {
      const avatar = container.querySelector(".avatar");
      const name = container.querySelector("strong");
      const role = container.querySelector("small");
      if (avatar) {
        avatar.outerHTML = user.avatar
          ? `<img class="avatar avatar-sm" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">`
          : `<span class="avatar avatar-sm">${escapeHtml((user.name || "U").slice(0, 2).toUpperCase())}</span>`;
      }
      if (name) name.textContent = user.name;
      if (role) role.textContent = user.role;
    });
  const button = document.getElementById("profileDropdown");
  if (button) button.innerHTML = profileButtonContent(user);
  const menuName = document.querySelector(".profile-menu-name");
  const menuEmail = document.querySelector(".profile-menu-email");
  if (menuName) menuName.textContent = user.name;
  if (menuEmail) menuEmail.textContent = user.email;
}
