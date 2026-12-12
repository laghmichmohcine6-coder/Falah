import { useTranslation } from 'react-i18next';

export function LanguageSelector() {
  const { i18n, t } = useTranslation();
  return (
    <div
      className="language-selector"
      role="group"
      aria-label={t('nav.language')}
      dir="ltr"
    >
      <button
        lang="en"
        aria-pressed={i18n.language === 'en'}
        onClick={() => void i18n.changeLanguage('en')}
      >
        English
      </button>
      <span aria-hidden="true">/</span>
      <button
        lang="ar"
        aria-pressed={i18n.language === 'ar'}
        onClick={() => void i18n.changeLanguage('ar')}
      >
        العربية
      </button>
    </div>
  );
}
