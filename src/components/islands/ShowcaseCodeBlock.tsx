import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import ErrorBoundary from './ErrorBoundary';

const SOURCE = `import { cn } from '@/lib/utils';

export const card = cn('rounded-lg border border-border bg-card p-4 text-card-foreground');`;

export default function ShowcaseCodeBlock() {
  return (
    <ErrorBoundary name="ShowcaseCodeBlock">
      <div className="min-w-0 space-y-4">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>card.ts</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={SOURCE} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers aria-label="card.ts">
            {SOURCE}
          </CodeBlockContent>
        </CodeBlock>

        <CodeBlock>
          <CodeBlockActions>
            <CodeBlockCopyButton value="npm run check" />
          </CodeBlockActions>
          <CodeBlockContent aria-label="Command">npm run check</CodeBlockContent>
        </CodeBlock>

        <CodeBlock>
          <CodeBlockContent aria-label="Change">
            <CodeBlockLine variant="removed">const retries = 1;</CodeBlockLine>
            <CodeBlockLine variant="added">const retries = 3;</CodeBlockLine>
            <CodeBlockLine variant="highlighted">await send(retries);</CodeBlockLine>
          </CodeBlockContent>
        </CodeBlock>
      </div>
    </ErrorBoundary>
  );
}
