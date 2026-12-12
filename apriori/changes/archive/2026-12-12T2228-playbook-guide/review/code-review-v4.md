# Independent code review — playbook-guide, round 4

**Reviewed revision** `dd37a43e78039415cae7dae7b9721d34e2912719`, including the fix diff from `88f62ff2674127e6dc18597afd6d02e03adeb9cc` and its affected callers, shared state and tests.

## Round-three findings

- CR-01: ADDRESSED — The opened manifest's identity is checked against a fresh no-follow examination before its contents are read. PB-07 exercises the substitution with `O_NOFOLLOW` masked off. Independent in-memory checks confirmed refusal both when the substituted link remains and when the original pathname is restored after opening.
- CR-07: NOT ADDRESSED — The new permission check handles denied write access, but tests only `W_OK`. A directory with write permission and no search permission still produces a successful preview followed by an `EACCES` failure. This is a predictable condition present before the command starts.
- CR-09: NOT ADDRESSED — Comparing device and inode protects a replacement already present when cleanup examines the pathname. A replacement arriving between that examination and `unlinkSync` can still be deleted. This falls within the stated last-component substitution boundary.
- CR-10: ADDRESSED — Both real callers perform the staging check before changing targets. PB-07 exercises denial in both callers, verifies unchanged project state and confirms a successful retry. The dry-run exemption is explicit in the revised contract. The probe's own cleanup introduces a distinct ownership defect below.

## Remaining substantive findings

- **CR-07 — Directory search permission is missing from the preview check.** `lib/managed.js:282–290`, `test/playbook-guide.test.js:588–601`. On POSIX, creating a directory entry requires both write and search permission on its parent. An existing guides directory can satisfy `W_OK` while denying traversal. I reproduced `created` in preview and `not installed (skipped — EACCES: …)` in the real installation path using an in-memory permission model. PB-08 currently makes every access check against that directory fail, so it cannot distinguish the two permissions. Check both permissions where applicable and exercise the write-allowed, search-denied case. This requires no prediction of a future disk failure.

- **CR-09 — Cleanup still has a pathname substitution window.** `lib/managed.js:307–312`, `test/playbook-guide.test.js:568–587`. The identity comparison and deletion are separate filesystem operations. I injected replacement after the successful identity check, immediately before deletion. Cleanup removed the replacement file. PB-08 moves the file before the check, which verifies only the earlier substitution window. The consequence is user-file deletion. Avoid publishing incomplete content at the destination in the first place, using private staging and exclusive publication of the completed guide, or establish another mechanism that preserves a replacement through cleanup. No parent-directory substitution is needed to trigger this defect.

## New substantive finding

- **CR-11 — The manifest staging probe can delete a file it never created.** `lib/managed.js:86–95`. The catch block unconditionally attempts `unlinkSync(probe)` even when the exclusive create failed with `EEXIST`. In that case the file already belonged to someone else. An in-memory collision injection confirmed that cleanup deleted the existing entry and then reported `nothing was changed`. The randomized name makes accidental collision unlikely, but the failure branch violates the ownership guarantee directly. Never remove a probe whose exclusive creation failed. Handle collisions by leaving the existing entry untouched and choosing another temporary name, and verify preservation with an existing-file sentinel.

## Risk surfaces and evidence

Examined the shared manifest reader and writer, staging preflight in both callers, guide installation and cleanup, destination permission checks, retry behavior, revised update contract, migration guidance and PB-07/PB-08 assertions.

PB-04 through PB-06 passed in the read-only environment. Additional in-memory checks exercised manifest substitution without the no-follow flag, denied staging, directory search denial, ordinary partial-write cleanup, replacement at deletion and probe-name collision. I did not independently execute the full suite, physical filesystem races, native Windows behavior or a requirement playbook.

The gate reported C8 blocked on the review loop and its progress coverage, and C9 pending O-01. C1 was skipped because no test command was configured for that invocation. Those review-record conditions do not determine the product verdict. O-01 remains an acceptable uncovered product boundary for optional operating material.

## Scope and advisories

Mid-run replacement of the parent directories, the pre-existing runbook and command-file write-then-read window, and predicting failures observable only during a write remain outside this delivery's stated boundary. Extending protection to those cases would be a new ask.

The three remaining findings concern existing permissions, last-component substitution and ownership of a newly introduced probe. All are inside the stated boundary. The shared guide approach remains reasonable. No additional advisory or architectural escalation is warranted.

VERDICT: 3 issues open
