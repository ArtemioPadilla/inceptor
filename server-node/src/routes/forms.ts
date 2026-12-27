import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { ContactSchema, NewsletterSchema } from '../schemas';
import { onInvalid } from '../lib/validate';
import { config } from '../config';

export const forms = new Hono();

/** Why a valid submission could not be handed over. The client gets this, not a "yes". */
export class DeliveryError extends Error {
  constructor(
    public status: 502 | 503,
    public code: 'not_configured' | 'delivery_failed',
    message: string,
  ) {
    super(message);
    this.name = 'DeliveryError';
  }
}

/**
 * Hand the submission to the configured downstream, or fail loudly. Logs say
 * what broke, never what the person wrote or the downstream's address, which
 * often carries a key.
 */
async function deliver(forwardUrl: string, kind: string, payload: unknown): Promise<void> {
  if (!forwardUrl) {
    console.warn(`[forms] ${kind} refused: set ${kind.toUpperCase()}_FORWARD_URL`);
    throw new DeliveryError(503, 'not_configured', 'This form is not connected yet.');
  }
  let outcome: string;
  try {
    const res = await fetch(forwardUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return;
    outcome = `answered ${res.status}`;
  } catch (err) {
    outcome = err instanceof Error ? err.name : 'failed';
  }
  console.error(`[forms] ${kind} not delivered: downstream ${outcome}`);
  throw new DeliveryError(502, 'delivery_failed', 'The message could not be delivered.');
}

forms.post('/contact', zValidator('json', ContactSchema, onInvalid), async (c) => {
  const data = c.req.valid('json');
  // Honeypot already enforced by the schema (website must be empty).
  const { website: _hp, ...clean } = data;
  await deliver(config.contactForwardUrl, 'contact', clean);
  return c.json({ ok: true, received: 'contact' });
});

forms.post('/newsletter', zValidator('json', NewsletterSchema, onInvalid), async (c) => {
  const data = c.req.valid('json');
  const { website: _hp, ...clean } = data;
  await deliver(config.newsletterForwardUrl, 'newsletter', clean);
  return c.json({ ok: true, received: 'newsletter' });
});
