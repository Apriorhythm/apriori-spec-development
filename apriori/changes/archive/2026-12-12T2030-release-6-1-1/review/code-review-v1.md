# Code review v1 — release-6-1-1

**Reviewed range** `v6-dev...d35be154070e0fac0a7322fb4fc88e90277fddc3`

## Substantive findings

### CR-01 — ID-01 passes without executing CK-11 on the packed artifact

**Description.** `test/identity.test.js:56–58` runs `check --self` in the extracted package and asserts only that stdout contains no `CK-11` diagnostic. The package allowlist (`package.json:13–21`) excludes `apriori/specs`. The checker requires that directory by default and returns exit 2 with `RESULT: ERROR` when it is absent (`lib/check.js:321–334`). Execution therefore stops before the CK-11 call at `lib/check.js:399`. The negative assertion accepts this error.

**Risk.** ID-01 explicitly requires evidence that CK-11 raises nothing on the packed tree. The test independently establishes that the current version and header agree, but its packed checker assertion cannot establish that CK-11 evaluated them. A reported green ID-01 conceals this missing execution. The defect predates this patch and remains directly relevant because the modified requirement restates that guarantee for 6.1.1. It is independent of sandbox restrictions.

**Suggested fix.** Supply a valid temporary spec directory through `--specs` while retaining the extracted package as the checker's working directory. Assert that the checker completes its checks, rejecting early errors, and that CK-11 raises no diagnostic. Demonstrate that a mismatched packed runbook header produces a CK-11 diagnostic through the same entry point. No production packaging or checker behavior change is necessary.

## Risk surfaces examined

- **Release identity.** `package.json` declares `6.1.1`. The repository entry point prints `6.1.1`. Both the version command and update summary obtain their version from package metadata. The runbook header remains `6.1`, consistent with CK-11's major/minor comparison.
- **Installed content and update.** Traced the packaged runbook source through `init` and `update`. The runbook and managed content are unchanged from the 6.1.0 baseline. ID-01 checks the packed and installed copies for equality and checks the update summary. Its packed self-check has the gap above.
- **Documentation identity.** ID-06 checks the required release ordering, new subsections, retained 6.1.0 subsections, evidence qualifications, migration opening and retired-stage runtime strings. The changed documents satisfy those requirements.
- **Installation identity.** ID-07 remains applicable. The installation instructions retain the published package name and the CI major-version pin.
- **Safety and scope.** The diff introduces no runtime input handling, authorization boundary, logging surface, executable interpolation, persistence mechanism or replacement implementation. No new safety defect was identified. The release remains a coherent patch-identity change that can be demonstrated through one repeatable evidence chain. No split or approach escalation is warranted.
- **Uncovered boundaries.** `## Open` is empty. The requested gate reports C1 skipped because no test command was supplied and C8 blocked pending completion of this review. Neither is counted as a product defect.

## Risk surfaces not examined

I did not independently rerun the full suite, construct a tarball, exercise registry publication or inspect the resulting npm page. I did not reopen the separately reviewed README/VISION content or assess unrelated historical changes. The packed-check finding follows from the package allowlist and checker control flow.

## Advisories

None.

The release values and scope are consistent. Review readiness remains incomplete because one explicitly required packed-entry-point assertion accepts an early checker error.

VERDICT: 1 issues open