

// Every ponint step work with localStorage , i hope everyone try to understand this ponit 
import { createSeedState, STATE_VERSION } from './seed-data.js';

export const STORAGE_KEY = 'data';
export const THEME_STORAGE_KEY = 'theme';

let fallbackState = null;

// get from local storage
export function getData(key, fallback = null) {
  try {
    const rawValue = localStorage.getItem(key);
    if (rawValue === null) return fallback;
    try {
      return JSON.parse(rawValue);
    } catch (error) {
      return rawValue;
    }
  } catch (error) {
    return fallback;
  }
}

// save to local storage

export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// remove from local storage , like token 

export function removeData(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    return false;
  }
}


// everything must be array object save to session storage , i reducue for fetch data from backend like cache on bakcend 

function isUsableState(state) {
  const isObject = state !== null && typeof state === 'object';
  if (!isObject || state.version !== STATE_VERSION) return false;
  return Boolean(
    Array.isArray(state.users) &&
      Array.isArray(state.categories) &&
      Array.isArray(state.contacts) &&
      Array.isArray(state.notes) &&
      Array.isArray(state.activities) &&
      Array.isArray(state.notifications) &&
      state.settings &&
      state.session,
  );
}



// if ahs token get data from local storage 

export function readState() {
  const stored = getData(STORAGE_KEY);
  if (isUsableState(stored)) return stored;
  if (fallbackState) return fallbackState;

  const freshState = createSeedState();
  fallbackState = freshState;
  writeState(freshState);
  return freshState;
}

export function writeState(state) {
  fallbackState = state;
  return saveData(STORAGE_KEY, state);
}

export function clearAppState() {
  fallbackState = null;
  return removeData(STORAGE_KEY);
}




export function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}



export function delay(ms = 90) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
