import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Brand } from '../ui/Brand';
import { LanguageSelector } from '../ui/LanguageSelector';
import { useTheme } from '../../hooks/useTheme';

const navigation = [
  ['home', '/'],
  ['discover', '/discover-islam'],
  ['learn', '/#explore'],
  ['life', '/#daily-life'],
  ['assistant', '/knowledge-assistant'],
  ['about', '/about'],
] as const;

export function Header() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const location = useLocation();
  function closeMenu() {
    setOpen(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (
        !panel.current?.contains(event.target as Node) &&
        !trigger.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    const media = matchMedia('(min-width: 1150px)');
    const resize = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener('change', resize);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      media.removeEventListener('change', resize);
    };
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main">
        {t('nav.skip')}
      </a>
      <header className="site-header">
        <div className="header-inner shell">
          <Link
            to="/"
            className="brand-link"
            aria-label={t('nav.home')}
            onClick={() => setOpen(false)}
          >
            <Brand />
          </Link>
          <nav
            id="main-navigation"
            aria-label={t('nav.main')}
            className={`main-nav ${open ? 'is-open' : ''}`}
            ref={panel}
          >
            {navigation.map(([key, path]) => {
              const sectionActive =
                location.pathname === '/' && location.hash === path.slice(1);
              const onClick = () => {
                if (open) closeMenu();
              };
              return path.includes('#') ? (
                <Link
                  key={key}
                  to={path}
                  onClick={onClick}
                  className={sectionActive ? 'active' : ''}
                  aria-current={sectionActive ? 'location' : undefined}
                >
                  {t(`nav.${key}`)}
                </Link>
              ) : (
                <NavLink
                  key={key}
                  to={path}
                  end={path === '/'}
                  onClick={onClick}
                  aria-current={
                    path === '/' && location.hash ? false : undefined
                  }
                  className={({ isActive }) =>
                    isActive && !(path === '/' && location.hash) ? 'active' : ''
                  }
                >
                  {t(`nav.${key}`)}
                </NavLink>
              );
            })}
          </nav>
          <div className="header-controls">
            <LanguageSelector />
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label={t(theme === 'light' ? 'nav.dark' : 'nav.light')}
            >
              {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <button
              ref={trigger}
              className="icon-button menu-toggle"
              aria-expanded={open}
              aria-controls="main-navigation"
              aria-label={t(open ? 'nav.close' : 'nav.menu')}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
