
// Teacher this step i change it to use i just make it for git data from database with api. after complete you assingement i'll complete change it for small project 
import {
  escapeHtml,
  initials,
  nextBirthday,
  sortByDate,
  uid,
} from '../global/utils.js';
import {
  cloneData,
  delay,
  readState,
  writeState,
} from './storage.js';
import {
  createDefaultSettings,
  createSeedState,
  DEMO_PASSWORD_ADMIN,
  DEMO_PASSWORD_USER,
} from './seed-data.js';

function getSessionUserId(state) {
  const current = state.session.current;
  if (current && typeof current === 'object') return current.userId;
  return current;
}

function findSignedInUser(state) {
  const userId = getSessionUserId(state);
  if (!userId) return null;
  const user = state.users.find((item) => item.id === userId);
  if (!user || user.status !== 'ACTIVE') return null;
  return user;
}

function requireUser() {
  const state = readState();
  const user = findSignedInUser(state);
  if (!user) throw new Error('Your session has expired. Please sign in again.');
  return user;
}

function requireAdmin() {
  const user = requireUser();
  if (user.role !== 'ADMIN')
    throw new Error('Administrator access is required.');
  return user;
}

function requireOwner() {
  const user = requireUser();
  if (user.role !== 'USER')
    throw new Error('Administrators have read-only access to contacts.');
  return user;
}




function requireSelf(userId) {
  const user = requireUser();
  if (user.id !== userId)
    throw new Error('You can only manage your own account.');
  return user;
}




function requireContactOwner(contactId) {
  const user = requireOwner();
  const state = readState();
  const contact = state.contacts.find((item) => item.id === contactId);
  if (!contact) throw new Error('Contact not found.');
  if (contact.ownerId !== user.id)
    throw new Error('You can only manage your own contacts.');
  return { user, contact, state };
}




function logActivity(state, userId, contactId, type, message) {
  state.activities.push({
    id: uid('a'),
    userId,
    contactId,
    type,
    message,
    createdAt: new Date().toISOString(),
  });
}




function notify(state, userId, role, title, message, icon) {
  state.notifications.unshift({
    id: uid('not'),
    userId,
    role,
    title,
    message,
    icon,
    createdAt: new Date().toISOString(),
    read: false,
  });
}





function belongsToUser(notification, user) {
  return Boolean(
    notification.userId === user.id ||
      notification.role === user.role ||
      (!notification.userId && !notification.role),
  );
}


// use for auth 

export const mockApi = {


  async login(email, password) {
    await delay(140);
    const state = readState();
    const normalizedEmail = String(email || '')
      .trim()
      .toLowerCase();
    const user = state.users.find(
      (item) => item.email.toLowerCase() === normalizedEmail,
    );
    if (!user) throw new Error('No account was found for that email address.');
    if (user.status !== 'ACTIVE')
      throw new Error('This account is currently inactive.');
    if (!password || user.password !== password)
      throw new Error(
        `Incorrect password.`,
      );

    state.session.current = user.id;
    writeState(state);
    return cloneData(user);
  },

  async register({ name, email, password } = {}) {
    await delay(160);
    const state = readState();
    const normalizedName = String(name || '').trim();
    const normalizedEmail = String(email || '')
      .trim()
      .toLowerCase();
    if (normalizedName.length < 2)
      throw new Error('Please enter your full name.');
    if (
      state.users.some((item) => item.email.toLowerCase() === normalizedEmail)
    )
      throw new Error('An account with that email already exists.');
    if (String(password || '').length < 8)
      throw new Error('Password must be at least 8 characters.');

    const user = {
      id: uid('u'),
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: 'USER',
      status: 'ACTIVE',
      phone: '',
      company: '',
      location: '',
      bio: '',
      avatar: '',
      joinedAt: new Date().toISOString(),
    };
    state.users.push(user);
    ['Personal', 'Work', 'Family'].forEach((categoryName) => {
      state.categories.push({
        id: uid('c'),
        ownerId: user.id,
        name: categoryName,
        color: '#059669',
        createdAt: new Date().toISOString(),
      });
    });
    state.settings[user.id] = createDefaultSettings();
    state.session.current = user.id;
    notify(
      state,
      user.id,
      null,
      'Welcome to Connectly',
      'Your workspace is ready.',
      'bi-stars',
    );
    writeState(state);
    return cloneData(user);
  },

  async requestPasswordReset(email) {
    await delay(140);
    const state = readState();
    const normalizedEmail = String(email || '')
      .trim()
      .toLowerCase();
    const user = state.users.find(
      (item) => item.email.toLowerCase() === normalizedEmail,
    );
    if (!user) throw new Error('No account was found for that email address.');
    return true;
  },

  currentUser() {
    const state = readState();
    const user = findSignedInUser(state);
    return user ? cloneData(user) : null;
  },

  async logout() {
    await delay(60);
    const state = readState();
    state.session.current = null;
    writeState(state);
  },



  // for get User 
  async getUsers() {
    await delay();
    return cloneData(sortByDate(readState().users, 'joinedAt', 'desc'));
  },




  async updateUserStatus(userId, status) {
    await delay(130);
    requireAdmin();
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');
    if (user.role === 'ADMIN')
      throw new Error('Administrator status cannot be changed here.');
    if (!['ACTIVE', 'SUSPENDED'].includes(status))
      throw new Error('Invalid status.');

    user.status = status;
    if (status === 'SUSPENDED' && getSessionUserId(state) === userId) {
      state.session.current = null;
    }
    notify(
      state,
      null,
      'ADMIN',
      'User status updated',
      `${user.name} is now ${status.toLowerCase()}.`,
      'bi-person-check',
    );
    writeState(state);
    return cloneData(user);
  },

 

  // profile user 
  async updateProfile(userId, patch) {
    await delay(140);
    requireSelf(userId);
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');

    const email = String(patch.email || user.email)
      .trim()
      .toLowerCase();
    if (
      state.users.some(
        (item) => item.id !== userId && item.email.toLowerCase() === email,
      )
    )
      throw new Error('That email is already in use.');

    Object.assign(user, {
      name: String(patch.name || user.name).trim(),
      email,
      phone: patch.phone ?? user.phone,
      company: patch.company ?? user.company,
      location: patch.location ?? user.location,
      bio: patch.bio ?? user.bio,
      avatar: patch.avatar ?? user.avatar,
    });
    writeState(state);
    return cloneData(user);
  },

  // change password 
  async changePassword(userId, currentPassword, newPassword) {
    await delay(140);
    requireSelf(userId);
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');
    if (user.password !== currentPassword)
      throw new Error('Current password is incorrect.');
    if (String(newPassword || '').length < 8)
      throw new Error('New password must be at least 8 characters.');
    user.password = newPassword;
    writeState(state);
    return true;
  },


  // for get SEtting 
  async getSettings(userId) {
    await delay(50);
    requireSelf(userId);
    return cloneData(readState().settings[userId] || {});
  },

  async updateSettings(userId, patch) {
    await delay(120);
    requireSelf(userId);
    const state = readState();
    state.settings[userId] = { ...(state.settings[userId] || {}), ...patch };
    writeState(state);
    return cloneData(state.settings[userId]);
  },


  // for get contact 

  async getContacts({ ownerId = null } = {}) {
    await delay();
    const state = readState();
    const contacts = ownerId
      ? state.contacts.filter((item) => item.ownerId === ownerId)
      : state.contacts;
    return cloneData(sortByDate(contacts, 'createdAt', 'desc'));
  },

  async getContact(contactId) {
    await delay(60);
    const contact = readState().contacts.find((item) => item.id === contactId);
    return contact ? cloneData(contact) : null;
  },

  async createContact(ownerId, data = {}) {
    await delay(150);
    const user = requireOwner();
    if (ownerId !== user.id)
      throw new Error('You can only create contacts in your own workspace.');
    if (!String(data.name || '').trim())
      throw new Error('Full name is required.');

    const state = readState();
    const now = new Date().toISOString();


    const allowedCategoryIds = state.categories
      .filter((item) => item.ownerId === user.id)
      .map((item) => item.id);
    const categoryIds = Array.isArray(data.categoryIds)
      ? data.categoryIds.filter((id) => allowedCategoryIds.includes(id))
      : [];

    const contact = {
      id: uid('p'),
      ownerId: user.id,
      name: String(data.name).trim(),
      email: String(data.email || '').trim(),
      phone: String(data.phone || '').trim(),
      address: String(data.address || '').trim(),
      birthday: data.birthday || '',
      company: String(data.company || '').trim(),
      notes: String(data.notes || '').trim(),
      photo: String(data.photo || '').trim(),
      favorite: false,
      categoryIds,
      createdAt: now,
      updatedAt: now,
    };
    state.contacts.unshift(contact);
    logActivity(
      state,
      user.id,
      contact.id,
      'create',
      `added ${contact.name} to contacts`,
    );
    notify(
      state,
      user.id,
      null,
      'Contact created',
      `${contact.name} was added to your contacts.`,
      'bi-person-plus',
    );
    writeState(state);
    return cloneData(contact);
  },

  async updateContact(contactId, patch = {}) {
    await delay(150);
    const { user, contact, state } = requireContactOwner(contactId);
    if (patch.name !== undefined && !String(patch.name).trim())
      throw new Error('Full name is required.');


    const allowed = [
      'name',
      'email',
      'phone',
      'address',
      'birthday',
      'company',
      'notes',
      'photo',
      'categoryIds',
    ];
    allowed.forEach((key) => {
      if (patch[key] !== undefined) contact[key] = patch[key];
    });
    contact.updatedAt = new Date().toISOString();
    logActivity(
      state,
      user.id,
      contact.id,
      'update',
      `updated ${contact.name}`,
    );
    writeState(state);
    return cloneData(contact);
  },

  async deleteContact(contactId) {
    await delay(150);
    const { user, contact, state } = requireContactOwner(contactId);
    state.contacts = state.contacts.filter((item) => item.id !== contactId);
    state.notes = state.notes.filter((item) => item.contactId !== contactId);
    state.activities = state.activities.filter(
      (item) => item.contactId !== contactId,
    );
    logActivity(state, user.id, null, 'delete', `deleted ${contact.name}`);
    writeState(state);
    return true;
  },

  async toggleFavorite(contactId) {
    await delay(110);
    const { user, contact, state } = requireContactOwner(contactId);
    contact.favorite = !contact.favorite;
    contact.updatedAt = new Date().toISOString();
    logActivity(
      state,
      user.id,
      contact.id,
      'favorite',
      `${contact.favorite ? 'added' : 'removed'} ${contact.name} ${contact.favorite ? 'to' : 'from'} favorites`,
    );
    writeState(state);
    return cloneData(contact);
  },


  // categories 

  async getCategories(ownerId) {
    await delay(70);
    return cloneData(
      readState().categories.filter((item) => item.ownerId === ownerId),
    );
  },

  async createCategory(ownerId, data = {}) {
    await delay(130);
    const user = requireUser();
    if (ownerId !== user.id)
      throw new Error('You can only manage your own categories.');
    const name = String(data.name || '').trim();
    if (!name) throw new Error('Category name is required.');

    const state = readState();
    if (
      state.categories.some(
        (item) =>
          item.ownerId === ownerId &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    )
      throw new Error('That category already exists.');

    const category = {
      id: uid('c'),
      ownerId,
      name,
      color: data.color || '#059669',
      createdAt: new Date().toISOString(),
    };
    state.categories.push(category);
    writeState(state);
    return cloneData(category);
  },

  async updateCategory(categoryId, patch = {}) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const category = state.categories.find((item) => item.id === categoryId);
    if (!category) throw new Error('Category not found.');
    if (category.ownerId !== user.id)
      throw new Error('You can only manage your own categories.');

    const name = String(patch.name || '').trim();
    if (!name) throw new Error('Category name is required.');
    if (
      state.categories.some(
        (item) =>
          item.id !== categoryId &&
          item.ownerId === user.id &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    )
      throw new Error('That category already exists.');

    category.name = name;
    if (patch.color) category.color = patch.color;
    writeState(state);
    return cloneData(category);
  },

  async deleteCategory(categoryId) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const category = state.categories.find((item) => item.id === categoryId);
    if (!category) throw new Error('Category not found.');
    if (category.ownerId !== user.id)
      throw new Error('You can only manage your own categories.');

    state.categories = state.categories.filter(
      (item) => item.id !== categoryId,
    );
    state.contacts.forEach((contact) => {
      contact.categoryIds = contact.categoryIds.filter(
        (id) => id !== categoryId,
      );
    });
    writeState(state);
    return true;
  },

  // endcateogries 


  // start Not
  async getNotes(ownerId) {
    await delay(70);
    return cloneData(
      sortByDate(
        readState().notes.filter((item) => item.ownerId === ownerId),
        'updatedAt',
        'desc',
      ),
    );
  },

  async createNote(ownerId, data = {}) {
    await delay(130);
    const user = requireUser();
    if (ownerId !== user.id)
      throw new Error('You can only manage your own notes.');
    if (!String(data.body || '').trim())
      throw new Error('Note content is required.');

    const state = readState();
    const note = {
      id: uid('n'),
      ownerId,
      contactId: data.contactId || '',
      title: String(data.title || '').trim() || 'Untitled note',
      body: String(data.body).trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    validateNoteContact(state, note);
    state.notes.unshift(note);
    writeState(state);
    return cloneData(note);
  },

  async updateNote(noteId, patch = {}) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const note = state.notes.find((item) => item.id === noteId);
    if (!note) throw new Error('Note not found.');
    if (note.ownerId !== user.id)
      throw new Error('You can only manage your own notes.');

    note.title = String(patch.title || note.title).trim() || 'Untitled note';
    note.body = String(patch.body || note.body).trim();
    note.contactId = patch.contactId ?? note.contactId;
    validateNoteContact(state, note);
    note.updatedAt = new Date().toISOString();
    writeState(state);
    return cloneData(note);
  },

  async deleteNote(noteId) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const note = state.notes.find((item) => item.id === noteId);
    if (!note) throw new Error('Note not found.');
    if (note.ownerId !== user.id)
      throw new Error('You can only manage your own notes.');
    state.notes = state.notes.filter((item) => item.id !== noteId);
    writeState(state);
    return true;
  },
  // end Not 


  // start acctivity
  async getActivities(userId) {
    await delay(60);
    return cloneData(
      sortByDate(
        readState().activities.filter((item) => item.userId === userId),
        'createdAt',
        'desc',
      ),
    );
  },

  async getUpcomingBirthdays(userId, leadDays = 30) {
    await delay(60);
    const contacts = readState().contacts.filter(
      (item) => item.ownerId === userId && item.birthday,
    );
    return contacts
      .map((contact) => ({
        contact,
        occurrence: nextBirthday(contact.birthday),
      }))
      .filter(
        (item) => item.occurrence && item.occurrence.daysUntil <= leadDays,
      )
      .sort((a, b) => a.occurrence.daysUntil - b.occurrence.daysUntil)
      .map((item) => ({
        id: item.contact.id,
        name: item.contact.name,
        contact: cloneData(item.contact),
        date: item.occurrence.date.toISOString(),
        formatted: item.occurrence.formatted,
        short: item.occurrence.short,
        daysUntil: item.occurrence.daysUntil,
        isToday: item.occurrence.isToday,
        age: item.occurrence.age,
      }));
  },

  async getStats() {
    await delay(90);
    const state = readState();
    const now = Date.now();
    const today = new Date();
    const monthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1,
    ).getTime();
    const users = state.users.filter((item) => item.role === 'USER');
    return {
      totalUsers: users.length,
      activeUsers: users.filter((item) => item.status === 'ACTIVE').length,
      suspendedUsers: users.filter((item) => item.status === 'SUSPENDED')
        .length,
      totalContacts: state.contacts.length,
      totalCategories: state.categories.length,
      totalNotes: state.notes.length,
      newUsersThisMonth: users.filter(
        (item) => new Date(item.joinedAt).getTime() >= monthStart,
      ).length,
      contactsThisMonth: state.contacts.filter(
        (item) => new Date(item.createdAt).getTime() >= monthStart,
      ).length,
      favorites: state.contacts.filter((item) => item.favorite).length,
      activityLast7Days: state.activities.filter(
        (item) => new Date(item.createdAt).getTime() >= now - 7 * 86400000,
      ).length,
      recentUsers: cloneData(sortByDate(users, 'joinedAt', 'desc').slice(0, 5)),
      recentContacts: cloneData(
        sortByDate(state.contacts, 'createdAt', 'desc').slice(0, 5),
      ),
    };
  },

  // end ac

 
  // start Notification 
  async getNotifications(user) {
    await delay(50);
    const state = readState();
    if (!user) return [];
    return cloneData(
      sortByDate(
        state.notifications.filter((item) => belongsToUser(item, user)),
        'createdAt',
        'desc',
      ),
    );
  },

  async markNotificationRead(notificationId) {
    const state = readState();
    const user = findSignedInUser(state);
    const notification = state.notifications.find(
      (item) =>
        item.id === notificationId && (!user || belongsToUser(item, user)),
    );
    if (notification) notification.read = true;
    writeState(state);
  },

  async markAllNotificationsRead() {
    const state = readState();
    const user = findSignedInUser(state);
    state.notifications.forEach((item) => {
      if (!user || belongsToUser(item, user)) item.read = true;
    });
    writeState(state);
  },


  // end notification 


  resetDemoData() {
    const freshState = createSeedState();
    writeState(freshState);
    return cloneData(freshState);
  },
};

function validateNoteContact(state, note) {
  if (!note.contactId) return;
  const contact = state.contacts.find((item) => item.id === note.contactId);
  if (!contact || contact.ownerId !== note.ownerId)
    throw new Error('Contact not found.');
}

export const demoCredentials = {
  admin: { email: 'keatkeng88@gmail.com', password: DEMO_PASSWORD_ADMIN },
  user: { email: 'lyheak123@gmail.com', password: DEMO_PASSWORD_USER },
};

export function avatarFor(user, size = '') {
  const safeSize = escapeHtml(size);
  return user && user.avatar
    ? `<img class="avatar ${safeSize}" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">`
    : `<span class="avatar ${safeSize}" aria-label="${escapeHtml(user ? user.name : 'User')}">${initials(user ? user.name : 'User')}</span>`;
}

export { nextBirthday };
