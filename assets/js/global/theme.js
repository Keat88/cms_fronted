
import { getData, saveData, THEME_STORAGE_KEY } from '../data/storage.js';

const validThemes = ['light', 'dark', 'auto'];
const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readTheme() {
  const stored = getData(THEME_STORAGE_KEY, 'light');
  return validThemes.includes(stored) ? stored : 'light';
}

let currentTheme = readTheme();

function effectiveTheme() {
  if (currentTheme === 'auto') return darkQuery && darkQuery.matches ? 'dark' : 'light';
  return currentTheme;
}

function applyTheme() {
  document.documentElement.setAttribute('data-bs-theme', effectiveTheme());
  refreshThemeIcon();
  window.dispatchEvent(new CustomEvent('app:themechange', {
    detail: { theme: currentTheme, effective: effectiveTheme() },
  }));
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
  if (!validThemes.includes(theme)) return currentTheme;
  currentTheme = theme;
  saveData(THEME_STORAGE_KEY, theme);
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
