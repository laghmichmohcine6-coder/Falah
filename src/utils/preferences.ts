export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(`falah.${key}`);
  } catch {
    return null;
  }
}
export function savePreference(key: string, value: string): void {
  try {
    localStorage.setItem(`falah.${key}`, value);
  } catch {
    /* Optional browser storage. */
  }
}
export function initialLanguage(): 'en' | 'ar' {
  const saved = readPreference('language');
  if (saved === 'en' || saved === 'ar') return saved;
  return navigator.language.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}
