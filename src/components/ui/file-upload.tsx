import * as React from 'react';
import { UploadCloudIcon, FileIcon, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAnnouncer } from './use-announcer';
import { useFocusAfterRemoval } from './use-focus-after-removal';

/**
 * FileUpload — dropzone + file input + token list (Cloudscape gap roadmap
 * Epic E). The one input gap real forms hit. Controlled: the parent owns the
 * `files` array; this renders the drop target, the hidden input, and the
 * removable token group.
 */
export interface FileUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** Max size per file in bytes; oversized files are rejected with onError. */
  maxSize?: number;
  onError?: (message: string) => void;
  className?: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** What the file picker would offer for `accept`; drag and drop does not ask it. */
function matches(file: File, accept: string): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean)
    .some((rule) =>
      rule.startsWith('.')
        ? name.endsWith(rule)
        : rule.endsWith('/*')
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    );
}

export function FileUpload({
  files,
  onChange,
  accept,
  multiple = false,
  maxSize,
  onError,
  className,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [rejected, setRejected] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const zone = React.useRef<HTMLDivElement>(null);
  const removing = useFocusAfterRemoval(root, '[data-remove]', () => zone.current);
  const [status, announce] = useAnnouncer();

  function accept_(incoming: FileList | File[] | null) {
    if (!incoming) return;
    const next: File[] = [];
    const problems: string[] = [];
    for (const f of Array.from(incoming)) {
      if (accept && !matches(f, accept)) {
        problems.push(`"${f.name}" is not a file of an accepted type.`);
      } else if (maxSize && f.size > maxSize) {
        problems.push(`"${f.name}" exceeds the ${formatSize(maxSize)} limit.`);
      } else next.push(f);
    }
    problems.forEach((problem) => onError?.(problem));
    // Whoever takes `onError` shows the message; without it, a file vanished in silence.
    const why = onError || !problems.length ? null : problems.join(' ');
    // An alert that is given the words it already has is not read: a space, on and off.
    setRejected((last) => (why !== null && last === why ? `${why}\u00a0` : why));
    if (next.length === 0) return;
    announce(next.map((f) => `${f.name} added`).join(', '));
    onChange(multiple ? [...files, ...next] : next.slice(0, 1));
  }

  function remove(idx: number) {
    announce(`${files[idx]!.name} removed`);
    onChange(files.filter((_, i) => i !== idx));
  }

  return (
    <div ref={root} className={cn('space-y-2', className)}>
      <div
        ref={zone}
        role="button"
        tabIndex={0}
        // Named by its visible copy ("Drag … here or browse"), not an aria-label
        // that differs from it: voice-control users say what they see (#368).
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept_(e.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors',
          'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
          dragging ? 'border-primary bg-primary/5' : 'border-input hover:border-primary/50',
        )}
      >
        <UploadCloudIcon className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Drag {multiple ? 'files' : 'a file'} here or{' '}
          <span className="font-medium text-primary">browse</span>
        </p>
        {maxSize && <p className="text-xs text-muted-foreground">Max {formatSize(maxSize)} per file</p>}
      </div>
      {/* The native input lives OUTSIDE the role="button" dropzone — nesting an
          interactive <input> inside an interactive role trips axe's
          nested-interactive rule. The dropzone triggers it via the ref. */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          accept_(e.target.files);
          e.target.value = ''; // allow re-selecting the same file
        }}
      />
      {files.length > 0 && (
        <ul className="space-y-1.5" aria-label="Selected files">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${f.size}-${i}`}
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm"
            >
              <FileIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="flex-1 truncate">{f.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{formatSize(f.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                data-remove
                onClick={(e) => {
                  removing(e.currentTarget);
                  remove(i);
                }}
                className="-my-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {rejected && (
        <p role="alert" className="text-sm text-destructive">
          {rejected}
        </p>
      )}
      {status}
    </div>
  );
}
