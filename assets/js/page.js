import { requireRole } from './auth-guard.js';
import { mountShell } from './components.js';
import { initShellInteractions } from './shell.js';
import { initTheme } from './theme.js';

export function bootPage({ role, title, subtitle = '' }) {
  const user = requireRole(role);
  if (!user) return null;
  initTheme();
  mountShell({ user, title, subtitle });
  initShellInteractions(user);
  return user;
}
