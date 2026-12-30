---
title: The orchestration workflow
description: How the main Claude Code session drives the Inceptor sub-agents.
---

There is no special command to start an Inceptor run. The main Claude Code
session is the orchestrator: you point it at an issue in a normal conversation,
and it dispatches the five project sub-agents to design, plan, implement,
critique and validate the work.

## The loop

1. **dedalo** (only when the work changes what a page looks like) sketches
   directions and writes a spec. You pick one and approve the spec.
2. **prometeo** reads the issue, its approved spec and `docs/lessons.md`, and
   returns an ordered, dependency-aware plan, with the hash of the approved
   spec. For each issue it says whether it is ready to build and lists up to
   seven assumptions, each with a suggested answer. You answer and approve, and
   the session writes your answers in the issue, under `### Decisions`, because
   the next agents never see the chat.
3. **forja** implements one issue on a feature branch with atomic commits.
4. **momo** (pages only) looks at the screenshots of `npm run design:review`
   and returns ranked findings. It advises; it does not block.
5. **centinela** validates the build, types, tests, ethics checklist, spec and
   forbidden-import scan. Then it walks each criterion of the issue without
   trusting forja's report, says where it checked, and returns APPROVED or
   REJECTED. The PR carries that table.
6. On REJECTED, centinela emits a routing token (`RETRY_FORJA`, `NEEDS_HUMAN`,
   or `BLOCKED_UPSTREAM`) that the session uses to re-dispatch forja, escalate to
   you, or stop. On APPROVED, it pushes the branch and opens a PR that closes the
   issue.
7. The session writes each rejection on the issue, as a comment that starts with
   `Rejected by centinela:`. At the second one the work stops and you choose: cut
   scope, split it, or try a throwaway experiment.
8. When a phase ends, `npm run monday -- --retro` gathers its rejections, bugs and
   reverts, and [`docs/runbooks/retro.md`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/runbooks/retro.md)
   turns them into one improvement.

A typical kickoff is just a request, for example: "Land issue #N — PR open
against `main`, centinela APPROVED, branch named per the plan."

## See also

- [The 60-second tour](/docs/start-here/inceptor-tour/) — the same loop, walked
  end to end
- [Sub-agents](/docs/how-we-work/sub-agents/) — dedalo, prometeo, forja, centinela, momo
- [`CLAUDE.md` § Workflow](https://github.com/ArtemioPadilla/inceptor/blob/main/CLAUDE.md)
  — the canonical, in-repo reference
