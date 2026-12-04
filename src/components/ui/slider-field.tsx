import * as React from 'react';

import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

// A slider with its exact value beside it (playbook INPUT-1). A slider is the
// right control for a value that is set once and roughly (a budget range, a
// volume), but it cannot be typed, and dragging to an exact number is slow and
// hard for motor-impaired users. The field next to it takes the precise value;
// both stay in step. Use a plain number field alone when the value is entered
// often and exactly.
export interface SliderFieldProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Unit shown after the field, e.g. "%" or "USD". Also part of its accessible name. */
  unit?: string;
  id?: string;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function SliderField({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit,
  id,
  className,
}: SliderFieldProps) {
  const autoId = React.useId();
  const fieldId = id ?? `slider-field-${autoId}`;
  // The text the person is typing; the committed value follows on blur or Enter,
  // so "1" on the way to "150" does not jump the slider.
  const [draft, setDraft] = React.useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number(draft.replace(',', '.'));
    if (draft.trim() !== '' && Number.isFinite(parsed)) {
      const stepped = Math.round((parsed - min) / step) * step + min;
      onValueChange(clamp(Number(stepped.toFixed(6)), min, max));
    }
    setDraft(null);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={fieldId}>{label}</Label>
        <div className="flex items-center gap-1.5">
          <Input
            id={fieldId}
            type="text"
            inputMode={step % 1 === 0 ? 'numeric' : 'decimal'}
            autoComplete="off"
            aria-label={unit ? `${label} (${unit})` : undefined}
            className="h-9 w-20 text-right tabular-nums"
            value={draft ?? String(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setDraft(null);
            }}
          />
          {unit && (
            <span aria-hidden="true" className="text-sm text-muted-foreground">
              {unit}
            </span>
          )}
        </div>
      </div>
      <Slider
        aria-label={`${label} slider`}
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => {
          setDraft(null);
          onValueChange(Array.isArray(v) ? (v[0] ?? min) : v);
        }}
      />
    </div>
  );
}

export { SliderField };
