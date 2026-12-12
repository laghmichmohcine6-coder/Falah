import { beforeEach, describe, expect, it } from 'vitest';
import { StrictMode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../src/app/App';
import i18n from '../src/i18n';
import en from '../src/i18n/locales/en/translation.json';
import ar from '../src/i18n/locales/ar/translation.json';
import { initialLanguage } from '../src/utils/preferences';
import { modules } from '../src/features/modules';

function renderRoute(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
});

describe('foundation and localization', () => {
  it('renders every homepage section and no operational assistant', () => {
    renderRoute();
    expect(
      screen.getByRole('heading', { level: 1, name: en.hero.title }),
    ).toBeInTheDocument();
    for (const title of [
      en.journey.title,
      en.explore.title,
      en.action.title,
      en.assistant.title,
      en.purpose.title,
      en.invitation.title,
    ])
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(en.assistant.coming)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
  it('switches to Arabic, updates lang and RTL, translates metadata, and persists', async () => {
    const user = userEvent.setup();
    renderRoute();
    await user.click(screen.getAllByRole('button', { name: 'العربية' })[0]);
    expect(
      screen.getByRole('heading', { level: 1, name: ar.hero.title }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(document.documentElement).toHaveAttribute('lang', 'ar');
    expect(localStorage.getItem('falah.language')).toBe('ar');
    expect(initialLanguage()).toBe('ar');
    expect(document.title).toBe(ar.meta.home);
    await user.click(screen.getAllByRole('button', { name: 'English' })[0]);
    expect(document.documentElement).toHaveAttribute('dir', 'ltr');
    expect(document.documentElement).toHaveAttribute('lang', 'en');
    expect(localStorage.getItem('falah.language')).toBe('en');
  });
  it('uses browser Arabic only without a stored valid preference', () => {
    const previous = Object.getOwnPropertyDescriptor(navigator, 'language');
    Object.defineProperty(navigator, 'language', {
      value: 'ar-MA',
      configurable: true,
    });
    localStorage.clear();
    expect(initialLanguage()).toBe('ar');
    localStorage.setItem('falah.language', 'en');
    expect(initialLanguage()).toBe('en');
    localStorage.setItem('falah.language', 'fr');
    expect(initialLanguage()).toBe('ar');
    Object.defineProperty(navigator, 'language', {
      value: 'es',
      configurable: true,
    });
    expect(initialLanguage()).toBe('en');
    if (previous) Object.defineProperty(navigator, 'language', previous);
    else Reflect.deleteProperty(navigator, 'language');
  });
  it('has identical translation keys, array lengths, and no empty strings', () => {
    function flatten(value: unknown, path = ''): Record<string, string> {
      if (typeof value === 'string') return { [path]: value };
      return Object.assign(
        {},
        ...Object.entries(value as Record<string, unknown>).map(
          ([key, child]) => flatten(child, `${path}.${key}`),
        ),
      );
    }
    const english = flatten(en);
    const arabic = flatten(ar);
    expect(Object.keys(arabic).sort()).toEqual(Object.keys(english).sort());
    expect(
      Object.values(english).every((value) => value.trim().length > 0),
    ).toBe(true);
    expect(
      Object.values(arabic).every((value) => value.trim().length > 0),
    ).toBe(true);
  });
  it('preserves selected theme across remounts and routes', async () => {
    const user = userEvent.setup();
    const view = renderRoute();
    await user.click(screen.getByRole('button', { name: en.nav.dark }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('falah.theme')).toBe('dark');
    view.unmount();
    renderRoute('/about');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    await user.click(screen.getByRole('button', { name: en.nav.light }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
});

describe('navigation and access', () => {
  it('does not steal focus on an initial Strict Mode render', () => {
    render(
      <StrictMode>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </StrictMode>,
    );
    expect(screen.getByRole('main')).not.toHaveFocus();
  });
  it('opens mobile navigation, focuses first link, closes on Escape and restores focus', async () => {
    const user = userEvent.setup();
    renderRoute();
    const trigger = screen.getByRole('button', { name: en.nav.menu });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const navigation = screen.getByRole('navigation', { name: en.nav.main });
    expect(
      within(navigation).getByRole('link', { name: en.nav.home }),
    ).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });
  it('navigates to a module and gives the new route keyboard focus', async () => {
    const user = userEvent.setup();
    renderRoute();
    await user.click(screen.getAllByRole('link', { name: en.nav.discover })[0]);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: en.modules['discover-islam'].title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(en.preview.status)).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });
  it.each(modules.map((module) => module.id))(
    'renders the %s preview in both languages',
    async (id) => {
      renderRoute(`/${id}`);
      expect(
        screen.getByRole('heading', { level: 1, name: en.modules[id].title }),
      ).toBeInTheDocument();
      expect(screen.getByText(en.preview.status)).toBeInTheDocument();
      const user = userEvent.setup();
      await user.click(screen.getAllByRole('button', { name: 'العربية' })[0]);
      expect(
        screen.getByRole('heading', { level: 1, name: ar.modules[id].title }),
      ).toBeInTheDocument();
      expect(screen.getByText(ar.preview.status)).toBeInTheDocument();
    },
  );
  it('renders localized not-found content and a usable return link', async () => {
    renderRoute('/missing/nested');
    expect(
      screen.getByRole('heading', { name: en.notFound.title }),
    ).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'العربية' })[0]);
    expect(
      screen.getByRole('heading', { name: ar.notFound.title }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: ar.notFound.home }));
    expect(
      screen.getByRole('heading', { level: 1, name: ar.hero.title }),
    ).toBeInTheDocument();
  });
  it('shows the exact personal supplication only on the homepage', async () => {
    const user = userEvent.setup();
    renderRoute();
    expect(screen.getByText(en.supplication.text)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'العربية' })[0]);
    expect(
      screen.getByText(
        'اللهم اغفر لنا ولوالدينا، وتقبّل منا هذا العمل، واجعله علماً نافعاً وأجراً لا ينقطع.',
      ),
    ).toBeInTheDocument();
    await user.click(screen.getAllByRole('link', { name: ar.nav.about })[0]);
    expect(screen.queryByText(ar.supplication.text)).not.toBeInTheDocument();
  });
  it('all homepage links resolve to sections or implemented routes', () => {
    renderRoute();
    const paths = [
      '/',
      '/about',
      '/privacy',
      '/principles',
      '/contact',
      '/accessibility',
      ...modules.map((module) => `/${module.id}`),
    ];
    for (const link of screen.getAllByRole('link')) {
      const href = link.getAttribute('href')!;
      expect(href).toBeTruthy();
      const [path, hash] = href.split('#');
      if (path) expect(paths).toContain(path);
      if (hash) expect(document.getElementById(hash)).not.toBeNull();
    }
  });
});
