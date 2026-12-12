import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

export function Status({ children }: { children: ReactNode }) {
  return <span className="status-label">{children}</span>;
}

export function Breadcrumb({ current }: { current: string }) {
  const { t } = useTranslation();
  return (
    <nav className="breadcrumb" aria-label={t('system.breadcrumb')}>
      <Link to="/">{t('nav.home')}</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}

export function Notice({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <aside className="notice">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}
