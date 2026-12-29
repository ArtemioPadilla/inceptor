// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ContactForm from './ContactForm';
import LoginForm from './LoginForm';
import NewsletterForm from './NewsletterForm';
import ShowcaseFieldType from './ShowcaseFieldType';
import ShowcaseForm from './ShowcaseForm';

/**
 * A form is in the HTML before its script runs. Sent then, the browser puts what was
 * written, a password too, in the address of the page (#505).
 */
const FORMS: [string, ReactElement][] = [
  ['ContactForm', <ContactForm />],
  ['NewsletterForm', <NewsletterForm />],
  ['LoginForm', <LoginForm />],
  ['ShowcaseForm', <ShowcaseForm />],
  ['ShowcaseFieldType', <ShowcaseFieldType />],
];

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe.each(FORMS)('%s', (_, form) => {
  it('cannot be sent until its script is ready, and says why', async () => {
    document.body.innerHTML = `<div id="root">${renderToString(form)}</div>`;
    const submit = document.querySelector<HTMLButtonElement>('form [type="submit"]')!;
    // A disabled submit button also stops Enter in a field.
    expect(submit.disabled).toBe(true);
    expect(document.querySelector('form noscript')?.textContent).toMatch(/JavaScript/);
    // With JavaScript on and the script blocked, this is what is left to say it.
    expect(screen.getByText(/form is not ready/)).toBeInTheDocument();
    // Some browsers bring the button back as it was before a reload.
    expect(submit.form?.method).toBe('post');

    const host = document.getElementById('root')!;
    const complain = vi.spyOn(console, 'error');
    const repaired: string[] = [];
    await act(async () => {
      root = hydrateRoot(host, form, {
        onRecoverableError: (error) => repaired.push(String(error)),
      });
    });
    expect(document.querySelector('form [type="submit"]')).toBeEnabled();
    expect(screen.queryByText(/form is not ready/)).not.toBeInTheDocument();
    expect(complain).not.toHaveBeenCalled();
    // renderToString cannot wait for what loads late, like the calendar in ShowcaseFieldType.
    expect(repaired.filter((e) => !e.includes('does not support Suspense'))).toEqual([]);
  });
});

describe('after sending', () => {
  const sent = () => screen.getByRole('status');

  it('the contact form announces it and keeps the focus', async () => {
    vi.stubEnv('PUBLIC_CONTACT_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText(/name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/message/i), 'This is a long enough message.');
    await user.click(screen.getByRole('button', { name: /send/i }));
    await vi.waitFor(() => expect(sent()).toHaveTextContent(/on its way/));
    expect(sent()).toHaveFocus();
  });

  it('the newsletter form does too', async () => {
    vi.stubEnv('PUBLIC_NEWSLETTER_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    const user = userEvent.setup();
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com{Enter}');
    await vi.waitFor(() => expect(sent()).toHaveTextContent(/subscribed/i));
    expect(sent()).toHaveFocus();
  });

  it('leaves the focus with somebody who is already writing somewhere else', async () => {
    vi.stubEnv('PUBLIC_NEWSLETTER_ENDPOINT', 'https://x.example/f');
    let answer: (r: Response) => void = () => {};
    vi.stubGlobal('fetch', () => new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(
      <>
        <NewsletterForm />
        <input aria-label="Elsewhere" />
      </>,
    );
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com{Enter}');
    await user.type(screen.getByLabelText('Elsewhere'), 'Hello');
    answer(new Response('{}'));
    await vi.waitFor(() => expect(sent()).toHaveTextContent(/subscribed/i));
    expect(screen.getByLabelText('Elsewhere')).toHaveFocus();
  });

  it('the login form does too', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'long enough password{Enter}');
    await vi.waitFor(() => expect(sent()).toHaveTextContent(/nobody was signed in/));
    expect(sent()).toHaveFocus();
  });
});

it('every island sends its form with FormSubmit, which waits for the script', () => {
  const dir = join(process.cwd(), 'src/components/islands');
  const plain = readdirSync(dir)
    .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
    .filter((f) => {
      const source = readFileSync(join(dir, f), 'utf8');
      return source.includes('<form') && !source.includes('<FormSubmit');
    });
  expect(plain).toEqual([]);
});
