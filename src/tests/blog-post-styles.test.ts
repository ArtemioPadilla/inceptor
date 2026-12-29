import { describe, expect, it } from 'vitest';
import blogPost from '../pages/blog/[...slug].astro?raw';

// #530: the post asked for `prose` classes, but the typography plugin is not
// installed, so lists, headings and quotes had no style at all.
describe('blog post styles (#530)', () => {
  it('does not rely on the typography plugin', () => {
    expect(blogPost).not.toMatch(/class="[^"]*\bprose\b/);
  });

  it.each(['h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'blockquote', 'pre', 'th', 'hr'])(
    'styles <%s> inside the post',
    (tag) => {
      expect(blogPost).toContain(`.post-content :global(${tag})`);
    },
  );

  it('styles inline code apart from code blocks', () => {
    expect(blogPost).toContain('.post-content :global(code:not(pre code))');
  });

  it('keeps wide tables and long words inside a 320 px screen', () => {
    expect(blogPost).toContain('.post-content :global(.docs-table-scroll)');
    expect(blogPost).toContain('overflow-wrap: break-word');
  });

  it('takes its colours from the theme tokens, so dark mode follows', () => {
    const style = blogPost.slice(blogPost.indexOf('<style>'));
    expect(style).toContain('var(--foreground)');
    expect(style).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(/i);
  });
});
