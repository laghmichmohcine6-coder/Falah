import { beforeEach, expect, it, vi } from 'vitest';
import {
  initialLanguage,
  readPreference,
  savePreference,
} from '../src/utils/preferences';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
it('handles unavailable browser storage without breaking rendering defaults', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  expect(readPreference('theme')).toBeNull();
  expect(() => savePreference('theme', 'dark')).not.toThrow();
  expect(['en', 'ar']).toContain(initialLanguage());
});
