import { useTranslation } from 'react-i18next';
export default function InfoPage({
  page,
}: {
  page: 'about' | 'principles' | 'privacy' | 'accessibility' | 'contact';
}) {
  const { t } = useTranslation();
  const paragraphs = t(`info.${page}.paragraphs`, {
    returnObjects: true,
  }) as string[];
  return (
    <article className="content-page shell prose-page">
      <p className="eyebrow">{t('brand.name')}</p>
      <h1>{t(`info.${page}.title`)}</h1>
      <p className="page-lead">{t(`info.${page}.intro`)}</p>
      <div className="prose">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
