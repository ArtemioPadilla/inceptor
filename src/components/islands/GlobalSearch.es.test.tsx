// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobalSearchInner } from './GlobalSearch';

// The search button spoke Spanish on /es/ and the dialog it opened did not (#517).

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  document.documentElement.lang = '';
});

const go = vi.fn();
const open = async (lang: string) => {
  vi.stubEnv('DEV', false);
  document.documentElement.lang = lang;
  const search = vi.fn(async () => ({ results: [] }));
  const user = userEvent.setup();
  render(<GlobalSearchInner loadIndex={async () => ({ search })} go={go} />);
  await user.click(screen.getByRole('button', { name: lang === 'es' ? /^buscar/i : /^search/i }));
  return user;
};

describe('the search on /es/', () => {
  it('speaks Spanish: field, commands, notes and the way out of nothing', async () => {
    const user = await open('es');
    const box = await screen.findByRole('textbox', { name: 'Buscar comandos' });
    expect(box.getAttribute('placeholder')).toBe('Busca páginas o escribe un comando…');
    const commands = screen.getByRole('list', { name: 'Comandos' });
    expect(within(commands).getByText('Inicio')).toBeTruthy();
    expect(within(commands).getByText('Galería')).toBeTruthy();
    await user.type(box, 'z');
    expect(
      await screen.findByText('Escribe una letra más para buscar en las páginas.'),
    ).toBeTruthy();
    await user.type(box, 'qx');
    expect(await screen.findByText(/No hay resultados para “zqx”/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Borrar la búsqueda' })).toBeTruthy();
  });

  it.each([
    [/^Galería/, '/es/gallery/'],
    [/^Docs/, '/es/docs/'],
    [/^Demos/, '/demos/'],
  ])('%s takes you where the header of /es/ does', async (name, url) => {
    go.mockClear();
    const user = await open('es');
    const commands = await screen.findByRole('list', { name: 'Comandos' });
    await user.click(within(commands).getByRole('button', { name }));
    expect(go).toHaveBeenCalledWith(url);
  });

  it('stays in English elsewhere', async () => {
    await open('en');
    expect(await screen.findByRole('textbox', { name: 'Search commands' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Commands' })).toBeTruthy();
  });
});

// The page search on /es/ covers the Spanish pages only, and said "no results" for
// words that the English docs have (#524).
describe('no results on /es/', () => {
  const nothing = async (lang: string, search = async () => ({ results: [] })) => {
    vi.stubEnv('DEV', false);
    document.documentElement.lang = lang;
    const user = userEvent.setup();
    render(<GlobalSearchInner loadIndex={async () => ({ search })} go={go} />);
    await user.click(screen.getByRole('button', { name: lang === 'es' ? /^buscar/i : /^search/i }));
    await user.type(await screen.findByRole('textbox'), 'theming');
    return user;
  };
  const english = () => screen.queryByRole('button', { name: 'Ver la documentación en inglés' });

  it('says only the Spanish pages were searched and offers the English ones', async () => {
    go.mockClear();
    const user = await nothing('es');
    expect(
      await screen.findByText(/No hay resultados para “theming” en las páginas en español/),
    ).toBeTruthy();
    await user.click(english()!);
    expect(go).toHaveBeenCalledWith('/docs/');
  });

  it('does not offer it when the search could not look', async () => {
    await nothing('es', async () => {
      throw new Error('offline');
    });
    expect(await screen.findByText(/no se pudo buscar en las páginas/i)).toBeTruthy();
    expect(english()).toBeNull();
  });

  it('does not offer it in English', async () => {
    await nothing('en');
    expect(await screen.findByText(/No results for “theming”\./)).toBeTruthy();
    expect(english()).toBeNull();
  });
});
