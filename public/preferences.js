// Applied before first paint; no network, cookies, or tracking.
(function () {
  var theme, language;
  try {
    theme = localStorage.getItem('falah.theme');
    language = localStorage.getItem('falah.language');
  } catch {
    /* Storage is optional. */
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  if (language !== 'ar' && language !== 'en') {
    language = navigator.language.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
})();
