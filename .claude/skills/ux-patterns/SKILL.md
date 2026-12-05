---
name: ux-patterns
description: Research-backed UX rules for the flow you are building (search, forms and inputs, onboarding and empty states, settings, multi-step flows, destructive actions, loading, errors, microcopy), each with an ID from docs/design/ux-ui-playbook.md to cite in specs, plans and reviews. Use when planning or building any user-facing flow, not only when restyling.
---

# UX patterns

Beauty without usability is decoration. Before you build a flow, find its
section in `docs/design/ux-ui-playbook.md`, apply the rules, and cite their
IDs (`SRCH-1`, `INPUT-1`…) in the spec, the plan or the PR, so a reviewer can
check them one by one.

| You are building…                                     | Read                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------- |
| Anything visual                                       | `VIS-*` (craft floor, checked by `design:review`), `SLOP-*`, `A11Y-*` |
| Search, filters, command palette                      | `SRCH-*`                                                              |
| Forms, settings, data entry                           | `INPUT-*`, `FORM-*`                                                   |
| First run, empty states, returning users, power users | `STAGE-*`, `FLOW-*`                                                   |
| Sign-up, onboarding, wizards, checkout, delete/undo   | `FLOW-*`                                                              |
| Loading, saving, slow networks                        | `PERF-*`                                                              |
| Transitions and feedback                              | `MOTION-*`                                                            |
| Labels, errors, empty states, buttons                 | `COPY-*`                                                              |
| A quick heuristic pass                                | `HEU-1` … `HEU-10`, `LAW-*`                                           |
| Glass, translucent chrome                             | `GLASS-*`                                                             |
| Installed PWA, Tauri desktop or Android, OS settings  | `PLAT-*`                                                              |

## The three habits this project's owner asked for

1. **Adapt to the user's stage (`STAGE-1`).** A first visit, a returning
   user and a power user need different things from the same screen. First
   run: an empty state that teaches by doing, with one obvious first action.
   Returning: pick up where they left off (recent items, drafts). Power
   users: shortcuts, bulk actions, a command palette, density. Do not hide
   core features behind a tour.
2. **Make search useful before the first keystroke (`SRCH-1`).** On focus,
   show recent searches, popular searches or suggested categories; suggest as
   they type, navigable by keyboard, with few, well-ordered suggestions. Zero
   results always offer a way on (spelling, broader query, related items).
   `CommandPalette` does this with `suggested` and `recentKey`.
3. **Match the input to frequency and precision (`INPUT-1`).** Values set
   once and roughly (a budget range, a preference) can use a slider
   (`SliderField` pairs it with a field for the exact value); values typed
   often and exactly (amounts, quantities, dates you know) need a text field
   or a stepper (`NumberField`), with the right `inputmode` and
   `autocomplete`. Wheel pickers were not researched: do not default to them.

## How to use the rules

- In a **design spec** (`dedalo`): list the rule IDs the layout depends on
  under the flow they shape.
- In a **plan** (`prometeo`): acceptance criteria quote rule IDs
  ("SRCH-1: focus shows recent searches").
- In **code** (`forja`): build the states the rules name (empty, zero
  results, error, loading), not only the happy path.
- In **review** (`momo`, `centinela`): findings cite the rule they break.

When a rule conflicts with the approved spec, the spec wins only if it says
so and why; otherwise raise it with the human. Accessibility rules (`A11Y-*`)
never lose.
