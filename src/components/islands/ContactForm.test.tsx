// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from './ContactForm';

const MESSAGE = 'This is a long enough message.';

async function fillAndSend(email = 'ada@example.com') {
  const user = userEvent.setup();
  render(<ContactForm />);
  await user.type(screen.getByLabelText(/name/i), 'Ada Lovelace');
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/message/i), MESSAGE);
  await user.click(screen.getByRole('button', { name: /send/i }));
}
const success = () => screen.queryByText(/message is on its way/i);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ContactForm — validation', () => {
  it('shows a validation message and does not submit when the email is malformed', async () => {
    await fillAndSend('not-an-email');
    // Without `noValidate`, the browser's native constraint validation for
    // type="email" blocks the submit event before react-hook-form/zod ever
    // run, so this FormMessage never renders — reproducing the bug.
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(success()).not.toBeInTheDocument();
  });
});

describe('ContactForm — what it says after sending', () => {
  it('with no endpoint, says nothing was sent, keeps the text and logs none of it', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await fillAndSend();
    expect(await screen.findByRole('alert')).toHaveTextContent(/nothing was sent/i);
    expect(success()).not.toBeInTheDocument();
    expect(screen.getByLabelText(/message/i)).toHaveValue(MESSAGE);
    expect(JSON.stringify(log.mock.calls)).not.toContain('ada@example.com');
  });

  it('when the server fails, shows it, keeps the text and lets the person try again', async () => {
    vi.stubEnv('PUBLIC_CONTACT_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
    await fillAndSend();
    expect(await screen.findByRole('alert')).toHaveTextContent(/not sent/i);
    expect(screen.getByLabelText(/message/i)).toHaveValue(MESSAGE);
    expect(screen.getByRole('button', { name: /send/i })).toBeEnabled();
  });

  it('thanks the person only when the server accepted it', async () => {
    vi.stubEnv('PUBLIC_CONTACT_ENDPOINT', 'https://x.example/f');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    await fillAndSend();
    expect(await screen.findByText(/message is on its way/i)).toBeInTheDocument();
  });
});
