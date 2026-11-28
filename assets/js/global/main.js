import { initAccountPage } from './account.js';
import { initAdminContacts } from '../admin/admin-contacts.js';
import { initAdminDashboard } from '../admin/admin-dashboard.js';
import { initAdminUsers } from '../admin/admin-users.js';
import { requireRole } from './auth-guard.js';
import { mountShell, updateActiveNav } from './components.js';
import { initNavigation } from './navigation.js';
import { initSettingsPage } from './settings.js';
import { initShellInteractions } from './shell.js';
import { initTheme } from './theme.js';
import { initUserBirthdays } from '../user/user-birthdays.js';
import { initUserCategories } from '../user/user-categories.js';
import { initUserContacts } from '../user/user-contacts.js';
import { initUserDashboard } from '../user/user-dashboard.js';
import { initUserFavorites } from '../user/user-favorites.js';
import { initUserNotes } from '../user/user-notes.js';
import { escapeHtml } from './utils.js';

const initializers = {
  'admin-dashboard': initAdminDashboard,
  'admin-users': initAdminUsers,
  'admin-contacts': initAdminContacts,
  'user-dashboard': initUserDashboard,
  'user-contacts': initUserContacts,
  'user-favorites': initUserFavorites,
  'user-categories': initUserCategories,
  'user-notes': initUserNotes,
  'user-birthdays': initUserBirthdays,
  profile: initAccountPage,
  settings: initSettingsPage
};

async function renderPage(main, user) {
  const initializer = initializers[main.dataset.page];
  if (!initializer) return () => {};
  const cleanup = await initializer(user, main);
  return typeof cleanup === 'function' ? cleanup : () => {};
}

async function boot() {
  const main = document.getElementById('page-content');
  if (!main) return;

  const user = requireRole(main.dataset.role || null);
  if (!user) return;

  initTheme();
  mountShell({ user, title: main.dataset.title || 'Dashboard', subtitle: main.dataset.subtitle || '' });
  initShellInteractions(user);
  updateActiveNav();

  const navigation = initNavigation({ user, render: renderPage });
  try {
    navigation.setCleanup(await renderPage(main, user));
  } catch (error) {
    main.innerHTML = `<div class="cx-nav-state"><div class="cx-nav-state-inner"><h2>Unable to load this page</h2><p>${escapeHtml(error.message)}</p></div></div>`;
  }
}

boot();
