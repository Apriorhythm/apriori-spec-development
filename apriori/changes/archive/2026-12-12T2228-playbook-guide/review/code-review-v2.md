# Independent code review — playbook-guide, round 2

**Reviewed revision** `a3785551f2942d2c680b94e1170a261fe02ef549`, including the fix diff from `bd146e02ecff3730763f35822dbb173f30cd6d11` and its affected callers, shared state and tests.

## Round-one findings

- CR-01: NOT ADDRESSED — `manifestFile()` rejects existing symlinks, including dangling ones, and non-files. However, the subsequent pathname opens can still follow a replacement symlink, and an existing hard-linked manifest can carry a write outside the project. The persistence guarantee remains incomplete.
- CR-02: ADDRESSED — Both guide-install callers record the digest of the buffer successfully written. Init retains those digests across later manifest writes. PB-08 exercises both callers and injects a subsequent edit that update correctly protects.
- CR-03: ADDRESSED — First-install failures now return a skipped action, allowing an earlier runbook refresh to reach manifest persistence. PB-08 verifies the refreshed hash and successful retry. The newly promised reporting behavior has separate gaps below.
- CR-04: ADDRESSED — The guide explicitly excludes `observed only` steps from passes and requirement coverage. The step definition, hard constraint, document summary and registration line carry the distinction.
- CR-05: ADDRESSED — PB-05 now checks the operating instructions themselves. I independently removed the made-up-data, per-step evidence, record-before-classification, scrubbing and independent-expectation instructions one at a time in memory. Each removal failed PB-05.

## Remaining substantive findings

- **CR-01 — Manifest persistence still permits redirected writes.** `lib/managed.js:70–85,110–117`. The checks precede ordinary `readFileSync(p)` and `writeFileSync(p)` calls. Replacing the manifest itself between validation and opening can redirect either operation. This is distinct from the acknowledged parent-directory swap residual. A regular manifest with another hard link also passes every check, and rewriting it changes the other name. Protect the actual open and persistence operation against final-component substitution and linked-file overwrite. Treat unexpected `lstat` errors as errors instead of absence. Extend PB-07 beyond pre-existing symlinks to exercise the write boundary and verify the outside sentinel remains unchanged.

- **CR-06 — The CLI drops the failed-install count when another file was refreshed.** `lib/update.js:210–223`, `test/playbook-guide.test.js:440–441`. The new classifier counts `not installed`, but the `n` branch suppresses the entire skipped summary whenever any refresh succeeded. I reproduced the PB-08 situation through `update.cli` with an in-memory project and an unavailable package guide. The runbook was correctly recorded, the guide's individual line reported `not installed`, and the summary reported only `1 file(s) refreshed`. The update delta and MIGRATING explicitly promise that the failure is counted among missing or obstructed files. PB-08 searches the implementation source for a regex fragment, which cannot detect this failure. Include the skipped count in mixed-result summaries and assert the actual CLI output.

- **CR-07 — Dry-run predicts an installation already known to be impossible.** `lib/managed.js:235–246`. The dry-run returns `created` before attempting to read the package copy. In the same in-memory reproduction, preview reported two refreshes including the playbook's first installation, while the real run reported one refresh and an `ENOENT` skip. This violates the update contract's report-equivalence requirement. Perform non-mutating source validation before returning the preview result and exercise the unavailable-source case in both modes.

- **CR-08 — Init's new all-file digest guarantee exceeds its implementation.** `lib/init.js:103–107,138–159,203–205`, init delta line 36. The guide path now uses the written buffer correctly. Runbook and command creation still call `copyFileSync` followed by a separate destination-path hash. An edit or replacement between those operations becomes the recorded baseline and can be overwritten by a later update. Caching that first digest only protects against subsequent edits. The amended requirement explicitly extends protection to every created file. Derive those entries from the exact bytes supplied to creation as well, and exercise replacement before the first record.

- **CR-09 — A failed exclusive write can leave a partial guide that retry cannot repair.** `lib/managed.js:253–259`, `lib/update.js:105–144`, `lib/doctor.js:123–129`. `writeFileSync(..., { flag: 'wx' })` can create the destination and then fail while writing its contents, for example when storage is exhausted. The new catch reports a recoverable skip but leaves the incomplete file unrecorded. On retry it is classified `unmanaged`, init skips it, and D2 accepts it as a regular file. The project can therefore retain a truncated operating guide despite following the reported retry instruction. Ensure failed creation cannot publish an incomplete guide or safely remove only the incomplete file this attempt created. Exercise a failure after creation and verify retry installs the complete guide without risking a replacement user file.

## Risk surfaces and evidence

Examined both manifest callers, guide creation and adoption, digest lifetime across init, failure recovery, CLI preview and summary selection, doctor D2, the amended contracts, guide instructions, migration guidance and the affected test assertions.

PB-04 through PB-06 passed in the read-only environment. The live playbook digest matches its updated edition table. I independently exercised the mixed-result CLI reporting path using an in-memory filesystem simulation. I did not rerun the full suite, physical filesystem race scenarios, package installation or platform-specific descriptor behavior.

The gate reported C8 awaiting this review's resolution and C9 pending O-01. C1 was skipped because no test command was configured for that invocation. O-01 remains an acceptable uncovered product boundary for optional operating material, subject to its existing gate disposition.

## Advisories

The round-one PB-02 refresh-count and PB-04 bullet-position advisories have been taken. The kit's console-summary description at `guides/playbook.md:82` could also name the observed-only count for consistency with the document and registration summaries.

## Scope judgment

The shared implementation remains a reasonable approach. The fixes and outstanding defects belong to the same installation, ownership and evidence chain. No split or approach escalation is warranted.

VERDICT: 5 issues open
