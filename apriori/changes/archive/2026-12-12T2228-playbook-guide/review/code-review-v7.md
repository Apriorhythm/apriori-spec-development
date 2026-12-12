# Code review v7 — playbook-guide

Reviewed `feature/playbook-guide` at `75f218d`, including the round-seven fix and the cumulative change against `v6-dev`.

## Round-six finding

- CR-03: ADDRESSED — First installations now precede every refresh, and existing targets regain their `v6-dev` refresh order. PB-08 exercises the older listed prototype-walk guide and runbook together, verifies their bytes and ownership after failure, and checks the successful retry. Independent comparison confirmed that both round-six failure routes now preserve the existing targets' recorded hashes.

## New substantive finding

### CR-16 — An unreadable, unlisted playbook can break ownership of the existing runbook

**Location:** `lib/update.js:91–100,117–127,200`, `lib/managed.js:198–209`, update delta PB-02.

An existing regular file at `apriori/guides/playbook.md` passes the obstruction check and is excluded from the first-install pass. The runbook is then refreshed. When the guide loop subsequently attempts to establish whether that unlisted file is a shipped edition, `readPlain()` propagates `EACCES` from the open. The run terminates before persisting the refreshed runbook's digest.

I compared `v6-dev`, the round-six commit and HEAD through their actual update functions using an in-memory filesystem model. The starting project has the `v6-dev` runbook and prototype-walk guide, both listed and unmodified, plus an existing unlisted user playbook whose metadata is accessible but whose contents cannot be read.

| Observation | `v6-dev` | Round 6 | HEAD |
|---|---|---|---|
| First run | Existing targets up-to-date | Throws before rewriting the runbook | Rewrites the runbook, then throws `EACCES` |
| Runbook matches its recorded digest afterward | Yes | Yes | No |
| Retry after granting read access | `up-to-date` | `updated` | `modified` |

**Risk.** The project loses automatic runbook refresh because the tool mistakes its own completed write for a user edit. The user playbook remains untouched, but its permissions have changed the management of an unrelated, previously healthy target.

This is a new regression in the delivered order. The failure occurs while establishing ownership of an existing, unlisted user file. No installation or refresh of that file is attempted. The condition exists before the command starts and requires neither a concurrent substitution nor a partial write. Consequently, the stated exclusion for failures during later refreshes does not resolve it.

**Suggested fix.** Treat an inability to establish ownership of an unlisted guide because of read permissions as a reported skip, leaving that guide untouched and unrecorded. Alternatively, complete that potentially failing ownership check before refreshing existing targets while retaining the descriptor-based safeguards. Exercise the existing-file permission failure and retry, checking the runbook's bytes and manifest digest alongside the user file's preservation.

## Other review conclusions

The first-install pass correctly distinguishes absent, unlisted guides from listed deletions, existing user files and recognized obstructions. The subsequent loop reports each installation once in its established position. The existing CLI summary counts first installations, and the dry-run path does not persist their entries.

The revised PB-08 materially strengthens the evidence for CR-03. Its injected missing package copy exercises the throwing installation path, and the independent creation-denial probe confirms the same protection for a directory permission failure.

A completed first installation can remain unrecorded when a second installation or subsequent operation throws. On retry, a recognizable shipped edition is adopted where the descriptor can be located and held back elsewhere. The existing PW-02 contract expressly covers this recovery behavior. I accept that boundary for this delivery.

The owner-approved split remains reasonable. CR-16 is a localized interaction with the newly introduced guide path. Resolving it does not require restoring the broader install-safety mechanisms.

## Risk surfaces and evidence

**Examined**

- First-install eligibility, execution order, reporting order, manifest persistence, dry runs, adoption and retry behavior.
- The interaction between guide ownership checks, existing runbook and prototype-walk refreshes, and CLI reporting.
- The revised PB-08 assertions, related PB-02 and PW-02 coverage, update delta, MIGRATING and CHANGELOG.
- Comparative in-memory probes across `v6-dev`, round six and HEAD, including creation denial, runbook write denial, unavailable descriptor location and an unreadable unlisted guide.
- PB-04, PB-05 and PB-06 passed in the read-only environment. The packaged playbook digest matches its registered edition.

**Not independently established**

- The complete reported 932-test suite and GREEN verification were not rerun. The gate invocation skipped its test-command check.
- Native permission and descriptor behavior on every supported operating system was not exercised.
- O-01 remains an acceptable uncovered product boundary. The guide's effectiveness on its first independently executed requirement remains unverified.
- Concurrent substitutions, partial-write recovery, broader dry-run failure prediction and general recovery from later refresh failures remain appropriate follow-up work under FU-01.

The gate still reports the preceding review disposition and pending O-01. These are separate from the implementation finding above.

## Advisory

The comment at `lib/update.js:88` could qualify next-run adoption with the existing descriptor-location condition. The implementation and migration documentation already preserve that distinction.

VERDICT: gaps found
