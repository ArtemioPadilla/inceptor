import { describe, expect, it } from 'vitest';
import { ContactSchema, NewsletterSchema } from './contact';

/**
 * Each invalid case starts from a complete valid input and changes ONE field,
 * then checks that this field is what failed. Leaving out `website` once made
 * the "short message" and "bad email" cases pass for the wrong reason (#464).
 */
const contact = {
  name: 'Ada',
  email: 'ada@example.com',
  message: 'Loved the scaffold. Quick question about the docs route.',
  website: '',
};
const newsletter = { email: 'ada@example.com', website: '' };

const failures = (
  result: ReturnType<typeof ContactSchema.safeParse | typeof NewsletterSchema.safeParse>,
) => (result.success ? [] : result.error.issues.map((i) => i.path.join('.')));

describe('ContactSchema', () => {
  it('accepts a complete valid submission', () => {
    expect(failures(ContactSchema.safeParse(contact))).toEqual([]);
  });

  it.each([
    ['name', 'empty', ''],
    ['name', 'only spaces', '   '],
    ['name', '81 characters', 'a'.repeat(81)],
    ['email', 'not an address', 'not-an-email'],
    ['message', '9 characters', 'a'.repeat(9)],
    ['message', '9 characters padded with spaces', ` ${'a'.repeat(9)} `],
    ['message', '2001 characters', 'a'.repeat(2001)],
    ['website', 'filled, as only a bot does', 'http://spam.example'],
  ])('rejects %s: %s', (field, _, value) => {
    expect(failures(ContactSchema.safeParse({ ...contact, [field]: value }))).toEqual([field]);
  });

  it.each([
    ['name', '80 characters', 'a'.repeat(80)],
    ['message', '10 characters', 'a'.repeat(10)],
    ['message', '2000 characters', 'a'.repeat(2000)],
  ])('accepts %s at its limit: %s', (field, _, value) => {
    expect(failures(ContactSchema.safeParse({ ...contact, [field]: value }))).toEqual([]);
  });

  it.each(['name', 'email', 'message', 'website'])('requires %s', (field) => {
    expect(failures(ContactSchema.safeParse({ ...contact, [field]: undefined }))).toEqual([field]);
  });

  it('trims what people paste', () => {
    expect(
      ContactSchema.parse({ ...contact, name: ' Ada ', email: ' ada@example.com ' }),
    ).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
  });
});

describe('NewsletterSchema', () => {
  it('accepts a valid email, trimmed', () => {
    expect(NewsletterSchema.parse({ ...newsletter, email: ' ada@example.com ' })).toEqual(
      newsletter,
    );
  });

  it.each([
    ['email', 'not an address', 'not-an-email'],
    ['website', 'filled, as only a bot does', 'http://spam.example'],
  ])('rejects %s: %s', (field, _, value) => {
    expect(failures(NewsletterSchema.safeParse({ ...newsletter, [field]: value }))).toEqual([
      field,
    ]);
  });
});
