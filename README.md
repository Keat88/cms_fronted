# Connectly — Frontend API Specification

> Source of truth: this `frontend/` folder. The app is a static HTML/CSS/JS contact manager. It has **no HTTP backend yet**: every data operation is implemented by `assets/js/api.js` (`mockApi`) against `localStorage` (`connectly.mock.v1`). This README extracts that mock contract so a real backend can be built to replace it.

---

## 1. Current architecture

| Layer | Location | Notes |
| --- | --- | --- |
| Pages | `index.html`, `auth/*.html`, `admin/*.html`, `user/*.html` | Static pages, role-gated by `data-role` (`ADMIN` / `USER`). |
| API client | `assets/js/api.js` → `mockApi` | All reads/writes go through this object. Replace its methods with `fetch()` calls to your API. |
| Local store | `localStorage['connectly.mock.v1']` | Single JSON document, `version: 1`. |
| Session | `state.session.current` | Stores the current user id. Replace with an HTTP-only cookie / bearer token. |
| Auth guard | `assets/js/auth-guard.js` | Client-side redirect only. **Backend must enforce authorization independently.** |
| Navigation | `assets/js/navigation.js` | SPA-style fetch of page HTML with `X-Requested-With: fetch`; not an API call. |

State document shape:

```json
{
  "version": 1,
  "users": [],
  "categories": [],
  "contacts": [],
  "notes": [],
  "activities": [],
  "notifications": [],
  "settings": { "<userId>": {} },
  "session": { "current": null },
  "seededAt": "ISO date"
}
```

Recommended base URL: `/api`. All responses should be JSON. On error, return a non-2xx status with a `message` field (or map your error envelope to `error.message` in the client) because the UI displays `error.message` directly in toasts and field errors.

---

## 2. Data models

All timestamps are ISO 8601 strings (`new Date().toISOString()`). IDs are strings with prefixes: `u-` users, `c-` categories, `p-` contacts/persons, `n-` notes, `a-` activities, `not-` notifications (`crypto.randomUUID()` suffix in the demo).

### User
```json
{
  "id": "u-1",
  "name": "John Carter",
  "email": "john@email.com",
  "password": "demo1234",
  "role": "USER",
  "status": "ACTIVE",
  "phone": "+1 202 555 0111",
  "company": "Northwind Studio",
  "location": "New York, NY",
  "bio": "Design lead and coffee enthusiast.",
  "avatar": "",
  "joinedAt": "ISO date"
}
```
- `role`: `ADMIN` | `USER`
- `status`: `ACTIVE` | `SUSPENDED` (UI also renders a `PENDING` badge; not produced by the mock)
- `avatar`: empty string, URL, or `data:image/*;base64,...` (frontend limits uploads to 1 MB)
- Backend must hash `password` (bcrypt/argon2) and never return it in responses.

### Category
```json
{ "id": "c-1", "ownerId": "u-1", "name": "Work", "color": "#059669", "createdAt": "ISO date" }
```
- `name` is unique per owner, case-insensitive. `color` is a hex color, default `#059669`.

### Contact
```json
{
  "id": "p-1",
  "ownerId": "u-1",
  "name": "Olivia Bennett",
  "email": "olivia@northwind.co",
  "phone": "+1 202 555 1001",
  "address": "18 Grove Street, New York, NY",
  "birthday": "1990-11-28",
  "company": "Northwind Studio",
  "notes": "Design partner for the Q4 launch.",
  "photo": "",
  "favorite": true,
  "categoryIds": ["c-1"],
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```
- `birthday`: `YYYY-MM-DD` or `""`. `favorite` is server-owned; it changes only via the favorite endpoint.
- `categoryIds`: array of category ids belonging to the owner.

### Note
```json
{
  "id": "n-1",
  "ownerId": "u-1",
  "contactId": "p-1",
  "title": "Launch follow-up",
  "body": "Send the updated brand guidelines…",
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```
- `contactId` may be `""` (no linked contact). `title` defaults to `Untitled note`.

### Activity
```json
{
  "id": "a-1",
  "userId": "u-1",
  "contactId": "p-6",
  "type": "create",
  "message": "added Noah Williams to contacts",
  "createdAt": "ISO date"
}
```
- `type`: `create` | `update` | `favorite` | `delete` (delete uses `contactId: null`). Generate server-side; do not accept from clients.

### Notification
```json
{
  "id": "not-2",
  "userId": "u-1",
  "role": null,
  "title": "Birthday today",
  "message": "Olivia Bennett has a birthday today.",
  "icon": "bi-cake2",
  "createdAt": "ISO date",
  "read": false
}
```
- Visibility rule: `userId === currentUser.id || role === currentUser.role || (!userId && !role)`.
- `icon` is a Bootstrap Icons class name. Generate server-side from domain events.

### Settings (per user)
```json
{
  "theme": "light",
  "density": "comfortable",
  "language": "en",
  "emailNotifications": true,
  "desktopNotifications": true,
  "birthdayReminders": true,
  "reminderLeadDays": 7,
  "weeklyDigest": false
}
```
- `theme`: `light` | `dark` | `auto`; `density`: `comfortable` | `compact`; `language`: `en`; `reminderLeadDays`: 1 | 3 | 7 | 14 | 30. Updates are partial merges.

---

## 3. Authorization rules

| Area | Rule in the mock |
| --- | --- |
| Login / register / forgot password | Public |
| `GET /me`, profile, password, settings, notifications | Any authenticated user; backend should restrict `userId` to the current identity |
| `GET /users`, `/stats`, `/contacts` (all owners), `/categories` (all owners) | Used by admin pages; backend must require `ADMIN` |
| `PATCH /users/:id/status` | `ADMIN`; cannot change an `ADMIN` account; allowed statuses `ACTIVE`, `SUSPENDED` |
| Contacts: create / update / delete / favorite | Only `USER` role (`requireOwner`); `ownerId` must equal current user; contact ownership enforced on update/delete/favorite |
| Categories, notes | Must be owned by the current user (`ownerId === currentUser.id` for create; ownership check for update/delete) |
| Admin contacts | Read-only — admin pages never call mutating contact endpoints |

---

## 4. API endpoints

### Auth

| Method | Path | Body | Success | Notes / errors |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password }` | User object + session | Email trimmed/lowercased. Errors: `No account was found for that email address.` · `This account is currently inactive.` · `Incorrect password. Use demo1234 for demo accounts.` |
| POST | `/api/auth/demo` | `{ role: "ADMIN" \| "USER" }` | User object | Picks first `ACTIVE` user with that role; error `Demo account is unavailable.` |
| POST | `/api/auth/register` | `{ name, email, password }` | User object, auto-signed-in | Errors: `Please enter your full name.` (<2 chars) · `An account with that email already exists.` · `Password must be at least 8 characters.` Creates `Personal`, `Work`, `Family` categories, default settings, and a welcome notification. |
| POST | `/api/auth/forgot-password` | `{ email }` | `{ ok: true }` | Error if email unknown: `No account was found for that email address.` No email actually sent in demo. |
| GET | `/api/auth/me` | — | User object or `null` | Replaces `currentUser()`; guard redirects to `auth/login.html` when `null`. |
| POST | `/api/auth/logout` | — | `{ ok: true }` | Clears session. |

### Users

| Method | Path | Body | Success | Notes / errors |
| --- | --- | --- | --- | --- |
| GET | `/api/users` | — | User[] | Sorted by `joinedAt` desc. |
| PATCH | `/api/users/:id/status` | `{ status }` | User | Admin only; rejects `ADMIN` target and invalid status (`Invalid status.`); creates admin-wide notification `User status updated`. |
| PATCH | `/api/users/:id` | `{ name?, email?, phone?, company?, location?, bio?, avatar? }` | User | Email uniqueness (`That email is already in use.`); fields omitted keep old values. |
| POST | `/api/users/:id/change-password` | `{ currentPassword, newPassword }` | `{ ok: true }` | Errors: `Current password is incorrect.` · `New password must be at least 8 characters.` |

### Contacts

| Method | Path | Body / query | Success | Notes / errors |
| --- | --- | --- | --- | --- |
| GET | `/api/contacts` | `?ownerId=<id>` optional | Contact[] | Sorted `createdAt` desc. Without `ownerId` returns all (admin view). |
| GET | `/api/contacts/:id` | — | Contact or `null` | |
| POST | `/api/contacts` | `{ ownerId, name, email, phone, address, birthday, company, notes, photo, categoryIds }` | Contact | `ownerId` must be current user; `Full name is required.`; `favorite` forced to `false`; logs `create` activity and `Contact created` notification. |
| PATCH | `/api/contacts/:id` | Any of: `name, email, phone, address, birthday, company, notes, photo, categoryIds` | Contact | Owner only; `Full name is required.` if blank; `favorite` cannot be changed here; sets `updatedAt`; logs `update` activity. |
| DELETE | `/api/contacts/:id` | — | `{ ok: true }` | Owner only. Cascades: delete notes with that `contactId`, delete activities with that `contactId`, then log a `delete` activity (`contactId: null`). |
| POST | `/api/contacts/:id/favorite` | — | Contact | Owner only; toggles boolean `favorite`, sets `updatedAt`, logs `favorite` activity. |

### Categories

| Method | Path | Body / query | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/categories` | `?ownerId=<id>` | Category[] | Admin UI calls this once per user to build filters. |
| POST | `/api/categories` | `{ ownerId, name, color }` | Category | `Category name is required.`; `That category already exists.` (per owner, case-insensitive); default color `#059669`. |
| PATCH | `/api/categories/:id` | `{ name, color? }` | Category | Owner only; same validation; `color` optional. |
| DELETE | `/api/categories/:id` | — | `{ ok: true }` | Owner only; removes the id from every contact's `categoryIds`; contacts are kept. |

### Notes

| Method | Path | Body / query | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/notes` | `?ownerId=<id>` | Note[] | Sorted `updatedAt` desc. |
| POST | `/api/notes` | `{ ownerId, contactId, title, body }` | Note | `Note content is required.`; title defaults to `Untitled note`; `contactId` defaults to `""`. |
| PATCH | `/api/notes/:id` | `{ title?, body?, contactId? }` | Note | Owner only; defaults title to `Untitled note`; sets `updatedAt`. |
| DELETE | `/api/notes/:id` | — | `{ ok: true }` | Owner only. |

### Activity, birthdays and stats

| Method | Path | Body / query | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/activities` | `?userId=<id>` | Activity[] | Sorted `createdAt` desc. |
| GET | `/api/birthdays/upcoming` | `?userId=<id>&leadDays=<number>` | Birthday[] | Default `leadDays=30`; pages call `30` (dashboard) and `365` (birthdays page). |
| GET | `/api/stats` | — | Stats object | Admin dashboard. |

Birthday item shape (computed, not stored):

```json
{
  "id": "p-1",
  "name": "Olivia Bennett",
  "contact": { "...full contact..." },
  "date": "ISO date of next occurrence (UTC)",
  "formatted": "November 28, 2026",
  "short": "28 Nov",
  "daysUntil": 0,
  "isToday": true,
  "age": 36
}
```

Stats object:

```json
{
  "totalUsers": 5,
  "activeUsers": 4,
  "suspendedUsers": 1,
  "totalContacts": 12,
  "totalCategories": 8,
  "totalNotes": 4,
  "newUsersThisMonth": 0,
  "contactsThisMonth": 0,
  "favorites": 4,
  "activityLast7Days": 0,
  "recentUsers": ["...up to 5 users..."],
  "recentContacts": ["...up to 5 contacts..."]
}
```
- `totalUsers`, `activeUsers`, `suspendedUsers`, `newUsersThisMonth` count **only** users with `role === USER`.
- Month boundaries and the 7-day activity window use the server's local clock in the mock.
- `recentUsers` sorted by `joinedAt` desc; `recentContacts` by `createdAt` desc.

### Notifications, settings and demo reset

| Method | Path | Body / query | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/notifications` | — | Notification[] | Filter by visibility rule above; sorted `createdAt` desc. |
| PATCH | `/api/notifications/:id/read` | — | `{ ok: true }` | Sets `read = true`. |
| PATCH | `/api/notifications/read-all` | — | `{ ok: true }` | Sets all notifications `read = true` (currently global in the mock). |
| GET | `/api/settings/:userId` | — | Settings object | Defaults to `{}` if absent. |
| PATCH | `/api/settings/:userId` | Partial settings | Settings object | Merges with existing settings. |
| POST | `/api/demo/reset` | — | Full state object | Reseeds sample data and clears the session; the UI then logs out. |

---

## 5. Frontend usage reference

| Page | API calls |
| --- | --- |
| `auth/login.html`, `register.html`, `forgot-password.html` | `login`, `register`, `requestPasswordReset`, `loginAsDemo` |
| `admin/dashboard.html` | `getStats` |
| `admin/users.html` | `getUsers`, `getContacts`, `updateUserStatus` |
| `admin/contacts.html` | `getContacts`, `getUsers`, `getCategories` (per user) — read-only |
| `user/dashboard.html` | `getContacts`, `getCategories`, `getUpcomingBirthdays`, `getActivities` |
| `user/contacts.html` | `getContacts`, `getCategories`, `createContact`, `updateContact`, `deleteContact`, `toggleFavorite` |
| `user/favorites.html` | `getContacts`, `getCategories`, `toggleFavorite` (client-side `favorite` filter) |
| `user/categories.html` | `getCategories`, `getContacts`, `createCategory`, `updateCategory`, `deleteCategory` |
| `user/notes.html` | `getNotes`, `getContacts`, `createNote`, `updateNote`, `deleteNote` |
| `user/birthdays.html` | `getUpcomingBirthdays`, `getCategories` |
| `*/profile.html` | `currentUser`, `updateProfile`, `changePassword` |
| `*/settings.html` | `getSettings`, `updateSettings`, `resetDemoData` |
| Shell (all workspace pages) | `currentUser`, `logout`, `getNotifications`, `markNotificationRead`, `markAllNotificationsRead` |

Client-side filtering that the backend may optionally absorb as query parameters:
- Contacts: `q` (name/email/phone/company/address), `categoryId`, `favorite=yes|no`, `sort=name|oldest|newest` (default newest by `createdAt`), `page`, `pageSize` (7 user / 8 admin contacts).
- Users: `q` (name/email), `status`, `role`, `page`, `pageSize=7`.
- Admin contacts: `q` (name/email/phone/company/owner name), `ownerId`, `categoryId`.
- Favorites: client-side `favorite === true`, search over name/email/company.
- Birthdays: client-side `daysUntil <= window` with window `7|30|365`.

---

## 6. Seed data (demo)

Demo password for every seeded account: **`demo1234`**

| Role | Email | Name | Status |
| --- | --- | --- | --- |
| ADMIN | `admin@connectly.app` | Amina Rahman | ACTIVE |
| USER | `john@email.com` | John Carter | ACTIVE |
| USER | `priya@email.com` | Priya Shah | ACTIVE |
| USER | `marcus@email.com` | Marcus Lee | ACTIVE |
| USER | `sofia@email.com` | Sofia Alvarez | SUSPENDED |
| USER | `daniel@email.com` | Daniel Kim | ACTIVE |

Seed counts: 8 categories, 12 contacts (6 owned by `u-1`, 2 by `u-2`, 2 by `u-3`, 1 by `u-4`, 1 by `u-5`), 4 notes, 6 activities, 4 notifications, and one default settings record per user. Sample contact birthdays are deliberately clustered in late November/December so birthday reminders have data.

The full literal seed dataset is in `assets/js/api.js` → `seedState()` (lines 6–95). Port those records into your database migrations/seeder to keep the UI looking identical.

---

## 7. Backend implementation notes

1. **Replace `mockApi` first.** Keep the same method names/signatures and implement them with `fetch('/api/...')`; no page template needs to change.
2. **Enforce ownership server-side.** The frontend guard is only cosmetic (its own footer says "backend must enforce authorization"). Derive `userId`/`ownerId` from the authenticated identity instead of trusting request bodies.
3. **Generate derived data server-side:** activity logs, notifications, `updatedAt`, `favorite`, stats, and birthday occurrences.
4. **Store uploads properly.** The demo embeds images as base64 data URLs in `photo`/`avatar` (1 MB limit). A real backend should accept multipart uploads, store files, and return URLs in those fields.
5. **Hash passwords** and return a session cookie or JWT from login/register/demo endpoints.
6. **CORS / credentials:** if the API is on another origin, allow credentials and configure `Access-Control-Allow-Origin` explicitly.
7. **Suggested status codes:** `400` validation errors, `401` unauthenticated, `403` wrong role/owner, `404` missing resource, `409` duplicate email/category, `200`/`201` success.
