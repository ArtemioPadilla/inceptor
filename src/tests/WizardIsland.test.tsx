// @vitest-environment jsdom
import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WizardIsland from '../components/islands/WizardIsland';
import type { WizardStep } from '../components/islands/WizardIsland';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** The wizard ignores presses for a moment after a step changes (SETTLE_MS). */
const settle = () => wait(320);

// Helper: render wizard with three default steps
function makeSteps(overrides: Partial<WizardStep>[] = []): WizardStep[] {
  return [
    { id: 'step1', title: 'Step One', ...overrides[0] },
    { id: 'step2', title: 'Step Two', ...overrides[1] },
    { id: 'step3', title: 'Step Three', ...overrides[2] },
  ];
}

function renderWizard(
  steps: WizardStep[],
  {
    onSubmit = vi.fn(),
    onCancel,
    children,
  }: {
    onSubmit?: () => Promise<void> | void;
    onCancel?: () => void;
    children?: (stepId: string) => React.ReactNode;
  } = {},
) {
  const childFn = children ?? ((id: string) => <div data-testid={`step-${id}`}>{id}</div>);
  return render(
    <WizardIsland steps={steps} onSubmit={onSubmit} onCancel={onCancel}>
      {childFn}
    </WizardIsland>,
  );
}

// ── Basic rendering ───────────────────────────────────────────────────────────

describe('WizardIsland — rendering', () => {
  it('renders the first step on mount', () => {
    renderWizard(makeSteps());
    expect(screen.getByTestId('step-step1')).toBeInTheDocument();
    expect(screen.queryByTestId('step-step2')).not.toBeInTheDocument();
  });

  it('renders the step title', () => {
    renderWizard(makeSteps());
    expect(screen.getByRole('heading', { name: 'Step One' })).toBeInTheDocument();
  });

  it('Back button is disabled on the first step', () => {
    renderWizard(makeSteps());
    const back = screen.getByRole('button', { name: /back/i });
    expect(back).toBeDisabled();
  });
});

// ── Step navigation ───────────────────────────────────────────────────────────

describe('WizardIsland — step navigation', () => {
  it('Next button advances to the next step', async () => {
    const user = userEvent.setup();
    renderWizard(makeSteps());

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();
    expect(screen.queryByTestId('step-step1')).not.toBeInTheDocument();
  });

  it('Back button goes to the previous step', async () => {
    const user = userEvent.setup();
    renderWizard(makeSteps());

    // Go to step 2
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();

    // Go back to step 1
    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(screen.getByTestId('step-step1')).toBeInTheDocument();
  });

  it('Back button is disabled on the first step after going back', async () => {
    const user = userEvent.setup();
    renderWizard(makeSteps());

    await user.click(screen.getByRole('button', { name: /next/i }));
    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(screen.getByRole('button', { name: /back/i })).toBeDisabled();
  });
});

// ── Validation ────────────────────────────────────────────────────────────────

describe('WizardIsland — validation', () => {
  it('blocks advancing when validate() returns false', async () => {
    const user = userEvent.setup();
    const steps = makeSteps([{ validate: () => false }]);
    renderWizard(steps);

    await user.click(screen.getByRole('button', { name: /next/i }));
    // Should still be on step1
    expect(screen.getByTestId('step-step1')).toBeInTheDocument();
    // Error alert should appear
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('shows custom error message when validate() returns a string', async () => {
    const user = userEvent.setup();
    const steps = makeSteps([{ validate: () => 'Custom error message' }]);
    renderWizard(steps);

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Custom error message');
  });

  it('allows advancing when validate() returns true', async () => {
    const user = userEvent.setup();
    const steps = makeSteps([{ validate: () => true }]);
    renderWizard(steps);

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();
  });

  it('allows advancing when async validate() resolves to true', async () => {
    const user = userEvent.setup();
    const steps = makeSteps([{ validate: async () => true }]);
    renderWizard(steps);

    await user.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(screen.getByTestId('step-step2')).toBeInTheDocument();
    });
  });
});

// ── Submit ────────────────────────────────────────────────────────────────────

describe('WizardIsland — onSubmit', () => {
  it('calls onSubmit on the final step', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const steps = makeSteps();
    renderWizard(steps, { onSubmit });

    // Navigate to last step
    await user.click(screen.getByRole('button', { name: /next/i }));
    await settle();
    await user.click(screen.getByRole('button', { name: /next/i }));

    await settle();

    // Should show Submit button now
    const submitBtn = screen.getByRole('button', { name: /submit/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledOnce();
    });
  });

  it('shows completion screen after successful submit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    // Single-step wizard for simplicity
    const steps = [{ id: 's1', title: 'Only Step' }];
    renderWizard(steps, { onSubmit });

    await user.click(screen.getByRole('button', { name: /submit/i }));
    await waitFor(() => {
      expect(screen.getByText(/all done/i)).toBeInTheDocument();
    });
  });
});

// ── Conditional steps ─────────────────────────────────────────────────────────

describe('WizardIsland — conditional steps', () => {
  it('skips a step with condition={() => false}', async () => {
    const user = userEvent.setup();
    const steps: WizardStep[] = [
      { id: 'first', title: 'First' },
      { id: 'hidden', title: 'Hidden', condition: () => false },
      { id: 'last', title: 'Last' },
    ];
    renderWizard(steps);

    // First step rendered
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument();

    // Next should skip "hidden" and go directly to "last"
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByRole('heading', { name: 'Last' })).toBeInTheDocument();
  });
});

// ── Keyboard shortcut ─────────────────────────────────────────────────────────

const ctrlEnter = (el: Element, repeat = false) =>
  fireEvent.keyDown(el, { key: 'Enter', ctrlKey: true, repeat });

describe('WizardIsland — keyboard shortcut', () => {
  it('Ctrl+Enter advances the wizard that holds the focus, and no other', async () => {
    render(
      <>
        <WizardIsland steps={makeSteps()}>{(id) => <input aria-label={`one ${id}`} />}</WizardIsland>
        <WizardIsland steps={makeSteps()}>{(id) => <input aria-label={`two ${id}`} />}</WizardIsland>
      </>,
    );
    ctrlEnter(screen.getByLabelText('one step1'));
    expect(await screen.findByLabelText('one step2')).toBeInTheDocument();
    expect(screen.getByLabelText('two step1')).toBeInTheDocument();
  });

  it('does nothing when the focus is outside', async () => {
    renderWizard(makeSteps());
    ctrlEnter(document.body);
    await Promise.resolve();
    expect(screen.getByTestId('step-step1')).toBeInTheDocument();
  });
});

// ── #484: nothing typed is lost, no step goes by unseen ───────────────────────

/** A field that writes each keystroke into the wizard's data. */
function Field({ id, set }: { id: string; set: (id: string, d: Record<string, unknown>) => void }) {
  return <input aria-label={id} onChange={(e) => set(id, { text: e.target.value })} />;
}

describe('WizardIsland — every step arrives', () => {
  it('submits what was typed on the last step too', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <WizardIsland steps={makeSteps().slice(0, 2)} onSubmit={onSubmit}>
        {(id, set) => <Field key={id} id={id} set={set} />}
      </WizardIsland>,
    );
    await user.type(screen.getByLabelText('step1'), 'one');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.type(await screen.findByLabelText('step2'), 'two');
    await settle();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await screen.findByText(/all done/i);
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      step1: { text: 'one' },
      step2: { text: 'two' },
    });
  });

  it('shows a step that the last validation revealed, instead of submitting past it', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    let reveal = () => {};
    render(
      <WizardIsland
        steps={[
          { id: 'a', title: 'A', validate: () => (reveal(), true) },
          { id: 'b', title: 'B', condition: (d) => 'a' in d },
        ]}
        onSubmit={onSubmit}
      >
        {(id, set) => {
          reveal = () => set('a', { pro: true });
          return <p>{id}</p>;
        }}
      </WizardIsland>,
    );
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('heading', { name: 'B' })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('WizardIsland — a step that hides itself', () => {
  it('gives way to the one after it, not to the first', async () => {
    const user = userEvent.setup();
    let hide = () => {};
    const steps: WizardStep[] = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B', condition: (d) => !('b' in d), validate: () => (hide(), true) },
      { id: 'c', title: 'C' },
    ];
    render(
      <WizardIsland steps={steps}>
        {(id, set) => {
          hide = () => set('b', {});
          return <p>{id}</p>;
        }}
      </WizardIsland>,
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('heading', { name: 'B' });
    await settle();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('heading', { name: 'C' })).toHaveFocus();
  });
});

describe('WizardIsland — a burst of presses does one thing', () => {
  it.each([
    ['with no validation', undefined],
    ['while validation is slow', () => wait(20).then(() => true)],
  ])('a triple click on Next moves one step %s', async (_name, validate) => {
    const user = userEvent.setup();
    renderWizard(makeSteps([{ validate }, { validate }, { validate }]));
    await user.tripleClick(screen.getByRole('button', { name: 'Next' }));
    await wait(80);
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();
  });

  it.each([
    ['two Ctrl+Enter', (el: Element) => ctrlEnter(el)],
    ['two taps that each count as one click', (el: Element) => fireEvent.click(el, { detail: 1 })],
  ])('%s in a row move one step', async (_name, press) => {
    renderWizard(makeSteps());
    press(screen.getByRole('button', { name: 'Next' }));
    await screen.findByTestId('step-step2');
    await wait(100);
    press(screen.getByRole('button', { name: 'Next' }));
    await wait(10);
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();
  });

  it('a held Ctrl+Enter moves one step', async () => {
    renderWizard(makeSteps());
    ctrlEnter(screen.getByTestId('step-step1'));
    const second = await screen.findByTestId('step-step2');
    ctrlEnter(second, true);
    ctrlEnter(second, true);
    await wait(10);
    expect(screen.getByTestId('step-step2')).toBeInTheDocument();
  });

  it('submits once, by click and by Ctrl+Enter', async () => {
    const onSubmit = vi.fn(() => wait(20));
    renderWizard([{ id: 'only', title: 'Only' }], { onSubmit });
    const submit = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(submit);
    fireEvent.click(submit);
    ctrlEnter(submit);
    await screen.findByText(/all done/i);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('says it is working while validation is slow, and Back waits', async () => {
    const user = userEvent.setup();
    renderWizard(makeSteps([{}, { validate: () => wait(30).then(() => true) }]));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByTestId('step-step2');
    await settle();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: /processing/i })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(await screen.findByTestId('step-step3')).toBeInTheDocument();
  });
});

describe('WizardIsland — when it fails', () => {
  it.each([
    ['validate', { validate: () => Promise.reject(new Error('No connection')) }, vi.fn()],
    ['onSubmit', {}, vi.fn(() => Promise.reject(new Error('No connection')))],
  ])('%s rejecting shows why, keeps the text and allows a retry', async (_n, step, onSubmit) => {
    const user = userEvent.setup();
    render(
      <WizardIsland steps={[{ id: 'only', title: 'Only', ...step }]} onSubmit={onSubmit}>
        {(id, set) => <Field id={id} set={set} />}
      </WizardIsland>,
    );
    await user.type(screen.getByLabelText('only'), 'kept');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
    expect(screen.getByLabelText('only')).toHaveValue('kept');
    const again = screen.getByRole('button', { name: 'Submit' });
    expect(again).not.toHaveAttribute('aria-disabled', 'true');
    expect(again).toHaveFocus();
  });
});

describe('WizardIsland — focus', () => {
  it('stays where it was when the page opens, and goes to the heading on a step change', async () => {
    const user = userEvent.setup();
    renderWizard(makeSteps());
    expect(document.body).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('heading', { name: 'Step Two' })).toHaveFocus();
  });
});
