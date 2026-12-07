import { withBase } from './href';

export const SHADCN_VERSION = '4.24.1';

export function registryInstall(slug: string, origin: URL) {
  const url = new URL(withBase(`/r/${slug}.json`), origin);
  return `npx shadcn@${SHADCN_VERSION} add ${url.href}`;
}
