import { beforeEach, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../src/app/App';
import i18n from '../src/i18n';
import en from '../src/i18n/locales/en/translation.json';
import ar from '../src/i18n/locales/ar/translation.json';
import { learningGroups, modules } from '../src/features/modules';

beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
});
function renderRoute(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

it('groups all eleven modules exactly once and preserves the nine pathway destinations', () => {
  const ids = learningGroups.flatMap((group) => group.modules);
  expect(ids).toHaveLength(11);
  expect(new Set(ids).size).toBe(11);
  expect([...ids].sort()).toEqual(modules.map((module) => module.id).sort());
  renderRoute();
  const journeys = screen.getByRole('region', { name: en.journey.title });
  const links = within(journeys).getAllByRole('link');
  expect(links).toHaveLength(9);
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '/discover-islam',
    '/new-muslims',
    '/salah',
    '/self-improvement',
    '/quran',
    '/character',
    '/hope',
    '/beneficial-knowledge',
    '/helping-others',
  ]);
});

it.each(['en', 'ar'] as const)(
  'keeps the %s assistant honest, noninteractive, and unable to collect text',
  async (language) => {
    await i18n.changeLanguage(language);
    const copy = language === 'ar' ? ar : en;
    renderRoute('/knowledge-assistant');
    expect(screen.getByText(copy.chat.responsePlaceholder)).toBeVisible();
    expect(screen.getByText(copy.chat.sourceBody)).toBeVisible();
    expect(screen.getByText(copy.chat.noCollection)).toBeVisible();
    expect(
      screen.getByRole('button', { name: copy.chat.sendDisabled }),
    ).toBeDisabled();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(
      document.querySelector('form, input, textarea, [contenteditable="true"]'),
    ).toBeNull();
    const questions = screen.getByText(copy.chat.questionsLabel).parentElement!;
    expect(within(questions).getAllByRole('listitem')).toHaveLength(5);
    expect(within(questions).queryByRole('button')).not.toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: copy.system.breadcrumb }),
    ).toBeVisible();
    const user = userEvent.setup();
    await user.click(screen.getByText(copy.chat.statesLabel));
    for (const state of Object.values(copy.chat.states))
      expect(screen.getByText(state.title)).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  },
);

it('marks only the selected learning section active in header navigation', () => {
  renderRoute('/#explore');
  const nav = screen.getByRole('navigation', { name: en.nav.main });
  expect(within(nav).getByRole('link', { name: en.nav.learn })).toHaveAttribute(
    'aria-current',
    'location',
  );
  expect(within(nav).getByRole('link', { name: en.nav.home })).toHaveAttribute(
    'aria-current',
    'false',
  );
});

it('closes the mobile disclosure after selecting a destination and leaves route focus on main', async () => {
  renderRoute();
  const user = userEvent.setup();
  const trigger = screen.getByRole('button', { name: en.nav.menu });
  await user.click(trigger);
  const nav = screen.getByRole('navigation', { name: en.nav.main });
  await user.click(within(nav).getByRole('link', { name: en.nav.assistant }));
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('main')).toHaveFocus();
});
