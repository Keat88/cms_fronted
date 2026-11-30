
import { mockApi } from '../global/api.js';
import { getDashboardUrl, getLoginUrl } from './routes.js';

export function requireRole(role = null) {
  const user = mockApi.currentUser();

  if (!user) {
    window.location.replace(getLoginUrl());
    return null;
  }

  if (role && user.role !== role) {
    window.location.replace(getDashboardUrl(user.role));
    return null;
  }

  return user;
}

export function redirectToRoleDashboard(role) {
  window.location.replace(getDashboardUrl(role));
}
