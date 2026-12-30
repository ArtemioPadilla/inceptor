// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NewsletterForm from './NewsletterForm';
import { NewsletterSchema } from '@/schemas/contact';

async function subscribe(email = 'ada@example.com', form = <NewsletterForm />) {
  const user = userEvent.setup();
  render(form);
  await user.type(screen.getByLabelText(/email/i), email);
  await user.click(screen.getByRole('button', { name: /subscribe/i }));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('NewsletterForm — validation', () => {
  it('shows a validation message and does not subscribe when the email is malformed', async () => {
    await subscribe('not-an-email');
    // Without `noValidate`, the browser's native constraint validation for
    // type="email" blocks the submit event before react-hook-form/zod ever
    // run, so this FormMessage never renders — reproducing the bug.
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(screen.queryByText(/subscribed/i)).not.toBeInTheDocument();
  });
});

describe('NewsletterForm — what it says after subscribing', () => {
  it('with no endpoint, says nothing was sent, keeps the address and does not log it', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await subscribe();
    expect(await screen.findByRole('alert')).toHaveTextContent(/nothing was sent/i);
    expect(screen.queryByText(/subscribed/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveValue('ada@example.com');
    expect(JSON.stringify(log.mock.calls)).not.toContain('ada@example.com');
  });

  it('when the server fails, says so instead of staying silent', async () => {
    vi.stubEnv('PUBLIC_NEWSLETTER_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
    await subscribe();
    expect(await screen.findByRole('alert')).toHaveTextContent(/not sent/i);
  });

  it('confirms only when the server accepted it', async () => {
    vi.stubEnv('PUBLIC_NEWSLETTER_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    await subscribe();
    expect(await screen.findByText(/subscribed/i)).toBeInTheDocument();
  });
});

describe('NewsletterForm — with the bundled backend (#516)', () => {
  it('sends what the server asks for, so the subscription is accepted', async () => {
    vi.stubEnv('PUBLIC_API_BASE', 'https://api.example');
    // `@/lib/api` reads the base once, when it is loaded.
    vi.resetModules();
    const { default: Form } = await import('./NewsletterForm');
    // Refuses what server-node and server-flask refuse: the same schema.
    const server = vi.fn(async (_url: string, init: RequestInit) => {
      const ok = NewsletterSchema.safeParse(JSON.parse(String(init.body))).success;
      return new Response('{}', { status: ok ? 200 : 400 });
    });
    vi.stubGlobal('fetch', server);
    await subscribe('ada@example.com', <Form />);
    expect(await screen.findByText(/subscribed/i)).toBeInTheDocument();
    expect(server.mock.calls[0]![0]).toBe('https://api.example/api/newsletter');
  });
});
