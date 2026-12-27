/**
 * Send a public form and say honestly what happened.
 *
 * Returns `null` only when the server accepted it; otherwise the sentence to
 * show the person. Never a success for a message nobody received (#464).
 */
export async function submitForm(
  endpoint: string,
  body: unknown,
  timeoutMs = 15_000,
): Promise<string | null> {
  if (!endpoint) return 'This form is not connected yet, so nothing was sent.';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) return null;
    return `This was not sent: the server answered with an error (${res.status}). Try again in a few minutes.`;
  } catch (err) {
    // After a timeout the request may still have reached the server.
    if (err instanceof DOMException && err.name === 'TimeoutError')
      return 'The server gave no answer, so this may or may not have arrived. Try again in a few minutes.';
    return 'This was not sent. Check your connection and try again.';
  }
}
