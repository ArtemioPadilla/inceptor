import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';

import {
  Form,
  FormControl,
  FormDone,
  FormField,
  FormItem,
  FormMessage,
  FormSubmit,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { NewsletterSchema, type NewsletterValues } from '@/schemas/contact';
import { formEndpoint } from '@/lib/api';
import { submitForm } from '@/lib/submit-form';
import ErrorBoundary from './ErrorBoundary';

type Status = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Newsletter signup skeleton. POSTs to `PUBLIC_NEWSLETTER_ENDPOINT` — works
 * with Buttondown's embedded form API, ConvertKit's `/forms/<id>/subscribe`,
 * or any compatible endpoint that accepts JSON `{ email, website }` (`website`
 * is the honeypot: always empty).
 *
 * Without an endpoint configured it validates, then says nothing was sent and
 * keeps the address. No external requests made.
 */
export default function NewsletterForm() {
  return (
    <ErrorBoundary name="NewsletterForm">
      <NewsletterFormInner />
    </ErrorBoundary>
  );
}

function NewsletterFormInner() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const form = useForm<NewsletterValues>({
    resolver: zodResolver(NewsletterSchema),
    defaultValues: { email: '', website: '' },
  });

  const endpoint = formEndpoint(
    import.meta.env.PUBLIC_NEWSLETTER_ENDPOINT as string | undefined,
    '/api/newsletter',
  );

  async function onSubmit(values: NewsletterValues) {
    setErrorMsg(null);
    setStatus('submitting');
    // `website` too: the bundled backends require the honeypot field (#516).
    const problem = await submitForm(endpoint, values);
    setErrorMsg(problem);
    setStatus(problem === null ? 'success' : 'error');
    if (problem === null) form.reset();
  }

  if (status === 'success') {
    return <FormDone className="text-success">Subscribed. Thanks!</FormDone>;
  }

  return (
    <Form {...form}>
      {/* noValidate: cede all validation to zod/react-hook-form. Without it,
          the browser's (and jsdom's) native constraint validation for
          type="email" silently blocks the submit event before React ever
          sees it, so our own FormMessage never renders. */}
      <form
        method="post"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-2 sm:flex-row sm:items-start"
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-label="Email"
                  {...field}
                />
              </FormControl>
              <FormMessage />
              {status === 'error' && errorMsg && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMsg}
                </p>
              )}
            </FormItem>
          )}
        />
        {/* Honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Leave empty
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} />
          </label>
        </div>
        <FormSubmit pending={status === 'submitting'}>
          {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
        </FormSubmit>
      </form>
    </Form>
  );
}
