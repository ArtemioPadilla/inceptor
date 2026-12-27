import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ContactSchema, type ContactValues } from '@/schemas/contact';
import { flags } from '@/lib/flags';
import { formEndpoint } from '@/lib/api';
import { submitForm } from '@/lib/submit-form';
import ErrorBoundary from './ErrorBoundary';

type Status = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Contact form skeleton. POSTs to the endpoint named by
 * `PUBLIC_CONTACT_ENDPOINT` (default: Web3Forms / Formspree compatible).
 * No backend required — pick a free static-friendly handler at deploy time.
 * With no endpoint it says nothing was sent and keeps what the person wrote.
 */
export default function ContactForm() {
  return (
    <ErrorBoundary name="ContactForm">
      <ContactFormInner />
    </ErrorBoundary>
  );
}

function ContactFormInner() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<ContactValues>({
    resolver: zodResolver(ContactSchema),
    defaultValues: { name: '', email: '', message: '', website: '' },
  });

  const endpoint = formEndpoint(
    import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined,
    '/api/contact',
  );

  async function onSubmit(values: ContactValues) {
    setErrorMsg(null);
    setStatus('submitting');
    const problem = await submitForm(endpoint, values);
    setErrorMsg(problem);
    setStatus(problem === null ? 'success' : 'error');
    if (problem === null) form.reset();
  }

  if (status === 'success') {
    return (
      <div className="rounded-lg border border-success/40 bg-success/10 p-4 text-sm text-foreground">
        Thanks — your message is on its way. I'll get back to you soon.
      </div>
    );
  }

  return (
    <Form {...form}>
      {/* `relative` is required so the absolute-positioned honeypot stays
          within this stacking context and never causes horizontal scroll.
          noValidate: cede all validation to zod/react-hook-form. Without it,
          the browser's (and jsdom's) native constraint validation for
          type="email" silently blocks the submit event before React ever
          sees it, so our own FormMessage never renders. */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="relative space-y-4 max-w-md"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Ada Lovelace" autoComplete="name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="you@example.com" autoComplete="email" {...field} />
              </FormControl>
              <FormDescription>I'll only use this to reply.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <textarea
                  rows={5}
                  placeholder="What's on your mind?"
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Honeypot — visually hidden but still accessible to bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Leave this field empty
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} />
          </label>
        </div>

        {status === 'error' && errorMsg && (
          <div role="alert" className="text-sm text-destructive">
            {errorMsg}
            {!endpoint && flags.channel !== 'production' && (
              <p className="mt-1 text-xs text-muted-foreground">
                Set <code className="font-mono">PUBLIC_CONTACT_ENDPOINT</code> to connect it.
              </p>
            )}
          </div>
        )}

        <Button type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending…' : 'Send'}
        </Button>
      </form>
    </Form>
  );
}
