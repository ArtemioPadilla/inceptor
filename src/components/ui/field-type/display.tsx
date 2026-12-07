import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { formatFieldValue, type FieldType, type StatusTone } from '@/lib/field-type';
import { cn } from '@/lib/utils';

// Tone -> token classes (--success, --warning, --destructive, --primary,
// --muted in global.css), so a re-brand or a design DNA reaches the badges.
// The tint carries the tone; the text stays at full contrast and the label
// itself says the status, so colour is never the only signal.
const STATUS_TONE_CLASS: Record<StatusTone, string> = {
  success: 'border-success/30 bg-success/15 text-foreground',
  warning: 'border-warning/30 bg-warning/15 text-foreground',
  danger: 'border-destructive/30 bg-destructive/15 text-foreground',
  info: 'border-primary/30 bg-primary/10 text-foreground',
  neutral: 'border-transparent bg-muted text-muted-foreground',
};

export interface FieldDisplayProps {
  fieldType: FieldType;
  value: unknown;
  className?: string;
}

/**
 * (a) Read/display renderer (ROADMAP Epic 24) — the shared surface both
 * `DataTable` cells (`meta.fieldType`, see data-table.tsx) and
 * `<DescriptionItem fieldType value />` (description-list.tsx) call into.
 * `status` fieldTypes render as a colored `<Badge>`; every other fieldType
 * renders the pure `formatFieldValue` string.
 */
export function FieldDisplay({ fieldType, value, className }: FieldDisplayProps) {
  if (fieldType.type === 'status') {
    const opt = fieldType.statuses.find((s) => s.value === String(value));
    const tone = opt?.tone ?? 'neutral';
    return (
      <Badge variant="outline" className={cn(STATUS_TONE_CLASS[tone], className)}>
        {opt?.label ?? (value == null || value === '' ? '—' : String(value))}
      </Badge>
    );
  }

  return <span className={className}>{formatFieldValue(fieldType, value)}</span>;
}
