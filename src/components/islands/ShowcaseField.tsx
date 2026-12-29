import * as React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import ErrorBoundary from './ErrorBoundary';

// One island: the parts of a field share state, like any compound component.
export default function ShowcaseField() {
  // Starts wrong on purpose, so the error state is on screen.
  const [handle, setHandle] = React.useState('ana maria');
  const handleError = /\s/.test(handle) ? 'Write it without spaces.' : undefined;

  return (
    <ErrorBoundary name="ShowcaseField">
      <FieldGroup className="max-w-sm">
        <Field>
          <FieldLabel>Username</FieldLabel>
          <FieldControl value={handle} onChange={(e) => setHandle(e.target.value)} />
          <FieldDescription>It is part of the address of your page.</FieldDescription>
          <FieldError>{handleError}</FieldError>
        </Field>

        <Field>
          <FieldLabel>About you</FieldLabel>
          <FieldControl render={<Textarea rows={3} />} />
          <FieldDescription>Two lines are enough.</FieldDescription>
        </Field>

        <FieldSet>
          <FieldLegend variant="label">Email me</FieldLegend>
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldContent>
              <FieldLabel>Replies</FieldLabel>
              <FieldDescription>When somebody answers you.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldSet>
      </FieldGroup>
    </ErrorBoundary>
  );
}
