import * as React from 'react';
import { SearchIcon, XIcon } from 'lucide-react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import ErrorBoundary from './ErrorBoundary';

const LIMIT = 160;

export default function ShowcaseInputGroup() {
  const [query, setQuery] = React.useState('invoice');
  const [note, setNote] = React.useState('');
  const search = React.useRef<HTMLInputElement>(null);

  return (
    <ErrorBoundary name="ShowcaseInputGroup">
      <div className="max-w-sm space-y-4">
        <Field>
          <FieldLabel>Website</FieldLabel>
          <InputGroup>
            <InputGroupInput inputMode="url" autoComplete="off" />
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>Without the first part.</FieldDescription>
        </Field>

        <InputGroup>
          <InputGroupInput
            ref={search}
            type="search"
            aria-label="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="[&::-webkit-search-cancel-button]:appearance-none"
          />
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label="Clear the search"
                onClick={() => {
                  setQuery('');
                  // The button goes away: the focus goes back to the box.
                  search.current?.focus();
                }}
              >
                <XIcon aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>

        <Field>
          <FieldLabel>Note</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              rows={3}
              maxLength={LIMIT}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>{LIMIT - note.length} characters left</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>

        <InputGroup>
          <InputGroupInput aria-label="Amount (not editable)" disabled defaultValue="120" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>MXN</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </ErrorBoundary>
  );
}
