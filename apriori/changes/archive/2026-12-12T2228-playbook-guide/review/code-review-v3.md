# Independent code review — playbook-guide, round 3

**Reviewed revision** `88f62ff2674127e6dc18597afd6d02e03adeb9cc`, including the fix diff from `a3785551f2942d2c680b94e1170a261fe02ef549` and its affected callers, shared state and tests.

## Round-two findings

- CR-01: NOT ADDRESSED — Exclusive temporary-file creation and rename protect the manifest write against the tested symlink substitution and hard-link cases. Manifest reading still silently drops the no-follow protection where `O_NOFOLLOW` is unavailable. This leaves a last-component substitution inside the stated boundary.
- CR-06: ADDRESSED — `update.summary()` combines refreshed, modified and obstructed counts. PB-08 exercises the failed-install summary and a mixed run through the real CLI. I independently confirmed that all three counts can appear together.
- CR-07: NOT ADDRESSED — The unavailable package-copy case is fixed and PB-08 checks preview equivalence for it. An existing directory that denies creation still produces a successful installation preview despite the real run reporting `EACCES`.
- CR-08: ADDRESSED — The amended init contract accurately distinguishes the guide's buffer-derived digest from the existing runbook and command-file recording mechanism. The broader guarantee was introduced during review. Closing its explicitly excluded write-then-read window would be a new ask.
- CR-09: NOT ADDRESSED — The ordinary partial-write failure now cleans up correctly. Cleanup unconditionally unlinks the destination pathname, however, and can delete a replacement user file. This is a last-component substitution within the stated boundary.

## Remaining substantive findings

- **CR-01 — The manifest read silently falls back to following links.** `lib/managed.js:82–94`, `test/playbook-guide.test.js:339–427`. The expression `fs.constants.O_NOFOLLOW || 0` permits an ordinary following open when that flag is unavailable. Checking that the resulting descriptor denotes a regular file cannot distinguish the intended manifest from a symlink's regular-file target. I exercised both branches with an in-memory filesystem simulation. The protected branch refused the substitution, while the fallback accepted the substituted manifest's `adoptPending` value. PB-07 skips its symlink fixtures on Windows and provides no evidence for the fallback. Establish equivalent protection on that path or fail closed when the opened manifest cannot be tied to the checked file. Exercise the unavailable-flag case.

- **CR-07 — A stable destination permission failure still contradicts the preview.** `lib/managed.js:251–272`. After successfully reading the package copy, dry-run immediately returns `created`. An existing guides directory that permits traversal but denies creation therefore remains a false positive. I reproduced `created` versus `not installed (skipped — EACCES: …)` using the shared installer with an in-memory permission failure. Check predictable destination-access failures without writing and exercise both modes against that condition. Unpredictable failures arising during a later write, such as storage exhaustion, are a separate limitation.

- **CR-09 — Failed-install cleanup can delete someone else's file.** `lib/managed.js:268–283`. Exclusive creation proves ownership of the opened file at creation time. It does not establish ownership of whatever occupies the pathname during cleanup. If the newly created file is moved aside and a user file replaces it before `writeSync` fails, `unlinkSync(abs)` deletes that replacement. I reproduced this sequence in memory. PB-08 part 5 injects the write failure with an unchanged destination and misses the destructive case. Ensure incomplete content is cleaned up without deleting a replacement, for example by writing privately and publishing the completed guide with exclusive destination semantics. Verify both failure paths with a replacement sentinel.

## New substantive finding

- **CR-10 — The new manifest replacement mechanism can strand successful refreshes when the manifest directory is unwritable.** `lib/managed.js:119–133`, `lib/update.js:68–72,85,189`. An existing project can have writable runbook and manifest files, a writable guides directory, and an `apriori/` directory that denies creation of new entries. The previous manifest writer could update the existing file in this configuration. The replacement writer needs a new directory entry and discovers that restriction only after refreshing targets. I reproduced the resulting sequence in memory. The runbook acquired the package bytes, creation of the temporary manifest failed with `EACCES`, the recorded hash remained stale, and retry after restoring permissions classified the runbook as locally modified. This is a regression introduced by the fix under permissions already present when the command starts. Establish that the replacement manifest can be staged before mutating targets that require persistence, or otherwise preserve the correct ownership state on this failure path. Exercise the failure and retry through `update`, and check the shared writer's init caller.

## Risk surfaces and evidence

Examined manifest validation, substitution and replacement, guide installation and failed-write cleanup, digest recording, permission failures, preview equivalence, retry behavior, summary classification, the revised contracts and the affected regression tests.

PB-04 through PB-06 passed in the read-only environment. The live playbook digest matches its registered edition. The additional fault checks above used in-memory simulations. I did not independently execute the full suite, physical filesystem races, native Windows behavior or an actual requirement playbook.

The gate reported C8 awaiting the review outcome and C9 pending O-01. C1 was skipped because no test command was configured for that invocation. O-01 remains an acceptable uncovered product boundary for optional operating material, subject to its existing gate disposition.

## Scope and advisories

Replacing `apriori/` or `apriori/guides` themselves with links mid-run, and eliminating the pre-existing runbook and command-file write-then-read window, are outside the stated delivery boundary. Further protection there is a new ask. None of the remaining findings depends on either exclusion.

The previous console-summary advisory has been addressed. No further advisory is needed. The shared guide approach remains appropriate, and the remaining defects can be resolved within the existing evidence chain.

VERDICT: 4 issues open
