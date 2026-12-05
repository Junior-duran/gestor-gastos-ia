import '@testing-library/jest-dom';
import { afterEach } from 'vitest';

// Node 25+ define un localStorage global que, sin configurar, vale undefined y oculta
// el de jsdom. En ese caso se usa un almacenamiento en memoria equivalente.
if (typeof globalThis.localStorage?.getItem !== 'function') {
  const store = new Map();
  const memoryStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage });
}

afterEach(() => {
  localStorage.clear();
});
