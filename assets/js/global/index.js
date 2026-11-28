import { mockApi } from './api.js';

const user = mockApi.currentUser();
if (user) {
  window.location.replace(user.role === 'ADMIN' ? 'admin/dashboard.html' : 'user/dashboard.html');
} else {
  window.location.replace('auth/login.html');
}
