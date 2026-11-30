// for each  data-page
// matching initializer and check route guard checks the role
// rendered. router is importe through navigation.js
import { initAccountPage } from "../account.js";
import { initAdminContacts } from "../../admin/admin-contacts.js";
import { initAdminDashboard } from "../../admin/admin-dashboard.js";
import { initAdminUsers } from "../../admin/admin-users.js";
import { requireRole } from "../../routes/route-guard.js";
import { mountShell, updateActiveNav } from "../components/components.js";
import { initNavigation } from "./navigation.js";
import { initSettingsPage } from "../settings.js";
import { initShellInteractions } from "../shell.js";
import { initTheme } from "../theme.js";
import { initUserBirthdays } from "../../user/user-birthdays.js";
import { initUserCategories } from "../../user/user-categories.js";
import { initUserContacts } from "../../user/user-contacts.js";
import { initUserDashboard } from "../../user/user-dashboard.js";
import { initUserFavorites } from "../../user/user-favorites.js";
import { initUserNotes } from "../../user/user-notes.js";
import { escapeHtml } from "../utils.js";

const initializers = {
  "admin-dashboard": initAdminDashboard,
  "admin-users": initAdminUsers,
  "admin-contacts": initAdminContacts,
  "user-dashboard": initUserDashboard,
  "user-contacts": initUserContacts,
  "user-favorites": initUserFavorites,
  "user-categories": initUserCategories,
  "user-notes": initUserNotes,
  "user-birthdays": initUserBirthdays,
  profile: initAccountPage,
  settings: initSettingsPage,
};

// Render
async function renderPage(main, user) {
  const initializer = initializers[main.dataset.page];
  if (!initializer) return () => {};
  const cleanup = await initializer(user, main);
  return typeof cleanup === "function" ? cleanup : () => {};
}

// Runs once per full page load.
async function boot() {
  const main = document.getElementById("page-content");
  if (!main) return;
  const user = requireRole(main.dataset.role || null);
  if (!user) return;

  initTheme();
  mountShell({
    user,
    title: main.dataset.title || "Dashboard",
    subtitle: main.dataset.subtitle || "",
  });
  initShellInteractions(user);
  updateActiveNav();

  const navigation = initNavigation({ user, render: renderPage });
  try {
    navigation.setCleanup(await renderPage(main, user));
  } catch (error) {
    main.innerHTML = `<div class="app-nav-state"><div class="app-nav-state-inner"><h2>Unable to load this page</h2><p>${escapeHtml(error.message)}</p></div></div>`;
  }
}
boot();
