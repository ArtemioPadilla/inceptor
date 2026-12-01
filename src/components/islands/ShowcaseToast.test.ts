import { describe, expect, it } from 'vitest';
import source from './ShowcaseToast.tsx?raw';

describe('ShowcaseToast island', () => {
  it('imports Toaster and toast from @/components/ui/toast', () => {
    expect(source).toMatch(/from ['"]@\/components\/ui\/toast['"]/);
  });

  it('imports Button from @/components/ui/button', () => {
    expect(source).toMatch(/from ['"]@\/components\/ui\/button['"]/);
  });

  it('does not import from radix-ui', () => {
    expect(source).not.toMatch(/from .{0,2}@radix/);
  });
});

describe('one Toaster per page (#353)', () => {
  // toast() goes through one module-level manager, so every mounted Toaster
  // renders, and announces, every toast. The gallery entry page renders each
  // demo twice (light + dark panes): with two Toasters a screen reader heard
  // each toast twice. The dark pane keeps its buttons but not the Toaster.
  it('lets a mount opt out of rendering the Toaster', () => {
    expect(source).toMatch(/withToaster\s*=\s*true/);
    expect(source).toMatch(/\{withToaster && <Toaster \/>\}/);
  });

  it('the gallery entry page mounts the second (dark) demo without a Toaster', async () => {
    const { default: page } = await import('../../pages/gallery/[component].astro?raw');
    const mounts = page.match(/<ShowcaseToast\b[^>]*\/>/g) ?? [];
    expect(mounts).toHaveLength(2);
    expect(mounts.filter((m: string) => /withToaster=\{false\}/.test(m))).toHaveLength(1);
  });
});
