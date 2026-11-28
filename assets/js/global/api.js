import {
  escapeHtml,
  initials,
  nextBirthday,
  sortByDate,
  uid,
} from "./utils.js";

const STORAGE_KEY = "keat_token001_completethiswillfetchapimore";
const DEMO_PASSWORD_ADMIN = "keat2007";
const DEMO_PASSWORD_USER = "lyheak2008";
const STATE_VERSION = 2;
function seedState() {
  const now = new Date();
  const daysAgo = (days) =>
    new Date(now.getTime() - days * 86400000).toISOString();
  const daysAhead = (days) =>
    new Date(now.getTime() + days * 86400000).toISOString();

  // data user
  const users = [
    {
      id: "u-admin",
      name: "Keng Keat",
      email: "keatkeng88@gmail.com",
      password: DEMO_PASSWORD_ADMIN,
      role: "ADMIN",
      status: "ACTIVE",
      phone: "+855 12 345 678",
      company: "Connectly HQ",
      location: "Phnom Penh",
      bio: "Workspace administrator.",
      avatar: "",
      joinedAt: daysAgo(210),
    },
    {
      id: "u-1",
      name: "Ly Heak",
      email: "lyheak123@gmail.com",
      password: DEMO_PASSWORD_USER,
      role: "USER",
      status: "ACTIVE",
      phone: "+855 17 890 123",
      company: "Angkor Creative Studio",
      location: "Siem Reap",
      bio: "Design lead and coffee enthusiast.",
      avatar: "",
      joinedAt: daysAgo(54),
    },
    {
      id: "u-2",
      name: "Bopha Keo",
      email: "bopha123@gmail.com",
      password: DEMO_PASSWORD_USER,
      role: "USER",
      status: "ACTIVE",
      phone: "+855 92 456 789",
      company: "Mekong Digital Labs",
      location: "Phnom Penh",
      bio: "Product manager.",
      avatar: "",
      joinedAt: daysAgo(42),
    },
    {
      id: "u-3",
      name: "Visal Lim",
      email: "visal123@gmail.com",
      password: DEMO_PASSWORD_USER,
      role: "USER",
      status: "ACTIVE",
      phone: "+855 10 234 567",
      company: "Bayon Capital",
      location: "Battambang",
      bio: "Financial analyst.",
      avatar: "",
      joinedAt: daysAgo(28),
    },
    {
      id: "u-4",
      name: "Sreyneang Tep",
      email: "sreyneang123@gmail.com",
      password: DEMO_PASSWORD_USER,
      role: "USER",
      status: "SUSPENDED",
      phone: "+855 89 678 901",
      company: "Freelance",
      location: "Kampot",
      bio: "Independent consultant.",
      avatar: "",
      joinedAt: daysAgo(16),
    },
    {
      id: "u-5",
      name: "Rithy Meas",
      email: "rithy123@gmail.com",
      password: DEMO_PASSWORD_USER,
      role: "USER",
      status: "ACTIVE",
      phone: "+855 77 321 654",
      company: "Kampuchea Health",
      location: "Preah Sihanouk",
      bio: "Operations specialist.",
      avatar: "",
      joinedAt: daysAgo(7),
    },
  ];

  // data categories
  const categories = [
    {
      id: "c-1",
      ownerId: "u-1",
      name: "Work",
      color: "#059669",
      createdAt: daysAgo(52),
    },
    {
      id: "c-2",
      ownerId: "u-1",
      name: "Family",
      color: "#166534",
      createdAt: daysAgo(50),
    },
    {
      id: "c-3",
      ownerId: "u-1",
      name: "Friends",
      color: "#0F766E",
      createdAt: daysAgo(40),
    },
    {
      id: "c-4",
      ownerId: "u-2",
      name: "Clients",
      color: "#047857",
      createdAt: daysAgo(40),
    },
    {
      id: "c-5",
      ownerId: "u-2",
      name: "Team",
      color: "#166534",
      createdAt: daysAgo(38),
    },
    {
      id: "c-6",
      ownerId: "u-3",
      name: "Colleagues",
      color: "#065F46",
      createdAt: daysAgo(26),
    },
    {
      id: "c-7",
      ownerId: "u-4",
      name: "Personal",
      color: "#115E59",
      createdAt: daysAgo(14),
    },
    {
      id: "c-8",
      ownerId: "u-5",
      name: "Personal",
      color: "#047857",
      createdAt: daysAgo(6),
    },
  ];

  // data contact
  const contacts = [
    {
      id: "p-1",
      ownerId: "u-1",
      name: "Chanthou Seng",
      email: "chanthou123@gmail.com",
      phone: "+855 12 811 001",
      address: "No. 18, Street 240, Daun Penh, Phnom Penh",
      birthday: "1990-11-28",
      company: "Angkor Creative Studio",
      notes: "Design partner for the Q4 launch.",
      photo: "",
      favorite: true,
      categoryIds: ["c-1"],
      createdAt: daysAgo(21),
      updatedAt: daysAgo(2),
    },
    {
      id: "p-2",
      ownerId: "u-1",
      name: "Vannak Chea",
      email: "vannak123@gmail.com",
      phone: "+855 17 811 002",
      address: "No. 44, Street 310, Boeung Keng Kang 1, Phnom Penh",
      birthday: "1988-12-02",
      company: "Kromhun Chea & Co.",
      notes: "Met at the design summit.",
      photo: "",
      favorite: false,
      categoryIds: ["c-1", "c-3"],
      createdAt: daysAgo(18),
      updatedAt: daysAgo(5),
    },
    {
      id: "p-3",
      ownerId: "u-1",
      name: "Kunthea Pich",
      email: "kunthea123@gmail.com",
      phone: "+855 92 811 003",
      address: "No. 9, Sivutha Blvd, Svay Dangkum, Siem Reap",
      birthday: "1992-12-09",
      company: "Freelance",
      notes: "Family member.",
      photo: "",
      favorite: true,
      categoryIds: ["c-2"],
      createdAt: daysAgo(14),
      updatedAt: daysAgo(9),
    },
    {
      id: "p-4",
      ownerId: "u-1",
      name: "Piseth Ouk",
      email: "piseth123@gmail.com",
      phone: "+855 10 811 004",
      address: "No. 700, Monivong Blvd, Chamkarmon, Phnom Penh",
      birthday: "1985-12-15",
      company: "Bayon Capital",
      notes: "Follow up about the vendor proposal.",
      photo: "",
      favorite: false,
      categoryIds: ["c-1"],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(10),
    },
    {
      id: "p-5",
      ownerId: "u-1",
      name: "Sreypov Nhem",
      email: "sreypov123@gmail.com",
      phone: "+855 89 811 005",
      address: "No. 22, Street 51 (Pasteur), Phnom Penh",
      birthday: "1995-01-05",
      company: "Mekong Digital Labs",
      notes: "Product events contact.",
      photo: "",
      favorite: false,
      categoryIds: ["c-3"],
      createdAt: daysAgo(4),
      updatedAt: daysAgo(1),
    },
    {
      id: "p-6",
      ownerId: "u-1",
      name: "Kosal Ros",
      email: "kosal123@gmail.com",
      phone: "+855 77 811 006",
      address: "No. 12, Russian Federation Blvd, Toul Kork, Phnom Penh",
      birthday: "1987-03-18",
      company: "Kampuchea Health",
      notes: "",
      photo: "",
      favorite: false,
      categoryIds: ["c-1"],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: "p-7",
      ownerId: "u-2",
      name: "Malis Chhum",
      email: "malis123@gmail.com",
      phone: "+855 12 822 001",
      address: "No. 501, Norodom Blvd, Tonle Bassac, Phnom Penh",
      birthday: "1991-12-04",
      company: "Chhum Design",
      notes: "Key client.",
      photo: "",
      favorite: true,
      categoryIds: ["c-4"],
      createdAt: daysAgo(12),
      updatedAt: daysAgo(3),
    },
    {
      id: "p-8",
      ownerId: "u-2",
      name: "Sovannarith Heng",
      email: "sovannarith123@gmail.com",
      phone: "+855 17 822 002",
      address: "No. 88, Street 271, Toul Tom Poung, Phnom Penh",
      birthday: "1983-12-19",
      company: "Mekong Digital Labs",
      notes: "Engineering lead.",
      photo: "",
      favorite: false,
      categoryIds: ["c-5"],
      createdAt: daysAgo(8),
      updatedAt: daysAgo(6),
    },
    {
      id: "p-9",
      ownerId: "u-3",
      name: "Dalin Touch",
      email: "dalin123@gmail.com",
      phone: "+855 92 833 001",
      address: "No. 400, Street 1, Svay Por, Battambang",
      birthday: "1993-12-07",
      company: "Bayon Capital",
      notes: "Quarterly review contact.",
      photo: "",
      favorite: true,
      categoryIds: ["c-6"],
      createdAt: daysAgo(9),
      updatedAt: daysAgo(4),
    },
    {
      id: "p-10",
      ownerId: "u-3",
      name: "Narong Keat",
      email: "narong123@gmail.com",
      phone: "+855 10 833 002",
      address: "No. 15, Street 3, Romchek 4, Battambang",
      birthday: "1989-01-22",
      company: "Keat Media",
      notes: "",
      photo: "",
      favorite: false,
      categoryIds: ["c-6"],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: "p-11",
      ownerId: "u-4",
      name: "Socheata Yin",
      email: "socheata123@gmail.com",
      phone: "+855 89 844 001",
      address: "No. 30, Riverside Road, Kampong Bay, Kampot",
      birthday: "1996-12-01",
      company: "Yin & Partners",
      notes: "Personal contact.",
      photo: "",
      favorite: false,
      categoryIds: ["c-7"],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: "p-12",
      ownerId: "u-5",
      name: "Rattanak Sok",
      email: "rattanak123@gmail.com",
      phone: "+855 77 855 001",
      address: "No. 9, Ekareach Street, Sangkat 4, Preah Sihanouk",
      birthday: "1994-12-11",
      company: "Kampuchea Health",
      notes: "Onboarding contact.",
      photo: "",
      favorite: false,
      categoryIds: ["c-8"],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];
  // data notes
  const notes = [
    {
      id: "n-1",
      ownerId: "u-1",
      contactId: "p-1",
      title: "Launch follow-up",
      body: "Send the updated brand guidelines before the Friday review.",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: "n-2",
      ownerId: "u-1",
      contactId: "p-4",
      title: "Vendor proposal",
      body: "Ask about enterprise pricing and the implementation timeline.",
      createdAt: daysAgo(6),
      updatedAt: daysAgo(4),
    },
    {
      id: "n-3",
      ownerId: "u-2",
      contactId: "p-7",
      title: "Contract renewal",
      body: "Renewal conversation scheduled for early next month.",
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: "n-4",
      ownerId: "u-3",
      contactId: "p-9",
      title: "Quarterly review",
      body: "Prepare the performance summary ahead of the meeting.",
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
  ];
  // data acti
  const activities = [
    {
      id: "a-1",
      userId: "u-1",
      contactId: "p-6",
      type: "create",
      message: "added Noah Williams to contacts",
      createdAt: daysAgo(2),
    },
    {
      id: "a-2",
      userId: "u-1",
      contactId: "p-1",
      type: "update",
      message: "updated Olivia Bennett",
      createdAt: daysAgo(2),
    },
    {
      id: "a-3",
      userId: "u-1",
      contactId: "p-5",
      type: "create",
      message: "added Amelia Brooks to contacts",
      createdAt: daysAgo(4),
    },
    {
      id: "a-4",
      userId: "u-1",
      contactId: "p-3",
      type: "favorite",
      message: "added Maya Carter to favorites",
      createdAt: daysAgo(9),
    },
    {
      id: "a-5",
      userId: "u-2",
      contactId: "p-8",
      type: "update",
      message: "updated James Wilson",
      createdAt: daysAgo(6),
    },
    {
      id: "a-6",
      userId: "u-3",
      contactId: "p-9",
      type: "create",
      message: "added Charlotte Davis to contacts",
      createdAt: daysAgo(9),
    },
  ];

  // data notice
  const notifications = [
    {
      id: "not-1",
      userId: null,
      role: "ADMIN",
      title: "New user registered",
      message: "Daniel Kim joined the workspace.",
      icon: "bi-person-plus",
      createdAt: daysAgo(1),
      read: false,
    },
    {
      id: "not-2",
      userId: "u-1",
      role: null,
      title: "Birthday today",
      message: "Olivia Bennett has a birthday today.",
      icon: "bi-cake2",
      createdAt: daysAgo(0),
      read: false,
    },
    {
      id: "not-3",
      userId: "u-1",
      role: null,
      title: "Upcoming birthday",
      message: "Ethan Wallace celebrates in a few days.",
      icon: "bi-calendar-event",
      createdAt: daysAgo(1),
      read: false,
    },
    {
      id: "not-4",
      userId: null,
      role: null,
      title: "Workspace ready",
      message: "Connectly is ready for your team.",
      icon: "bi-check-circle",
      createdAt: daysAgo(10),
      read: true,
    },
  ];

  // setting
  const settings = {};
  users.forEach((user) => {
    settings[user.id] = {
      theme: "light",
      density: "comfortable",
      language: "en",
      emailNotifications: true,
      desktopNotifications: true,
      birthdayReminders: true,
      reminderLeadDays: 7,
      weeklyDigest: false,
    };
  });

  return {
    version: STATE_VERSION,
    users,
    categories,
    contacts,
    notes,
    activities,
    notifications,
    settings,
    session: { current: null },
    seededAt: daysAhead(0),
  };
}

// for gettoken
let fallbackState = null;
function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === STATE_VERSION) return parsed;
    }
  } catch (error) {
    fallbackState = fallbackState || seedState();
    return fallbackState;
  }
  const fresh = seedState();
  fallbackState = fresh;
  writeState(fresh);
  return fresh;
}

// for settoken
function writeState(state) {
  fallbackState = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    return false;
  }
  return true;
}

// for convert to object
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function delay(ms = 90) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// for required token
function requireUser() {
  const state = readState();
  const user = state.users.find((item) => item.id === state.session.current);
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  return user;
}

// for role admin only
function requireAdmin() {
  const user = requireUser();
  if (user.role !== "ADMIN")
    throw new Error("Administrator access is required.");
  return user;
}

// for role user
function requireOwner() {
  const user = requireUser();
  if (user.role !== "USER")
    throw new Error("Administrators have read-only access to contacts.");
  return user;
}

function requireContactOwner(contactId) {
  const user = requireOwner();
  const state = readState();
  const contact = state.contacts.find((item) => item.id === contactId);
  if (!contact) throw new Error("Contact not found.");
  if (contact.ownerId !== user.id)
    throw new Error("You can only manage your own contacts.");
  return { user, contact, state };
}

function logActivity(state, userId, contactId, type, message) {
  state.activities.push({
    id: uid("a"),
    userId,
    contactId,
    type,
    message,
    createdAt: new Date().toISOString(),
  });
}

function notify(state, userId, role, title, message, icon) {
  state.notifications.unshift({
    id: uid("not"),
    userId,
    role,
    title,
    message,
    icon,
    createdAt: new Date().toISOString(),
    read: false,
  });
}

export const mockApi = {
  async login(email, password) {
    await delay(140);
    const state = readState();
    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();
    const user = state.users.find(
      (item) => item.email.toLowerCase() === normalizedEmail,
    );
    if (!user) throw new Error("No account was found for that email address.");
    if (user.status !== "ACTIVE")
      throw new Error("This account is currently inactive.");
    if (!password || user.password !== password)
      throw new Error(
        `Incorrect password. Use ${DEMO_PASSWORD_ADMIN} for admin or ${DEMO_PASSWORD_USER} for user accounts.`,
      );
    state.session.current = user.id;
    writeState(state);
    return clone(user);
  },
  async register({ name, email, password }) {
    await delay(160);
    const state = readState();
    const normalizedName = String(name || "").trim();
    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();
    if (normalizedName.length < 2)
      throw new Error("Please enter your full name.");
    if (
      state.users.some((item) => item.email.toLowerCase() === normalizedEmail)
    )
      throw new Error("An account with that email already exists.");
    if (String(password || "").length < 8)
      throw new Error("Password must be at least 8 characters.");
    const user = {
      id: uid("u"),
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: "USER",
      status: "ACTIVE",
      phone: "",
      company: "",
      location: "",
      bio: "",
      avatar: "",
      joinedAt: new Date().toISOString(),
    };
    state.users.push(user);
    ["Personal", "Work", "Family"].forEach((categoryName) => {
      state.categories.push({
        id: uid("c"),
        ownerId: user.id,
        name: categoryName,
        color: "#059669",
        createdAt: new Date().toISOString(),
      });
    });
    state.settings[user.id] = {
      theme: "light",
      density: "comfortable",
      language: "en",
      emailNotifications: true,
      desktopNotifications: true,
      birthdayReminders: true,
      reminderLeadDays: 7,
      weeklyDigest: false,
    };
    state.session.current = user.id;
    notify(
      state,
      user.id,
      null,
      "Welcome to Connectly",
      "Your workspace is ready.",
      "bi-stars",
    );
    writeState(state);
    return clone(user);
  },

  async requestPasswordReset(email) {
    await delay(140);
    const state = readState();
    const user = state.users.find(
      (item) =>
        item.email.toLowerCase() ===
        String(email || "")
          .trim()
          .toLowerCase(),
    );
    if (!user) throw new Error("No account was found for that email address.");
    return true;
  },

  currentUser() {
    const state = readState();
    const sessionId =
      typeof state.session.current === "object" &&
      state.session.current !== null
        ? state.session.current.userId
        : state.session.current;

    const user = state.users.find((item) => item.id === sessionId);
    return user ? clone(user) : null;
  },

  async logout() {
    await delay(60);
    const state = readState();
    state.session.current = null;
    writeState(state);
  },

  async getUsers() {
    await delay();
    return clone(sortByDate(readState().users, "joinedAt", "desc"));
  },

  async updateUserStatus(userId, status) {
    await delay(130);
    requireAdmin();
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error("User not found.");
    if (user.role === "ADMIN")
      throw new Error("Administrator status cannot be changed here.");
    if (!["ACTIVE", "SUSPENDED"].includes(status))
      throw new Error("Invalid status.");
    user.status = status;
    notify(
      state,
      null,
      "ADMIN",
      "User status updated",
      `${user.name} is now ${status.toLowerCase()}.`,
      "bi-person-check",
    );
    writeState(state);
    return clone(user);
  },

  async updateProfile(userId, patch) {
    await delay(140);
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error("User not found.");
    const email = String(patch.email || user.email)
      .trim()
      .toLowerCase();
    if (
      state.users.some(
        (item) => item.id !== userId && item.email.toLowerCase() === email,
      )
    )
      throw new Error("That email is already in use.");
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
    return clone(user);
  },
  async changePassword(userId, currentPassword, newPassword) {
    await delay(140);
    const state = readState();
    const user = state.users.find((item) => item.id === userId);
    if (!user) throw new Error("User not found.");
    if (user.password !== currentPassword)
      throw new Error("Current password is incorrect.");
    if (String(newPassword || "").length < 8)
      throw new Error("New password must be at least 8 characters.");
    user.password = newPassword;
    writeState(state);
    return true;
  },

  async getContacts({ ownerId = null } = {}) {
    await delay();
    const state = readState();
    const contacts = ownerId
      ? state.contacts.filter((item) => item.ownerId === ownerId)
      : state.contacts;
    return clone(sortByDate(contacts, "createdAt", "desc"));
  },

  async getContact(contactId) {
    await delay(60);
    const contact = readState().contacts.find((item) => item.id === contactId);
    return contact ? clone(contact) : null;
  },

  async createContact(ownerId, data) {
    await delay(150);
    const user = requireOwner();
    if (ownerId !== user.id)
      throw new Error("You can only create contacts in your own workspace.");
    if (!String(data.name || "").trim())
      throw new Error("Full name is required.");
    const state = readState();
    const now = new Date().toISOString();
    const contact = {
      id: uid("p"),
      ownerId: user.id,
      name: String(data.name).trim(),
      email: String(data.email || "").trim(),
      phone: String(data.phone || "").trim(),
      address: String(data.address || "").trim(),
      birthday: data.birthday || "",
      company: String(data.company || "").trim(),
      notes: String(data.notes || "").trim(),
      photo: String(data.photo || "").trim(),
      favorite: false,
      categoryIds: Array.isArray(data.categoryIds) ? [...data.categoryIds] : [],
      createdAt: now,
      updatedAt: now,
    };
    state.contacts.unshift(contact);
    logActivity(
      state,
      user.id,
      contact.id,
      "create",
      `added ${contact.name} to contacts`,
    );
    notify(
      state,
      user.id,
      null,
      "Contact created",
      `${contact.name} was added to your contacts.`,
      "bi-person-plus",
    );
    writeState(state);
    return clone(contact);
  },

  async updateContact(contactId, patch) {
    await delay(150);
    const { user, contact, state } = requireContactOwner(contactId);
    if (patch.name !== undefined && !String(patch.name).trim())
      throw new Error("Full name is required.");
    const allowed = [
      "name",
      "email",
      "phone",
      "address",
      "birthday",
      "company",
      "notes",
      "photo",
      "categoryIds",
    ];
    allowed.forEach((key) => {
      if (patch[key] !== undefined) contact[key] = patch[key];
    });
    contact.updatedAt = new Date().toISOString();
    logActivity(
      state,
      user.id,
      contact.id,
      "update",
      `updated ${contact.name}`,
    );
    writeState(state);
    return clone(contact);
  },

  async deleteContact(contactId) {
    await delay(150);
    const { user, contact, state } = requireContactOwner(contactId);
    state.contacts = state.contacts.filter((item) => item.id !== contactId);
    state.notes = state.notes.filter((item) => item.contactId !== contactId);
    state.activities = state.activities.filter(
      (item) => item.contactId !== contactId,
    );
    logActivity(state, user.id, null, "delete", `deleted ${contact.name}`);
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
      "favorite",
      `${contact.favorite ? "added" : "removed"} ${contact.name} ${contact.favorite ? "to" : "from"} favorites`,
    );
    writeState(state);
    return clone(contact);
  },

  async getCategories(ownerId) {
    await delay(70);
    return clone(
      readState().categories.filter((item) => item.ownerId === ownerId),
    );
  },

  async createCategory(ownerId, data) {
    await delay(130);
    const user = requireUser();
    if (ownerId !== user.id)
      throw new Error("You can only manage your own categories.");
    const name = String(data.name || "").trim();
    if (!name) throw new Error("Category name is required.");
    const state = readState();
    if (
      state.categories.some(
        (item) =>
          item.ownerId === ownerId &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    )
      throw new Error("That category already exists.");
    const category = {
      id: uid("c"),
      ownerId,
      name,
      color: data.color || "#059669",
      createdAt: new Date().toISOString(),
    };
    state.categories.push(category);
    writeState(state);
    return clone(category);
  },

  async updateCategory(categoryId, patch) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const category = state.categories.find((item) => item.id === categoryId);
    if (!category) throw new Error("Category not found.");
    if (category.ownerId !== user.id)
      throw new Error("You can only manage your own categories.");
    const name = String(patch.name || "").trim();
    if (!name) throw new Error("Category name is required.");
    if (
      state.categories.some(
        (item) =>
          item.id !== categoryId &&
          item.ownerId === user.id &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    )
      throw new Error("That category already exists.");
    category.name = name;
    if (patch.color) category.color = patch.color;
    writeState(state);
    return clone(category);
  },

  async deleteCategory(categoryId) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const category = state.categories.find((item) => item.id === categoryId);
    if (!category) throw new Error("Category not found.");
    if (category.ownerId !== user.id)
      throw new Error("You can only manage your own categories.");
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

  async getNotes(ownerId) {
    await delay(70);
    return clone(
      sortByDate(
        readState().notes.filter((item) => item.ownerId === ownerId),
        "updatedAt",
        "desc",
      ),
    );
  },

  async createNote(ownerId, data) {
    await delay(130);
    const user = requireUser();
    if (ownerId !== user.id)
      throw new Error("You can only manage your own notes.");
    if (!String(data.body || "").trim())
      throw new Error("Note content is required.");
    const state = readState();
    const now = new Date().toISOString();
    const note = {
      id: uid("n"),
      ownerId,
      contactId: data.contactId || "",
      title: String(data.title || "").trim() || "Untitled note",
      body: String(data.body).trim(),
      createdAt: now,
      updatedAt: now,
    };
    state.notes.unshift(note);
    writeState(state);
    return clone(note);
  },

  async updateNote(noteId, patch) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const note = state.notes.find((item) => item.id === noteId);
    if (!note) throw new Error("Note not found.");
    if (note.ownerId !== user.id)
      throw new Error("You can only manage your own notes.");
    note.title = String(patch.title || note.title).trim() || "Untitled note";
    note.body = String(patch.body || note.body).trim();
    note.contactId = patch.contactId ?? note.contactId;
    note.updatedAt = new Date().toISOString();
    writeState(state);
    return clone(note);
  },

  async deleteNote(noteId) {
    await delay(130);
    const user = requireUser();
    const state = readState();
    const note = state.notes.find((item) => item.id === noteId);
    if (!note) throw new Error("Note not found.");
    if (note.ownerId !== user.id)
      throw new Error("You can only manage your own notes.");
    state.notes = state.notes.filter((item) => item.id !== noteId);
    writeState(state);
    return true;
  },

  async getActivities(userId) {
    await delay(60);
    return clone(
      sortByDate(
        readState().activities.filter((item) => item.userId === userId),
        "createdAt",
        "desc",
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
        contact: clone(item.contact),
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
    const monthStart = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    ).getTime();
    const users = state.users.filter((item) => item.role === "USER");
    return {
      totalUsers: users.length,
      activeUsers: users.filter((item) => item.status === "ACTIVE").length,
      suspendedUsers: users.filter((item) => item.status === "SUSPENDED")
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
      recentUsers: clone(sortByDate(users, "joinedAt", "desc").slice(0, 5)),
      recentContacts: clone(
        sortByDate(state.contacts, "createdAt", "desc").slice(0, 5),
      ),
    };
  },

  async getNotifications(user) {
    await delay(50);
    const state = readState();
    if (!user) return [];
    return clone(
      sortByDate(
        state.notifications.filter(
          (item) =>
            item.userId === user.id ||
            item.role === user.role ||
            (!item.userId && !item.role),
        ),
        "createdAt",
        "desc",
      ),
    );
  },

  async markNotificationRead(notificationId) {
    const state = readState();
    const notification = state.notifications.find(
      (item) => item.id === notificationId,
    );
    if (notification) notification.read = true;
    writeState(state);
  },

  async markAllNotificationsRead() {
    const state = readState();
    state.notifications.forEach((item) => {
      item.read = true;
    });
    writeState(state);
  },

  async getSettings(userId) {
    await delay(50);
    return clone(readState().settings[userId] || {});
  },

  async updateSettings(userId, patch) {
    await delay(120);
    const state = readState();
    state.settings[userId] = { ...(state.settings[userId] || {}), ...patch };
    writeState(state);
    return clone(state.settings[userId]);
  },

  resetDemoData() {
    const fresh = seedState();
    writeState(fresh);
    return fresh;
  },
};

export const demoCredentials = {
  admin: { email: "kengkeat88@gmail.com", password: DEMO_PASSWORD_ADMIN },
  user: { email: "lyheak22@gamil.com", password: DEMO_PASSWORD_USER },
};

export function avatarFor(user, size = "") {
  return user && user.avatar
    ? `<img class="avatar ${size}" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">`
    : `<span class="avatar ${size}" aria-label="${escapeHtml(user ? user.name : "User")}">${initials(user ? user.name : "User")}</span>`;
}

export { nextBirthday };
