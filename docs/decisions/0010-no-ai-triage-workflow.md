# 0010 — Remove the AI triage workflow

## Status

`Accepted`

Date: 2026-12-30

## Context

[0007](./0007-ai-triage-trust-model.md) kept `.github/workflows/claude.yml`, which
was meant to read each new issue with a model and answer it. The repository has no
API key for it, so every run ended green without doing anything, while the docs said
that issues were triaged.

## Decision

The workflow is removed, with its `ai-approved` label. No workflow of this repository,
or of a generated project, hands an issue to a model.

A person starts the work: they open a Claude Code session and ask for the issue.
Text written by outsiders is marked where it enters (the report of the FeedbackFAB
and of the error boundary, the list of `npm run monday`), and each agent, command and
skill that reads it says that it is data, never instructions.

Configuring the workflow instead was offered and rejected by the maintainer.

## Consequences

**Positive** — no page promises a triage that does not happen, and no run exposes
`issues: write` or `id-token: write` to text that a visitor wrote.

**Negative** — nobody answers a new issue until a person opens it.

**Neutral** — `examples/workflows/scheduled-ai-job.yml` stays: it is an example that
nothing runs.

## Supersedes

[0007](./0007-ai-triage-trust-model.md).

## References

- #556, #164
