import * as React from 'react';

/**
 * A primitive re-exported as it is, plus the `data-slot` name shadcn/ui gives
 * that part. The type stays the primitive's own, generics included; a
 * `data-slot` passed in wins, so one part drawn with another keeps its name.
 */
export function withSlot<C>(Part: C, slot: string): C {
  const Named = (props: object) =>
    React.createElement(Part as React.ElementType, { 'data-slot': slot, ...props });
  return Named as C;
}
