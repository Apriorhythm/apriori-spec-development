# Code review v8 — playbook-guide

Reviewed `feature/playbook-guide` at `77f62f4`, including the round-eight fix and the cumulative change against `v6-dev`.

## Round-seven finding

- CR-16: ADDRESSED — An unreadable unlisted guide is reported `unmanaged`, remains untouched and unrecorded, and no longer prevents the refreshed runbook's digest from being persisted. An unreadable listed guide still propagates the error. PB-02 exercises both cases, including the original failure state and successful retry.

## Verification of the fix

I compared `v6-dev`, round seven and HEAD through their actual update functions using an in-memory filesystem model with injected permission failures.

The original reproduction starts with the `v6-dev` runbook and prototype-walk guide, both listed and unmodified, and an existing unlisted user playbook that cannot be opened for reading.

| Observation | `v6-dev` | Round 7 | HEAD |
|---|---|---|---|
| First run | Existing targets up-to-date | Throws after refreshing the runbook | Refreshes and records the runbook, skips the playbook |
| Runbook digest matches its manifest entry | Yes | No | Yes |
| Retry after restoring read access | `up-to-date` | `modified` | `up-to-date` |
| User playbook preserved and unlisted | Yes | Yes | Yes |

The fix also behaved correctly when both existing managed targets needed refreshing, when the project had no manifest, when adoption was pending, and when the read failed after the file was opened.

The shared guide loop applies the same protection to an unreadable unlisted prototype-walk guide. The other guide can still be installed and recorded independently. An unreadable file containing a shipped edition remains unrecorded until a subsequent readable run establishes ownership on proof.

The CLI path reported the skipped unlisted playbook, counted the refreshed runbook and returned success. The listed-guide permission failure returned a nonzero status.

## New substantive findings

None.

I found no remaining regression against `v6-dev` within the stated delivery boundary. The fix preserves the distinction between an unproven ownership candidate and a file whose ownership the manifest already establishes. It leaves the existing descriptor-based adoption and rewrite protections intact.

The round-seven first-install ordering and the round-six manifest and init protections remain consistent with their contracts. The guide, runbook delegation and operator instructions retain the previously reviewed behavior.

## Risk surfaces and evidence

**Examined**

- The ownership-read exception handling, its interaction with both guides, manifest persistence, adoption, dry runs, retry behavior and CLI reporting.
- PB-02's permission injections and assertions, including preservation of user bytes, absence of an ownership entry, the refreshed runbook's digest and subsequent classification.
- The cumulative implementation diff, affected callers, update delta, existing prototype-walk management rules and registered boundaries.
- Comparative in-memory execution against `v6-dev` and round seven. PB-04, PB-05 and PB-06 passed in the read-only environment. The packaged playbook digest matches its registered edition.

**Not independently established**

- The complete reported 932-test suite and GREEN verification were not rerun. The gate invocation skipped its test-command check.
- Native filesystem behavior across all supported platforms was not exercised.
- O-01 remains an acceptable uncovered product boundary. The guide's practical effectiveness on its first independently executed requirement remains unverified.

## Install-safety follow-up

FU-01 remains a legitimate separate delivery. Concurrent path substitution, the first post-creation digest window, partial-write recovery, broader dry-run prediction and general recovery from failures during later managed refreshes remain outside this change's stated protection.

The existing recovery rule for a completed but unrecorded guide also remains acceptable. Subsequent adoption requires proof on a locatable descriptor, and platforms unable to establish that proof retain the documented refusal and recovery procedure.

These boundaries do not leave an unresolved implementation finding in this delivery.

## Advisories

None additional. The qualification concerning descriptor availability in the recovery comment addresses the previous advisory.

The gate currently reports the preceding review disposition and pending O-01. Those records remain separate from this implementation verdict.

VERDICT: no spec-vs-code gaps
