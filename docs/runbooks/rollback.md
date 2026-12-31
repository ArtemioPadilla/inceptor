# Go back to an earlier version of the published site

**When:** what is published is broken: the alert issue "Deploy to GitHub Pages is failing on
main" is open because the check after publishing failed, or somebody saw it.

**Who:** somebody who can run workflows in the repository.

## 1. Find the last good commit

It needs the whole SHA, 40 characters. The log of the `verify` job of a green deploy ends with
the commit it saw on the site:

```bash
gh run list --workflow=deploy.yml --status=success --limit 5
gh run view <run id> --log | grep "carries"
```

Or take the `mergeCommit` of the pull request merged before the one that broke it:

```bash
gh api "repos/{owner}/{repo}/pulls?state=closed&sort=updated&direction=desc&per_page=20" \
  --jq 'map(select(.merged_at)) | sort_by(.merged_at) | reverse | .[] | "\(.merged_at) #\(.number) \(.merge_commit_sha)"'
```

Do not count commits back from `main` in `git log`: after a rebase merge, the one before the tip
is half of the same pull request.

## 2. Publish it

In GitHub: Actions, "Deploy to GitHub Pages", "Run workflow", branch `main`, and paste the SHA.
Or:

```bash
gh workflow run deploy.yml --ref main -f commit=<the whole sha>
```

Only a commit that is in `main` is accepted. It publishes without waiting for CI. The `verify` job passes once the site answers and carries
that commit; that also closes the alert.

Look that your run is the one that ran. GitHub keeps only one deploy waiting: a merge whose CI
passes while yours waits takes its place, and yours shows as cancelled, with no alert. Run it again.

## 3. Take the fault out of `main`

The site is back, but `main` is not: **the next merge that passes CI publishes `main` again, with
the fault in it.** Merge nothing else until you have reverted the change in a pull request
(`git revert <sha>`) or fixed it.

## What this does not undo

- Data that the broken version saved, in the browser or in a service.
- A copy that a visitor's browser keeps (the installable app): it updates by itself, and they may
  see the broken one until they reload.
