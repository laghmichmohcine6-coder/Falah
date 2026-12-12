import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { modules } from '../../features/modules';

type Module = (typeof modules)[number];
type Journey = Extract<Module, { journey: string }>;

export function PathwayCard({
  module,
  featured = false,
}: {
  module: Journey;
  featured?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Link
      to={`/${module.id}`}
      className={`journey-link ${featured ? 'journey-featured' : ''}`}
    >
      <module.icon
        className="journey-icon"
        size={27}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <div>
        <h3>{t(`journey.${module.journey}`)}</h3>
        <p>{t(`modules.${module.id}.description`)}</p>
      </div>
      <span className="journey-cta">
        {t('journey.preview')}
        <span aria-hidden="true"> +</span>
      </span>
      {featured && <div className="journey-geometry" aria-hidden="true" />}
    </Link>
  );
}

export function ModuleCard({ module }: { module: Module }) {
  const { t } = useTranslation();
  return (
    <Link
      id={module.id === 'lawful-livelihood' ? 'daily-life' : undefined}
      className="module-row"
      to={`/${module.id}`}
    >
      <module.icon size={24} strokeWidth={1.5} aria-hidden="true" />
      <div>
        <h4>{t(`modules.${module.id}.title`)}</h4>
        <p>{t(`modules.${module.id}.description`)}</p>
      </div>
      <span className="module-state">{t('explore.status')}</span>
    </Link>
  );
}
