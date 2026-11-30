# Contact Management System — Frontend

## What this project is

A browser-based **contact management workspace** with two role areas:

- **USER** — personal contacts, favorites, categories, notes, birthdays, profile, settings
- **ADMIN** — platform overview, all contacts (read-only), user management, profile, settings

This README is written as **context for UI improvement work**. If you paste it into ChatGPT, the assistant will understand the app's structure, conventions, and constraints before changing any code.

---

## How to run

There is **no build step, no package manager, and no framework**.

- Open `index.html` directly in a browser, or serve the folder with any static server, e.g.:
  - VS Code "Live Server"
  - `python -m http.server 8080` from this folder
- Because the app uses **ES modules** (`<script type="module">`) and fetches local HTML fragments, serving over HTTP (not `file://`) is recommended.

---

## Tech stack

| Item | Detail |
| --- | --- |
| Markup | HTML5 |
| Styling | CSS3 (custom `style.css` + `auth.css`) |
| Logic | Vanilla JavaScript ES modules |
| UI library | Bootstrap 5.3.3 (CDN CSS + JS bundle) |
| Icons | Bootstrap Icons 1.11.3 (CDN) |
| Font | Plus Jakarta Sans (Google Fonts), weights 400/500/600/700/800 |
| State | Browser `localStorage` (mock backend) |
| Backend | None active (commented-out scaffold only) |

No React, Vue, Angular, Tailwind, TypeScript, npm, Vite, or bundler is present. **Do not introduce them**.

---

## Demo accounts (must keep working)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `keatkeng88@gmail.com` | `keat2007` |
| User | `lyheak123@gmail.com` | `lyheak2008` |

Constants live in `assets/js/data/seed-data.js` (`DEMO_PASSWORD_ADMIN`, `DEMO_PASSWORD_USER`, `STATE_VERSION = 2`).

---

## Critical constraints (do not break these)

- Keep the plain HTML/CSS/vanilla-JS ES-module architecture.
- Keep `localStorage` keys unchanged:
  - `STORAGE_KEY = 'keat_token001_completethiswillfetchapimore'`
  - `THEME_STORAGE_KEY = 'connectly.theme'`
- Keep `STATE_VERSION = 2` and the seed state shape (`users`, `contacts`, `categories`, `notes`, `activities`, `notifications`, `settings`, `session`).
- Keep the active data layer `mockApi` in `assets/js/data/database.js`.
- Do **not** activate the commented-out backend code in `assets/js/global/api.js` unless explicitly asked.
- Keep role separation: admins have read-only access to contacts; users only manage their own contacts.
- Keep route guards, `data-page`, `data-role`, `data-title`, `data-subtitle` attributes, and `mockApi` behavior intact.
- Keep light/dark theme toggling and theme persistence working.
- Prefer CSS/HTML improvements first; only touch JavaScript when required for UI behavior.

---

## File map

```
index.html                     Launch screen / auth redirect
auth/
  login.html                   Sign-in form (#login-form)
  register.html                Registration form (#register-form)
  forgot-password.html         Forgot-password demo flow (#forgot-form)
user/
  dashboard.html               data-page="user-dashboard"
  contacts.html                data-page="user-contacts"
  favorites.html               data-page="user-favorites"
  categories.html              data-page="user-categories"
  notes.html                   data-page="user-notes"
  birthdays.html               data-page="user-birthdays"
  profile.html                 data-page="profile" data-role="USER"
  settings.html                data-page="settings" data-role="USER"
admin/
  dashboard.html               data-page="admin-dashboard"
  contacts.html                data-page="admin-contacts"
  users.html                   data-page="admin-users"
  profile.html                 data-page="profile" data-role="ADMIN"
  settings.html                data-page="settings" data-role="ADMIN"
components/                    (empty placeholder folder)
assets/
  css/style.css                Main design system (1250 lines)
  css/auth.css                 Auth-specific styling (234 lines)
  images/logo.jpg              Logo used on auth pages
  svg/{Success,fail,loading}.svg
  js/data/
    database.js                mockApi: auth, CRUD, stats, notifications
    seed-data.js               Seed users/contacts/categories/notes + defaults
    storage.js                 localStorage read/write helpers
  js/global/
    index.js                   Entry bootstrap
    auth.js                    Login/register/forgot handlers
    account.js                 Profile page logic
    settings.js                Settings page logic
    shell.js                   Topbar/sidebar interactions, logout, search
    theme.js                   Dark mode toggle + persistence
    utils.js                   escapeHtml, initials, nextBirthday, uid, dates
    api.js                     Re-exports mockApi; backend code commented out
    components/
      components.js             mountShell(), sidebar/topbar/footer render
      ui.js                     Toast + confirmation dialog helpers
    layout/
      main.js                  Boots pages by data-page; applies requireRole()
      navigation.js            Router setup / click interception
  js/routes/
    routes.js                  ROLES, PUBLIC_ROUTES, ADMIN_ROUTES, USER_ROUTES
    route-guard.js             requireRole(), redirectToRoleDashboard()
    router.js                  Fetches page fragments and swaps #page-content
  js/user/                     user-*.js + contact-detail.js feature modules
  js/admin/                    admin-*.js feature modules
```

---

## How the app works

### Navigation / routing

- `assets/js/routes/routes.js` defines route maps:
  - `PUBLIC_ROUTES`: `index.html`, `auth/login.html`, `auth/register.html`, `auth/forgot-password.html`
  - `ADMIN_ROUTES`: `admin/dashboard.html`, `admin/users.html`, `admin/contacts.html`, `admin/profile.html`, `admin/settings.html`
  - `USER_ROUTES`: `user/dashboard.html`, `user/contacts.html`, `user/favorites.html`, `user/categories.html`, `user/notes.html`, `user/birthdays.html`, `user/profile.html`, `user/settings.html`
- `assets/js/routes/router.js` fetches target HTML with `fetch(target.href, { headers: { 'X-Requested-With': 'fetch' } })` and swaps `#page-content`, updating history. This is the only real network fetch.
- `assets/js/routes/route-guard.js` enforces role access.
- `assets/js/global/layout/main.js` calls `requireRole(main.dataset.role)`, mounts the shell, initializes theme, then dispatches to the initializer registered for `main.dataset.page`:

```js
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
  settings: initSettingsPage,
};
```

Any UI work must preserve these hooks unless routing and initialization are changed together.

### Data layer

- `assets/js/data/storage.js` → `getData`, `saveData`, `readState`, `writeState`, `clearAppState`, `cloneData`, `delay`.
- `assets/js/data/database.js` → `mockApi` with mocked async CRUD for contacts, categories, notes, favorites, users, plus stats, activities, notifications, session handling.
- `assets/js/data/seed-data.js` → seed users (admin, several users), contact records, categories, notes, activities, notifications, and `createDefaultSettings()` (theme, density, language, notification toggles, `reminderLeadDays`, weekly digest).
- `assets/js/global/api.js` only re-exports `mockApi`, `demoCredentials`, `avatarFor`, `nextBirthday`. The real-fetch code is commented out (`BASE_URL = "http://localhost:8080/api"`, `request()`, `uploadRequest()`).

### Shell / shared UI

Rendered at runtime by `assets/js/global/components/components.js` and controlled by `assets/js/global/shell.js`:

- `#sidebar-root` → `.app-sidebar` with `.side-nav`, `.side-nav-link`, `.active`, `.nav-count`, `.sidebar-user`
- `#topbar-root` → `.app-topbar` with `.topbar-search`, `.topbar-icon`, `.notification-menu`, `.topbar-profile`
- `#footer-root` → `.app-footer`

Shared UI helpers: toasts (`#toast-root`, `.app-toast-stack`), confirmation dialogs, auth-status modal, logout modal.

---

## Current design system (`assets/css/style.css`)

Light theme tokens in `:root`:

```css
--primary: #059669;          --primary-dark: #064e3b;
--forest: #12372a;           --secondary-green: #166534;
--light-emerald: #d1fae5;    --bg: #f0f7f2;
--card: #ffffff;             --text: #172b24;
--muted: #64748b;            --border: #e2e8f0;
--radius: 16px;              --radius-sm: 10px;
--sidebar-width: 264px;
--shadow: 0 1px 2px rgba(16,24,40,.04), 0 10px 30px rgba(16,24,40,.04);
```

Dark theme under `html[data-bs-theme="dark"]` overrides primary, light-emerald, bg (`#0a1511`), card (`#11221c`), text, muted, border, shadow.

Reusable classes worth reusing/restyling:

- Branding: `.brand-mark`, `.brand-word`
- Layout: `.app-shell`, `.app-sidebar`, `.app-main-wrap`, `.app-topbar`, `.app-content`, `.app-footer`, `.page-heading`
- Cards/stats: `.app-card`, `.app-card-header`, `.app-card-body`, `.stat-card`, `.stat-top`, `.stat-icon`, `.stat-value`, `.stat-label`, `.stat-meta`
- Buttons: `.btn-app`, `.btn-app-outline`, `.btn-app-soft`, `.btn-icon`
- Forms: `.form-control`, `.form-select`, `.form-label`, `.form-text`, `.field-error`, `.is-invalid-app`, `.input-group-app`
- Tables: `.table-responsive-app`, `.app-table`, `.cell-actions`, `.table-title`, `.table-subtitle`, `.filter-bar`, `.filter-search`, `.filter-controls`
- Feedback: `.app-skeleton`, `.app-skeleton-line`, `.app-toast-stack`, `.empty-state`, `.app-nav-state`
- Auth (`auth.css`): `.auth-page`, `.auth-form-panel`, `.auth-form-wrap`, `.auth-logo`, `.auth-label`, `.auth-input`, `.auth-input-icon`, `.auth-btn`, `.auth-divider`, `.auth-social`, `.auth-link`

Responsive breakpoints currently used: `max-width: 991.98px` and `max-width: 575.98px`; sidebar width variable is `--sidebar-width`.

---

## Branding note

The name is inconsistent across files:

- `index.html` heading: **cms-kh**
- page titles, sidebar, login, seed company: **Connectly**
- repo/project folder and old code comments: **ContactCMS / Contact Management System**

Choose **one** name and apply it consistently to `<title>` tags, launch screen, sidebar brand, auth pages, profile text, toasts, and docs.

---

## UI improvement scope

Focus areas for UI work (safe, high-value):

1. Consistent visual hierarchy across all pages.
2. Polished dashboard stat cards and chart-like blocks.
3. Better table spacing, alignment, row actions, and sticky headers.
4. Clearer active navigation state and role separation.
5. Stronger empty states for contacts, favorites, notes, categories, birthdays, notifications.
6. Readable form validation/helper text and focus states.
7. Consistent modal and confirmation styling.
8. Improved tablet/phone responsive behavior (sidebar drawer, topbar collapse).
9. Accessibility: labels, contrast, keyboard focus, ARIA where useful.
10. Consistent dark-mode styling on every page.
11. Unified typography, spacing scale, and branding.
12. Refined skeleton loading states.

Avoid: frameworks, build tooling, backend wiring, renamed storage keys, changed `data-page`/`data-role`/routes, changed guards, or broken demo accounts.

---

## Ready-to-paste ChatGPT prompt

> Here is my project README. Improve the UI of this frontend while preserving its current HTML/CSS/vanilla JS ES-module architecture. Do not add a framework, build step, or backend. Keep all localStorage keys, `mockApi`, authentication flow, demo credentials, role guards, `data-page`, `data-role`, routes, and dark mode behavior intact. Focus on visual design, layout consistency, responsive behavior, accessibility, spacing, typography, dashboard stat cards, tables, forms, modals, empty states, skeletons, and branding consistency (pick one name from `cms-kh`, `ContactCMS`, `Connectly`). Prefer CSS/HTML improvements first; only change JavaScript when needed for UI behavior. Return a concise list of changed files and explicitly call out any behavior-affecting change.

## Ask ChatGPT to deliver

- Updated design tokens in `:root` and dark mode overrides.
- Updated spacing/layout/responsive rules in `assets/css/style.css` and `assets/css/auth.css`.
- Improved page-specific HTML structure while preserving `data-page`, `data-role`, and element IDs used by JS.
- Consistent buttons, badges, forms, tables, cards, modals, and empty states.
- Accessible focus states, labels, and contrast.
- A short summary of changed files plus any JavaScript behavior changes.
