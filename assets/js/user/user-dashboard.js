import { mockApi } from '../global/api.js';
import { openContactDetailModal } from './contact-detail.js';
import { escapeHtml, formatDate, initials, relativeTime } from '../global/utils.js';

let user = null;

export async function initUserDashboard(currentUser) {
  user = currentUser;
  await loadUserDashboard();
}

function statCard(label, value, icon, meta) {
  return `
    <div class="app-card stat-card h-100">
      <div class="stat-top"><div class="stat-icon"><i class="bi ${icon}"></i></div></div>
      <div class="stat-value">${value}</div>
      <div class="stat-label">${label}</div>
      <div class="stat-meta">${meta}</div>
    </div>
  `;
}

async function loadUserDashboard() {
  try {
    const [contacts, categories, birthdays, activities] = await Promise.all([
      mockApi.getContacts({ ownerId: user.id }),
      mockApi.getCategories(user.id),
      mockApi.getUpcomingBirthdays(user.id, 30),
      mockApi.getActivities(user.id)
    ]);

    document.getElementById('user-stats').innerHTML = `
      <div class="col-12 col-sm-6 col-xl-3">${statCard('My contacts', contacts.length, 'bi-person-lines-fill', `${contacts.filter((item) => item.company).length} with company`)}</div>
      <div class="col-12 col-sm-6 col-xl-3">${statCard('Favorites', contacts.filter((item) => item.favorite).length, 'bi-star', 'Pinned for quick access')}</div>
      <div class="col-12 col-sm-6 col-xl-3">${statCard('Categories', categories.length, 'bi-tags', 'Ways to organize')}</div>
      <div class="col-12 col-sm-6 col-xl-3">${statCard('Upcoming birthdays', birthdays.length, 'bi-cake2', birthdays.some((item) => item.isToday) ? 'Today included' : 'Next 30 days')}</div>
    `;

    const recent = contacts.slice(0, 5);
    document.getElementById('recent-contacts').innerHTML = recent.length ? `
      <table class="app-table">
        <thead><tr><th>Contact</th><th>Company</th><th>Added</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          ${recent.map((contact) => `
            <tr>
              <td><div class="d-flex align-items-center gap-2">${contact.photo ? `<img class="avatar avatar-sm" src="${escapeHtml(contact.photo)}" alt="">` : `<span class="avatar avatar-sm">${initials(contact.name)}</span>`}<div><div class="table-title">${escapeHtml(contact.name)}</div><div class="table-subtitle">${escapeHtml(contact.email || contact.phone || '')}</div></div></div></td>
              <td class="text-app-muted">${escapeHtml(contact.company || '—')}</td>
              <td class="text-app-muted">${relativeTime(contact.createdAt)}</td>
              <td class="text-end"><button type="button" class="btn btn-icon" data-contact="${contact.id}" aria-label="View ${escapeHtml(contact.name)}"><i class="bi bi-eye"></i></button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : '<div class="text-app-muted text-center p-4" style="font-size:.82rem">No contacts yet. Add your first one to get started.</div>';

    document.getElementById('dashboard-birthdays').innerHTML = birthdays.length ? birthdays.slice(0, 4).map((item) => `
      <div class="birthday-item">
        <div class="birthday-date ${item.isToday ? 'birthday-today' : ''}"><strong>${new Date(item.date).getUTCDate()}</strong><small>${new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(item.date))}</small></div>
        <div class="min-w-0 flex-grow-1"><strong class="d-block" style="font-size:.82rem">${escapeHtml(item.name)}</strong><small class="text-app-muted" style="font-size:.72rem">${item.isToday ? 'Today' : item.daysUntil === 1 ? 'Tomorrow' : `In ${item.daysUntil} days`}</small></div>
        ${item.isToday ? '<span class="badge-app badge-pending">Today</span>' : ''}
      </div>
    `).join('') : '<div class="text-app-muted text-center py-4" style="font-size:.82rem">No birthdays in the next 30 days.</div>';

    document.getElementById('dashboard-activity').innerHTML = activities.length ? activities.slice(0, 6).map((activity) => `
      <div class="activity-item">
        <div class="activity-icon"><i class="bi bi-${activity.type === 'delete' ? 'trash3' : activity.type === 'favorite' ? 'star' : activity.type === 'update' ? 'pencil' : 'person-plus'}"></i></div>
        <div><strong>${escapeHtml(activity.message)}</strong><small>${relativeTime(activity.createdAt)} · ${formatDate(activity.createdAt)}</small></div>
      </div>
    `).join('') : '<div class="text-app-muted text-center py-4" style="font-size:.82rem">Your activity will appear here.</div>';

    document.querySelectorAll('[data-contact]').forEach((button) => {
      button.addEventListener('click', () => {
        openContactDetailModal(contacts.find((item) => item.id === button.dataset.contact), categories);
      });
    });
  } catch (error) {
    document.getElementById('user-stats').innerHTML = `<div class="col-12"><div class="app-card app-card-body text-danger">${escapeHtml(error.message)}</div></div>`;
  }
}
