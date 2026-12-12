# Code review v6 — playbook-guide

Reviewed `feature/playbook-guide` at `b14240d`, including the round-six fix and the cumulative change against `v6-dev`.

## Round-five findings

- CR-01: ADDRESSED — `manifestFile()` checks the manifest itself before reading or writing it. PB-07 exercises the original outside-manifest scenario, other link and non-file cases, and an ordinary manifest. The original scenario now stops before installing the second guide and preserves the outside file.
- CR-02: ADDRESSED — `init` retains each created file's first recorded digest across subsequent recording passes. PB-09 injects the edit between the two guide records and checks both ownership and subsequent protection of the edit. The original scenario again behaves like `v6-dev`.
- CR-03: NOT ADDRESSED — The original stale-runbook scenario is fixed, but a failed playbook installation can still leave an earlier prototype-walk refresh unrecorded. The new ordering also introduces the same failure when the subsequent runbook refresh is denied. See below.
- CR-12: ADDRESSED — §3 identifies three permitted sources of data-shape information, expressly prohibits calling the environment to obtain it, and requires disclosure when the information is unavailable. PB-05 checks both the instruction and the fallback.
- CR-13: ADDRESSED — §5 establishes the pre-release baseline, executes the release chain before checking the deployed build and migrations, and distinguishes a one-time release rehearsal from a repeatable one when restoration is unavailable. PB-05 checks these instructions.
- CR-14: ADDRESSED — §§3 and 5 require the observed isolation sample and cleanup result, distinguish retained data and unavailable observations, and finish the run record after cleanup. PB-05 checks the reporting rules and execution order.
- CR-15: ADDRESSED — PB-05 now checks the owner's-edition section itself for prior local rehearsal and its retained record, cleanup confined to the designated prefix, and rollback. Removing the rehearsal instruction in memory caused the assertion to fail.

## Substantive finding

### CR-03 — A completed guide refresh can still lose its ownership record

**Location:** `lib/update.js:84–149,190`, `lib/managed.js:173–176,234–250`, `test/playbook-guide.test.js:427–451`, update delta PB-08.

The guide loop performs installations and in-place refreshes in the same pass. The prototype-walk guide comes first. Its refresh writes the file immediately and updates the digest held in memory. The manifest is persisted only after the remaining guides, runbook and other targets have been processed.

Consider an existing project with an older, unmodified, listed prototype-walk guide, an older listed runbook, and no playbook guide or entry for it. The existing guide is writable, but the directory refuses creation of another file. This is a valid permission arrangement on a filesystem supporting in-place guide refresh.

I compared `v6-dev` and HEAD through their actual update functions using an in-memory filesystem model, the shipped prototype-walk edition from `9020f02`, and an injected creation denial.

| Observation | `v6-dev` | HEAD |
|---|---|---|
| First run | Refreshes and records the existing targets | Refreshes prototype-walk, then throws `EACCES` creating playbook |
| Prototype-walk digest matches its manifest entry afterward | Yes | No |
| Retry after removing the denial | `up-to-date` | `modified` |

The existing guide was never edited by the user. Nevertheless, HEAD subsequently treats the tool's own completed refresh as a local modification and withholds future refreshes.

The reordered runbook introduces a second route to the same defect. With the older listed prototype-walk guide and a runbook whose write is denied, `v6-dev` stops before refreshing the guide. HEAD refreshes it first. After permissions are restored, the respective retries report the guide `updated` and `modified`.

**Contract and evidence.** The update delta explicitly promises that a failed first installation leaves nothing refreshed but unrecorded. MIGRATING makes the same promise. PB-08 starts with an already-current prototype-walk guide, so its successful runbook assertion cannot establish that broader guarantee. Its failure injection is sufficient to expose the first defect if the existing guide also needs refreshing.

Both cases concern permissions already present when the command examines the project. The earlier guide write completes successfully. Neither case requires a concurrent substitution, a partial write, or a dry-run prediction. They fall within this delivery's stated boundary.

**Suggested fix.** Separate first-install work from in-place refreshes so a failed first installation cannot strand a completed refresh. Preserve the ownership record of any existing guide successfully refreshed before a later target fails, including the runbook, while respecting the existing adoption rules. Extend the failure-and-retry evidence to include an older listed prototype-walk guide and the subsequent runbook failure. Assert the guide's bytes, manifest digest and retry classification together.

This remains one open finding concerning ownership consistency across the newly ordered operations. It does not require bringing the broader install-safety mechanisms back into this delivery.

## Other review conclusions

The manifest and init fixes are proportionate to the regressions identified in round five. The guide revisions resolve the four outstanding operating-instruction and assertion findings. I found no further substantive discrepancy between the revised guide, the runbook's optional delegation, and the operator instructions.

The owner's split remains legitimate. The remaining defect can be resolved within the existing two-guide delivery and demonstrated through the ordinary installation, refresh and retry evidence chain. No further split or change of approach is warranted.

## Risk surfaces and evidence

**Examined**

- The cumulative and round-six product diffs, applicable behavior deltas, flow-state boundaries and gate output.
- Manifest containment and link handling, the init recording lifecycle, guide installation and refresh ordering, shared manifest state, adoption and retry behavior.
- The guide's operating instructions, shared-environment authorization boundary, release rehearsal, evidence retention, cleanup reporting, and consistency with the runbook and operator documentation.
- PB-01 through PB-09 assertion coverage and the affected entry points. PB-04, PB-05 and PB-06 passed in the read-only environment. The comparative in-memory probes reproduced the original round-five states and the remaining CR-03 failure.

**Not independently established**

- The complete reported 932-test run and GREEN verification were not rerun here. The gate invocation skipped its test-command check.
- Native behavior across all supported operating systems and filesystem implementations was not exercised.
- O-01 remains an acceptable uncovered boundary. The first real requirement playbook produced by following the guide has yet to establish its practical quality.
- FU-01 remains appropriate for `install-safety`. Concurrent path replacement, the first post-creation digest window, partial-write recovery, broader dry-run prediction and mixed failure reporting are new asks outside this delivery's stated protection boundary.

## Advisories

None additional. The per-run, per-step evidence layout addresses the previous advisory.

VERDICT: gaps found
