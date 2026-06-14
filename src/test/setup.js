import '@testing-library/jest-dom';

/**
 * localStorage mock for test environment.
 * Provides getItem, setItem, clear, and removeItem with an in-memory store.
 */
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = String(value); },
    clear: () => { store = {}; },
    removeItem: (key) => { delete store[key]; },
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });
