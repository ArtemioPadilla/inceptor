import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitForm } from './submit-form';

const answer = (status: number) => vi.fn().mockResolvedValue(new Response('{}', { status }));
afterEach(() => vi.unstubAllGlobals());

describe('submitForm: null means the server accepted it, anything else is what to tell the person', () => {
  it('sends JSON and reports success only on a 2xx', async () => {
    const fetch = answer(200);
    vi.stubGlobal('fetch', fetch);
    expect(await submitForm('https://x.example/f', { email: 'ada@example.com' })).toBeNull();
    expect(fetch.mock.calls[0]?.[0]).toBe('https://x.example/f');
    expect(JSON.parse(fetch.mock.calls[0]?.[1].body)).toEqual({ email: 'ada@example.com' });
  });

  it.each([400, 500, 503])('%i: says it was not sent', async (status) => {
    vi.stubGlobal('fetch', answer(status));
    expect(await submitForm('https://x.example/f', {})).toMatch(/not sent/i);
  });

  it('with nowhere to send it, says so and calls nothing', async () => {
    const fetch = answer(200);
    vi.stubGlobal('fetch', fetch);
    expect(await submitForm('', {})).toMatch(/not connected.*nothing was sent/i);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('when the network fails, suggests checking the connection', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const message = await submitForm('https://x.example/f', {});
    expect(message).toMatch(/connection/i);
    expect(message).not.toMatch(/Failed to fetch/);
  });

  it('gives up on a server that never answers, and does not claim to know if it arrived', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_, reject) =>
            init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
          ),
      ),
    );
    expect(await submitForm('https://x.example/f', {}, 10)).toMatch(/no answer.*may or may not/i);
  });
});
