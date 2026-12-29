import * as React from 'react';
import { XIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useAnnouncer } from './use-announcer';
import { useFocusAfterRemoval } from './use-focus-after-removal';

// TagInput — multi-value entry (labels, recipients). Dependency-free; Enter or
// comma adds a tag, Backspace on empty removes the last.
interface TagInputProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
}

function TagInput({ value, onValueChange, placeholder, className }: TagInputProps) {
  const [draft, setDraft] = React.useState('');

  const add = (raw: string) => {
    const t = raw.trim().replace(/,$/, '').trim();
    if (t && !value.includes(t)) {
      onValueChange([...value, t]);
      announce(`${t} added`);
    }
    setDraft('');
  };

  const root = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const removing = useFocusAfterRemoval(root, '[data-remove]', () => field.current);
  const [status, announce] = useAnnouncer();

  return (
    <div
      ref={root}
      className={cn(
        'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus-within:ring-2 focus-within:ring-ring',
        className,
      )}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            className="-m-1.5 inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground"
            data-remove
            onClick={(e) => {
              removing(e.currentTarget);
              announce(`${tag} removed`);
              onValueChange(value.filter((t) => t !== tag));
            }}
          >
            <XIcon className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        ref={field}
        aria-label="Add item"
        value={draft}
        placeholder={value.length === 0 ? placeholder : undefined}
        className="min-h-6 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground"
        onChange={(e) => {
          if (e.target.value.endsWith(',')) add(e.target.value);
          else setDraft(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && draft.trim()) {
            e.preventDefault();
            add(draft);
          } else if (e.key === 'Backspace' && !draft && value.length) {
            announce(`${value.at(-1)} removed`);
            onValueChange(value.slice(0, -1));
          }
        }}
      />
      {status}
    </div>
  );
}

export { TagInput };
