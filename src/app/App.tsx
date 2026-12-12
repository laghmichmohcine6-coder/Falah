import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import HomePage from '../pages/HomePage';
import ModulePage from '../pages/ModulePage';
import InfoPage from '../pages/InfoPage';
import NotFoundPage from '../pages/NotFoundPage';
import { modules } from '../features/modules';

export default function App() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const previousRoute = useRef(`${location.pathname}${location.hash}`);
  useEffect(() => {
    const slug = location.pathname.slice(1);
    const module = modules.find((item) => item.id === slug);
    const info = [
      'about',
      'principles',
      'privacy',
      'accessibility',
      'contact',
    ].includes(slug);
    const title =
      location.pathname === '/'
        ? t('meta.home')
        : module
          ? `${t(`modules.${slug}.title`)} · ${t('meta.preview')} | ${t('brand.name')}`
          : info
            ? `${t(`info.${slug}.title`)} | ${t('brand.name')}`
            : `${t('meta.notFound')} | ${t('brand.name')}`;
    const description = module
      ? `${t('preview.status')}. ${t(`modules.${slug}.description`)}`
      : info
        ? t(`info.${slug}.intro`)
        : t('meta.description');
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', description);
  }, [location.pathname, i18n.language, t]);
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    const currentRoute = `${location.pathname}${location.hash}`;
    if (previousRoute.current !== currentRoute)
      document.getElementById('main')?.focus({ preventScroll: true });
    previousRoute.current = currentRoute;
  }, [location.pathname, location.hash]);
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {(
            [
              'about',
              'principles',
              'privacy',
              'accessibility',
              'contact',
            ] as const
          ).map((page) => (
            <Route
              key={page}
              path={`/${page}`}
              element={<InfoPage page={page} />}
            />
          ))}
          <Route path="/:slug" element={<ModulePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
