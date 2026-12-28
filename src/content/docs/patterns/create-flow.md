---
title: Create flow pattern
description: Single-page and multi-step resource creation, validated with Zod.
---

How to let a user create a resource. Two shapes; pick by field count and
branching.

## Single-page create

For a handful of fields with no branching. Use **`Form`**
(`src/components/ui/form.tsx`) — react-hook-form + a **Zod** schema as the
single source of truth (Spec-DD: the type is `z.infer`, never hand-authored).
Validate on submit; show field errors inline; disable submit while pending.

## Multi-step create (Wizard)

For many fields or branching steps. Use **`WizardIsland`**
(`src/components/islands/WizardIsland.tsx`): one step per logical group, each
step validates before "Next" advances, a visible step indicator, and a final
review step before commit. Declare the steps inside an island: they carry
functions, which an `.astro` page cannot hand to a hydrated component.

```tsx
<WizardIsland
  steps={[
    {
      id: 'basics',
      title: 'Basics',
      validate: () => basicsSchema.safeParse(basics).success,
    },
    { id: 'details', title: 'Details' },
    { id: 'review', title: 'Review' },
  ]}
  onSubmit={(data) => save(data)}
>
  {(stepId, setStepData) => (
    <StepFields id={stepId} onChange={(values) => setStepData(stepId, values)} />
  )}
</WizardIsland>
```

- `onSubmit` gets what every step wrote with `setStepData`, once.
- A message thrown by `validate` or `onSubmit` is shown to the person, who stays
  on the step and can try again.
- Each step unmounts when the person leaves it, so keep its values above the
  wizard if "Back" should show them.

## Decisions this encodes

- **Validate per step, not only at the end** — don't let a user reach step 4
  before telling them step 1 is invalid.
- **Zod schema is the contract** — the same schema validates the form and (if
  a backend is wired) the API payload.
- **A review step before any irreversible commit.**

Live: [`/showcase/wizard/`](/showcase/wizard/).
