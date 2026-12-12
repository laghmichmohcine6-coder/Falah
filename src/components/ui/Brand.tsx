import { useTranslation } from 'react-i18next';

export function Symbol({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 56"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 49V24L24 7l17 17v25M15 49V28l9-9 9 9v21M24 33v16"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path d="M20 49h8" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  );
}
export function Brand() {
  const { t, i18n } = useTranslation();
  return (
    <span className="brand">
      <Symbol />
      <span className="brand-word">{t('brand.name')}</span>
      <span className="brand-divider" />
      <span
        className="brand-bilingual"
        lang={i18n.language === 'ar' ? 'en' : 'ar'}
        dir={i18n.language === 'ar' ? 'ltr' : 'rtl'}
      >
        {i18n.language === 'ar' ? 'FALAH' : 'فلاح'}
      </span>
    </span>
  );
}
