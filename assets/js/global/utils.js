export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function initials(name) {
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "?"
  );
}

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function uid(prefix = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatDate(
  value,
  options = { day: "2-digit", month: "short", year: "numeric" },
) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

export function relativeTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const formatter = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) {
      return formatter.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "just now";
}

export function nextBirthday(birthday, today = new Date()) {
  if (!birthday) return null;
  const [year, month, day] = birthday.split("-").map(Number);
  if (!year || !month || !day) return null;
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  let occurrence = Date.UTC(today.getFullYear(), month - 1, day);
  if (occurrence < todayUtc) {
    occurrence = Date.UTC(today.getFullYear() + 1, month - 1, day);
  }
  const date = new Date(occurrence);
  const daysUntil = Math.round((occurrence - todayUtc) / 86400000);
  return {
    date,
    daysUntil,
    isToday: daysUntil === 0,
    age: date.getUTCFullYear() - year,
    formatted: new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date),
    short: new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "short",
    }).format(date),
  };
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function debounce(fn, wait = 220) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function paginate(items, page = 1, pageSize = 8) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (currentPage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: currentPage,
    pageSize,
    total,
    totalPages,
    start: total === 0 ? 0 : start + 1,
    end: Math.min(start + pageSize, total),
  };
}

export function sortByDate(items, key = "createdAt", order = "desc") {
  const factor = order === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const first = new Date(a[key]).getTime() || 0;
    const second = new Date(b[key]).getTime() || 0;
    return (first - second) * factor;
  });
}

export function createDisposer() {
  const cleanups = [];
  return {
    add(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    },
    run() {
      cleanups.splice(0).forEach((cleanup) => cleanup());
    },
  };
}
