# Code review v1 — release-6-3-0

**Reviewed:** `v6-dev...HEAD` (`ceb4f15` → `2788120`).

## Substantive findings

### CR-01 — ID-06 accepts CHANGELOG headings that violate its scenario

**Location:** `test/identity.test.js:143–150`

The new assertion against `## 6.2` requires a trailing period. It catches `## 6.2.0` but misses a literal `## 6.2` heading outside the five positions checked separately. The required subsection assertions use `\b`, which also matches before a hyphen, allowing a differently named change to satisfy the assertion.

I confirmed that ID-06 passes with each of these independent, in-memory mutations of the actual CHANGELOG:

- Append `## 6.2` after the existing release history.
- Rename `### playbook-guide` to `### playbook-guide-follow-up`.
- Rename `### release-6-3-0:` to `### release-6-3-0-rc:`.

**Risk:** The release identity test can remain green when a forbidden release heading exists or a required subsection has been replaced. These are explicit ID-06 outcomes. The current CHANGELOG itself is correct.

**Suggested fix:** Reject the retired `6.2` heading at a version boundary, including the bare form. Match complete subsection names using the actual heading delimiters, such as whitespace, a colon or end of line. Confirm that the mutations above fail ID-06.

## Risk surfaces examined

- **Release identity.** The package declares `6.3.0`, the real CLI prints `6.3.0`, and the runbook header reads `6.3`. The runbook body is unchanged. CK-11 accepted the current header and rejected the previous `6.1` header against this package.
- **Packed entry points.** ID-01 exercises the packed executable, fresh installation, update output and installed runbook equality. Its negative control changes the packed header and requires the corresponding CK-11 diagnostic. The successful check must reach a verdict, preventing an early checker error from satisfying the absence assertion.
- **Release documentation.** The guide entry has moved into 6.3.0, the earlier release sections retain their evidence notes, and MIGRATING explains the skipped number and upgrade command. Restoring the former `Unreleased since 6.1.1` heading failed ID-06 as expected.
- **Compatibility and safety.** No executable implementation, permission boundary, external input processing, logging or dependency changes appear in this diff. The skipped number is consistent with the historical working-stage record.
- **Open boundaries.** `## Open` is empty. The gate reports the expected contract mutation, skips C1 without a configured test command and blocks C8 pending completion of this review. None identifies an additional product defect.

## Verification limits

ID-03 through ID-07 passed independently in the read-only environment. I inspected ID-01 and its production entry points without rerunning its temporary-directory and package-extraction workflow. I did not independently reproduce the reported full-suite result, perform registry publication, or reopen the separately reviewed playbook-guide implementation.

## Scope judgment

The release identity change is cohesive and independently reviewable. The implementation matches the current release values. CR-01 is a localized evidence gap that can be resolved within the existing approach. No split or escalation is warranted.

## Advisories

None.

VERDICT: 1 issues open