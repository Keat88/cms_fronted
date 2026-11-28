const STORAGE_KEY = 'connectly.theme';
const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return ['light', 'dark', 'auto'].includes(stored) ? stored : 'light';
  } catch (error) {
    return 'light';
  }
}

let currentTheme = readTheme();

function effectiveTheme() {
  if (currentTheme === 'auto') return darkQuery && darkQuery.matches ? 'dark' : 'light';
  return currentTheme;
}

function applyTheme() {
  document.documentElement.setAttribute('data-bs-theme', effectiveTheme());
  refreshThemeIcon();
  window.dispatchEvent(new CustomEvent('cx:themechange', { detail: { theme: currentTheme, effective: effectiveTheme() } }));
}

export function initTheme() {
  applyTheme();
  if (darkQuery && darkQuery.addEventListener) {
    darkQuery.addEventListener('change', () => {
      if (currentTheme === 'auto') applyTheme();
    });
  }
}

export function getTheme() {
  return currentTheme;
}

export function setTheme(theme) {
  if (!['light', 'dark', 'auto'].includes(theme)) return currentTheme;
  currentTheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (error) {
    return currentTheme;
  }
  applyTheme();
  return currentTheme;
}

export function cycleTheme() {
  return setTheme(effectiveTheme() === 'dark' ? 'light' : 'dark');
}

export function refreshThemeIcon() {
  document.querySelectorAll('[data-action="cycle-theme"] i').forEach((icon) => {
    icon.className = effectiveTheme() === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
  });
}
