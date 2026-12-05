export function startSession(
  root: string,
  options?: { idleMs?: number },
): Promise<{ id: string; url: string; close(): void }>;
export function publishScreen(
  root: string,
  session: string,
  manifest: string,
): { id: string; revision: string };
