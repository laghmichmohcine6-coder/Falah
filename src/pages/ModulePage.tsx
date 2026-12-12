import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { modules } from '../features/modules';
import NotFoundPage from './NotFoundPage';
import { Breadcrumb, Notice, Status } from '../components/ui/Foundations';
import {
  AssistantPreview,
  AssistantStateGallery,
} from '../components/assistant/AssistantPreview';

export default function ModulePage() {
  const { slug } = useParams();
  const module = modules.find((item) => item.id === slug);
  const { t } = useTranslation();
  if (!module) return <NotFoundPage />;
  const gates = t('preview.gates', { returnObjects: true }) as string[];
  const capabilities = t('assistant.capabilities', {
    returnObjects: true,
  }) as string[];
  return (
    <article
      className={`content-page shell ${module.id === 'knowledge-assistant' ? 'assistant-page' : ''}`}
    >
      <Breadcrumb current={t(`modules.${module.id}.title`)} />
      <p className="eyebrow">{t('preview.eyebrow')}</p>
      <module.icon size={44} strokeWidth={1.2} className="page-icon" />
      <h1>{t(`modules.${module.id}.title`)}</h1>
      <p className="page-lead">{t(`modules.${module.id}.description`)}</p>
      <Status>{t('preview.status')}</Status>
      {module.id === 'knowledge-assistant' && (
        <div className="assistant-workspace">
          <AssistantPreview />
          <div className="assistant-context">
            <Notice title={t('chat.important')}>
              <p>{t('assistant.boundary')}</p>
              <p>{t('assistant.disclaimer')}</p>
            </Notice>
            <h2>{t('assistant.source')}</h2>
            <p>{t('assistant.sourceText')}</p>
            <AssistantStateGallery />
          </div>
        </div>
      )}
      <div className="preview-panel">
        <h2>{t('preview.title')}</h2>
        <p>{t(`modules.${module.id}.detail`)}</p>
        <p>{t('preview.description')}</p>
        {module.id === 'knowledge-assistant' && (
          <p className="assistant-disclaimer">
            {t('assistant.coming')} {t('assistant.disclaimer')}
          </p>
        )}
      </div>
      {module.id === 'knowledge-assistant' && (
        <section className="assistant-capabilities">
          <h2>{t('assistant.capabilitiesTitle')}</h2>
          <p>{t('assistant.boundary')}</p>
          <ul className="gate-list">
            {capabilities.map((capability) => (
              <li key={capability}>{capability}</li>
            ))}
          </ul>
        </section>
      )}
      <h2>{t('preview.next')}</h2>
      <ul className="gate-list">
        {gates.map((gate) => (
          <li key={gate}>{gate}</li>
        ))}
      </ul>
      <div className="button-group">
        <Link className="button primary" to="/">
          {t('preview.home')}
        </Link>
        <Link className="button secondary" to="/#journeys">
          {t('preview.browse')}
        </Link>
      </div>
    </article>
  );
}
