# Governance checklist (single source)

The baseline every Inceptor-derived repo should satisfy. A person goes through
it during repo setup and ticks what they verified: the boxes ship empty because
a new project starts without most of this. In the template, `npm run doctor`
checks that the files exist. Mirrors `docs/PRINCIPLES.md` §6.

## Files present at the repo root / `.github/`

- [ ] `LICENSE` — MIT in the template; choose your own per project
- [ ] `SECURITY.md` — disclosure policy + no-penalty pledge
- [ ] `CODE_OF_CONDUCT.md` — Contributor Covenant reference
- [ ] `.github/dependabot.yml` — weekly npm + GitHub Actions updates
- [ ] `.github/PULL_REQUEST_TEMPLATE.md` — TDD evidence + tiered 8-item ethics checklist
- [ ] `.github/CODEOWNERS` — default owner + examples

## Branch protection on `main` (configure once per repo)

See `docs/governance/branch-protection.md` for the one-shot `gh api` command.

- [ ] Require a PR before merging (no direct pushes)
- [ ] Required status checks: the job names a pull request shows (`Build & Check`
      and the rest of `.github/workflows/ci.yml`)
- [ ] Linear history (squash-merge)
- [ ] Signed commits (`required_signatures`)
- [ ] Dismiss stale reviews; require code-owner review

## Per-PR gates (asked by the PR template, checked by centinela)

- [ ] Tier-appropriate ethics items answered (see `.claude/checklists/ethics.json`)
- [ ] TDD evidence: `Tdd-Red:` trailer or `Tdd-Red-Verified: inline`
- [ ] `risk:high` triggers → Stakeholder Analysis ADR in `docs/decisions/`
- [ ] No forbidden imports (see `.claude/checklists/forbidden-imports.json`)
