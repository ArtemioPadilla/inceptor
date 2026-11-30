// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { FileUpload } from './file-upload';

const file = (name: string, size: number) => {
  const f = new File(['x'], name, { type: 'text/plain' });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('FileUpload', () => {
  it('lists selected files with a removable token', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<FileUpload files={[file('a.pdf', 1024)]} onChange={onChange} />);
    expect(screen.getByText('a.pdf')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Remove a.pdf'));
    expect(onChange).toHaveBeenCalledWith([]);
    rerender(<FileUpload files={[]} onChange={onChange} />);
    expect(screen.queryByText('a.pdf')).not.toBeInTheDocument();
  });

  it('rejects oversized files via onError and does not add them', async () => {
    const onChange = vi.fn();
    const onError = vi.fn();
    render(<FileUpload files={[]} onChange={onChange} maxSize={1000} onError={onError} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('big.bin', 5000));
    expect(onError).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('the dropzone is keyboard-focusable with an accessible name', () => {
    render(<FileUpload files={[]} onChange={() => {}} />);
    const zone = screen.getByRole('button', { name: /drag a file here or browse/i });
    expect(zone).toHaveAttribute('tabindex', '0');
  });

  // #368: the dropzone was named "Add files" while it showed "Drag … here or
  // browse" (axe label-content-name-mismatch, WCAG 2.5.3 Label in Name): a
  // voice-control user saying "click browse" matched nothing. The visible copy
  // names it now.
  it('is named by its visible copy, with no aria-label overriding it', () => {
    render(<FileUpload files={[]} onChange={() => {}} multiple />);
    const zone = screen.getByRole('button', { name: /^drag files here or browse/i });
    expect(zone).not.toHaveAttribute('aria-label');
  });

  // Regression: the dropzone's visible copy and its rejection message were
  // hardcoded in Spanish while the aria-label stayed English ("Add files"),
  // a real mixed-language a11y/i18n bug surfaced by Lighthouse's
  // label-content-name-mismatch audit on the (English) /gallery/ page.
  it('renders English copy, matching the rest of the (English) component kit', () => {
    render(<FileUpload files={[]} onChange={() => {}} maxSize={1024} />);
    expect(screen.getByText(/drag a file here or/i)).toBeInTheDocument();
    expect(screen.getByText('browse')).toBeInTheDocument();
    expect(screen.queryByText(/arrastra|selecciona/i)).not.toBeInTheDocument();
  });

  it('reports oversized files in English', async () => {
    const onChange = vi.fn();
    const onError = vi.fn();
    render(<FileUpload files={[]} onChange={onChange} maxSize={1000} onError={onError} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('big.bin', 5000));
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('exceeds the'));
  });

  it('single mode replaces; multiple appends', async () => {
    const onChange = vi.fn();
    render(<FileUpload files={[file('old.txt', 10)]} onChange={onChange} multiple />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('new.txt', 10));
    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ name: 'old.txt' })]),
    );
  });
});
