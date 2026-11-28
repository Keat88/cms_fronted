import { mockApi } from './api.js';

export function requireRole(role = null) {
  const user = mockApi.currentUser();
  if (!user) {
    window.location.replace(new URL('../auth/login.html', window.location.href).href);
    return null;
  }
  if (role && user.role !== role) {
    const target = user.role === 'ADMIN' ? '../admin/dashboard.html' : '../user/dashboard.html';
    window.location.replace(new URL(target, window.location.href).href);
    return null;
  }
  return user;
}
