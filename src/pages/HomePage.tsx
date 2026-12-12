import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { BookOpen, Check, Sprout, HandHeart, Footprints } from 'lucide-react';
import { modules } from '../features/modules';
import { PathwayArt } from '../components/ui/PathwayArt';
import { Symbol } from '../components/ui/Brand';
import { AssistantPreview } from '../components/assistant/AssistantPreview';
import { Status } from '../components/ui/Foundations';
import { PathwayCard, ModuleCard } from '../components/ui/LearningCards';
import { learningGroups } from '../features/modules';

type TextPair = { title: string; text: string };

export default function HomePage() {
  const { t } = useTranslation();
  const steps = t('action.steps', { returnObjects: true }) as TextPair[];
  const principles = t('purpose.principles', {
    returnObjects: true,
  }) as TextPair[];
  const features = t('assistant.features', { returnObjects: true }) as string[];
  const journeyOrder = [
    'discover-islam',
    'new-muslims',
    'salah',
    'self-improvement',
    'quran',
    'character',
    'hope',
    'beneficial-knowledge',
    'helping-others',
  ];
  const stepIcons = [BookOpen, Footprints, Sprout, HandHeart];
  return (
    <>
      <section className="hero shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span />
            {t('hero.eyebrow')}
          </p>
          <h1 id="hero-title">{t('hero.title')}</h1>
          <p className="hero-description">{t('hero.description')}</p>
          <div className="button-group">
            <a className="button primary" href="#journeys">
              {t('hero.primary')}
            </a>
            <Link className="button secondary" to="/discover-islam">
              {t('hero.secondary')}
            </Link>
          </div>
          <p className="hero-note">
            <span className="small-line" />
            {t('hero.note')}
          </p>
        </div>
        <figure className="hero-figure">
          <PathwayArt />
          <figcaption>
            <span className="caption-mark" aria-hidden="true">
              ✧
            </span>
            <span>{t('hero.visual')}</span>
          </figcaption>
        </figure>
      </section>
      <div className="mission-strip">
        <div className="shell">
          <Symbol />
          <p>{t('brand.tagline')}</p>
          <span className="strip-line" aria-hidden="true" />
        </div>
      </div>

      <section
        id="journeys"
        className="journeys section shell"
        aria-labelledby="journeys-title"
      >
        <div className="section-intro">
          <div>
            <p className="eyebrow">{t('journey.eyebrow')}</p>
            <h2 id="journeys-title">{t('journey.title')}</h2>
          </div>
          <p>{t('journey.description')}</p>
        </div>
        <p className="section-notice">
          <Status>{t('explore.status')}</Status>
          {t('journey.planned')}
        </p>
        <div className="journey-grid">
          {modules
            .filter((module) => 'journey' in module)
            .sort(
              (a, b) => journeyOrder.indexOf(a.id) - journeyOrder.indexOf(b.id),
            )
            .map((module, index) => (
              <PathwayCard
                key={module.id}
                module={module}
                featured={index === 0}
              />
            ))}
        </div>
      </section>

      <section
        id="explore"
        className="explore section"
        aria-labelledby="explore-title"
      >
        <div className="shell explore-layout">
          <div className="explore-intro">
            <p className="eyebrow">{t('explore.eyebrow')}</p>
            <h2 id="explore-title">{t('explore.title')}</h2>
            <p>{t('explore.description')}</p>
            <div className="explore-symbol" aria-hidden="true">
              <Symbol />
            </div>
            <p className="fine-text">{t('explore.note')}</p>
          </div>
          <div className="module-list">
            {learningGroups.map((group) => (
              <section
                className="module-group"
                key={group.id}
                aria-labelledby={`group-${group.id}`}
              >
                <h3 id={`group-${group.id}`} className="module-group-title">
                  {t(`learningGroups.${group.id}`)}
                </h3>
                <div className="module-group-grid">
                  {group.modules.map((id) => {
                    const module = modules.find((item) => item.id === id)!;
                    return <ModuleCard key={id} module={module} />;
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section
        className="action-section section"
        aria-labelledby="action-title"
      >
        <div className="shell">
          <div className="action-intro">
            <p className="eyebrow">{t('action.eyebrow')}</p>
            <h2 id="action-title">{t('action.title')}</h2>
            <p>{t('action.description')}</p>
          </div>
          <ol className="action-path">
            {steps.map((step, index) => {
              const Icon = stepIcons[index];
              return (
                <li key={step.title}>
                  <span className="step-icon">
                    <Icon size={30} strokeWidth={1.3} />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              );
            })}
          </ol>
          <p className="action-closing">{t('action.closing')}</p>
        </div>
      </section>

      <section
        id="assistant-preview"
        className="assistant-section section shell"
        aria-labelledby="assistant-title"
      >
        <AssistantPreview compact />
        <div className="assistant-copy">
          <p className="eyebrow">{t('assistant.eyebrow')}</p>
          <h2 id="assistant-title">{t('assistant.title')}</h2>
          <p className="assistant-development">{t('assistant.coming')}</p>
          <p>{t('assistant.description')}</p>
          <ul className="feature-list">
            {features.map((feature) => (
              <li key={feature}>
                <Check size={17} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <p className="assistant-disclaimer">{t('assistant.disclaimer')}</p>
          <Link className="text-link" to="/knowledge-assistant">
            {t('assistant.link')}
            <span aria-hidden="true"> +</span>
          </Link>
        </div>
      </section>

      <section
        className="purpose-section section"
        aria-labelledby="purpose-title"
      >
        <div className="shell">
          <div className="section-intro">
            <div>
              <p className="eyebrow">{t('purpose.eyebrow')}</p>
              <h2 id="purpose-title">{t('purpose.title')}</h2>
            </div>
            <div>
              <p>{t('purpose.description')}</p>
              <Link className="text-link" to="/about">
                {t('purpose.link')}
                <span aria-hidden="true"> +</span>
              </Link>
            </div>
          </div>
          <div className="principles-grid">
            {principles.map((principle) => (
              <div key={principle.title}>
                <span className="principle-mark" aria-hidden="true" />
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="invitation section shell"
        aria-labelledby="invitation-title"
      >
        <div className="invitation-decoration" aria-hidden="true">
          <Symbol />
        </div>
        <p className="eyebrow">{t('invitation.eyebrow')}</p>
        <h2 id="invitation-title">{t('invitation.title')}</h2>
        <p>{t('invitation.description')}</p>
        <a className="button primary" href="#journeys">
          {t('invitation.button')}
        </a>
      </section>
      <aside
        className="supplication shell"
        aria-label={t('supplication.label')}
      >
        <span aria-hidden="true">✧</span>
        <p>{t('supplication.text')}</p>
      </aside>
    </>
  );
}
