import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Brand } from '../ui/Brand';
import { LanguageSelector } from '../ui/LanguageSelector';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" aria-label={t('nav.home')}>
              <Brand />
            </Link>
            <p>{t('brand.mission')}</p>
            <span className="fine-text">{t('footer.independent')}</span>
          </div>
          <nav aria-label={t('nav.footer')} className="footer-nav">
            <p className="footer-heading">{t('footer.explore')}</p>
            <Link to="/discover-islam">{t('nav.discover')}</Link>
            <Link to="/#explore">{t('nav.learn')}</Link>
            <Link to="/knowledge-assistant">{t('nav.assistant')}</Link>
            <Link to="/about">{t('nav.about')}</Link>
          </nav>
          <nav aria-label={t('footer.principles')} className="footer-nav">
            <p className="footer-heading">{t('system.care')}</p>
            <Link to="/principles">{t('footer.principles')}</Link>
            <Link to="/privacy">{t('footer.privacy')}</Link>
            <Link to="/accessibility">{t('footer.accessibility')}</Link>
            <Link to="/contact">{t('footer.contact')}</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>{t('footer.phase')}</p>
          <LanguageSelector />
        </div>
      </div>
    </footer>
  );
}
