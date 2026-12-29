// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from './code-block';

function clipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText && { writeText },
    configurable: true,
  });
}

const button = () => screen.getByRole('button', { name: /cop(y|ied)/i });
const status = () => screen.getByRole('status');
const press = () => act(async () => void fireEvent.click(button()));
const after = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));

afterEach(() => vi.useRealTimers());

// State transitions: idle -> copied -> idle, idle -> failed -> copied.
describe('CodeBlockCopyButton', () => {
  it('copies the value, says so, and goes back after two seconds', async () => {
    vi.useFakeTimers();
    const write = vi.fn().mockResolvedValue(undefined);
    clipboard(write);
    render(<CodeBlockCopyButton value="npm run check" />);
    expect(status()).toHaveTextContent('');

    await press();
    expect(write).toHaveBeenCalledWith('npm run check');
    expect(status()).toHaveTextContent('Copied');
    expect(button()).toHaveAccessibleName('Copied');

    await after(1999);
    expect(status()).toHaveTextContent('Copied');
    await after(1);
    expect(status()).toHaveTextContent('');
    expect(button()).toHaveAccessibleName('Copy code');
  });

  it.each([
    ['the browser refuses', () => Promise.reject(new Error('denied'))],
    ['there is no clipboard (a page without https)', undefined],
  ])('says that it failed when %s, and leaves the message there', async (_case, write) => {
    vi.useFakeTimers();
    clipboard(write);
    render(<CodeBlockCopyButton value="x" />);
    await press();

    const message = 'Could not copy. Select the code and copy it.';
    expect(status()).toHaveTextContent(message);
    // In sight too, not only for a screen reader.
    expect(screen.getAllByText(message).some((el) => !el.closest('.sr-only'))).toBe(true);
    expect(button()).toHaveAccessibleName('Copy code');

    await after(60_000);
    expect(status()).toHaveTextContent(message);
  });

  it('a second try that works takes the failure away', async () => {
    const write = vi
      .fn()
      .mockRejectedValueOnce(new Error('denied'))
      .mockResolvedValueOnce(undefined);
    clipboard(write);
    render(<CodeBlockCopyButton value="x" />);
    await press();
    await press();
    expect(status()).toHaveTextContent('Copied');
    expect(screen.queryByText(/Could not copy/)).toBeNull();
  });
});

describe('CodeBlockCopyButton before its script runs', () => {
  it('is off in the HTML of the server, so that no press goes unanswered', () => {
    const html = document.createElement('div');
    html.innerHTML = renderToString(<CodeBlockCopyButton value="x" />);
    expect(html.querySelector('button')).toBeDisabled();
    render(<CodeBlockCopyButton value="x" />);
    expect(button()).toBeEnabled();
  });
});

describe('CodeBlock', () => {
  it('its parts carry the data-slot names shadcn selects, and the code can be reached', () => {
    render(
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>utils.ts</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value="x" />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent aria-label="utils.ts">
          <CodeBlockLine variant="added">const a = 1;</CodeBlockLine>
        </CodeBlockContent>
        <CodeBlockFooter>TypeScript</CodeBlockFooter>
      </CodeBlock>,
    );
    for (const slot of [
      'code-block',
      'code-block-header',
      'code-block-title',
      'code-block-actions',
      'code-block-copy-button',
      'code-block-content',
      'code-block-code',
      'code-block-line',
      'code-block-footer',
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
    }
    // A block that scrolls must take the keyboard.
    expect(screen.getByRole('group', { name: 'utils.ts' })).toHaveAttribute('tabindex', '0');
    expect(document.querySelector('[data-slot="code-block-line"]')).toHaveAttribute(
      'data-variant',
      'added',
    );
  });

  // Boundaries of the numbered lines: a blank line, the last line break, the first number.
  it.each([
    ['one line', 'a', ['a']],
    ['a last line break', 'a\nb\n', ['a', 'b']],
    ['a blank line, kept for whoever copies by hand', 'a\n\nb', ['a', '\n', 'b']],
  ])('splits numbered code: %s', (_case, code, lines) => {
    render(<CodeBlockContent lineNumbers>{code}</CodeBlockContent>);
    expect(
      [...document.querySelectorAll('[data-slot="code-block-line"]')].map((el) => el.textContent),
    ).toEqual(lines);
  });

  it('starts counting where told', () => {
    render(
      <CodeBlockContent lineNumbers startLine={40}>
        a
      </CodeBlockContent>,
    );
    expect(screen.getByRole('group').style.counterReset).toBe('line 39');
  });
});
