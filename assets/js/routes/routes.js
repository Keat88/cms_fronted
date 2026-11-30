// One place that describes where pages live and who may open them.
// Keeping this list here means the guard and the router use the same rules.

export const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
};

export const PUBLIC_ROUTES = {
  launch: 'index.html',
  login: 'auth/login.html',
  register: 'auth/register.html',
  forgotPassword: 'auth/forgot-password.html',
};

export const ADMIN_ROUTES = {
  dashboard: 'admin/dashboard.html',
  users: 'admin/users.html',
  contacts: 'admin/contacts.html',
  profile: 'admin/profile.html',
  settings: 'admin/settings.html',
};

export const USER_ROUTES = {
  dashboard: 'user/dashboard.html',
  contacts: 'user/contacts.html',
  favorites: 'user/favorites.html',
  categories: 'user/categories.html',
  notes: 'user/notes.html',
  birthdays: 'user/birthdays.html',
  profile: 'user/profile.html',
  settings: 'user/settings.html',
};



export function getRoleForPath(pathname) {
  const path = String(pathname || '').replace(/\\/g, '/');
  if (path.includes('/admin/')) return ROLES.ADMIN;
  if (path.includes('/user/')) return ROLES.USER;
  return null;
}

export function isWorkspaceUrl(url) {
  return getRoleForPath(url.pathname) !== null;
}

export function getDashboardUrl(role) {
  const relative =
    role === ROLES.ADMIN ? '../admin/dashboard.html' : '../user/dashboard.html';
  return new URL(relative, window.location.href).href;
}

export function getLoginUrl() {
  return new URL('../auth/login.html', window.location.href).href;
}

export function getContactsUrl(role, query = '') {
  const relative =
    role === ROLES.ADMIN ? '../admin/contacts.html' : '../user/contacts.html';
  const target = new URL(relative, window.location.href);
  target.searchParams.set('q', query);
  return target.href;
}
