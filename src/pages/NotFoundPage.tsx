import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Symbol } from '../components/ui/Brand';
export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="content-page shell not-found">
      <Symbol />
      <p className="eyebrow">404</p>
      <h1>{t('notFound.title')}</h1>
      <p className="page-lead">{t('notFound.description')}</p>
      <Link className="button primary" to="/">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
