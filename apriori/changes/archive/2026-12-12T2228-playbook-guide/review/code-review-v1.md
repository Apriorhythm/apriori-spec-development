# Independent code review — playbook-guide, round 1

**Reviewed revision** `bd146e02ecff3730763f35822dbb173f30cd6d11` against `v6-dev`.

## Substantive findings

- **CR-01 — Manifest writes can escape the project.** `lib/managed.js:67–72,97–104`, `lib/update.js:108–110,188`. A valid existing manifest reached through a symlink outside the project passes validation. Installing the second guide makes the manifest dirty, and `writeManifest` follows that symlink when writing. A dangling manifest symlink is also treated as an absent manifest. This violates the update contract's containment guarantee even without a concurrent directory swap. The existing escape test exercises a listed command path, leaving the manifest itself uncovered. Reject unsafe manifest paths before touching targets in both `init` and `update`, and ensure persistence cannot write through a redirected manifest. Exercise this through a first-install run with an outside sentinel.

- **CR-02 — First installation can record ownership of bytes the tool never wrote.** `lib/managed.js:217–234`, `lib/init.js:138–143,156–159,199`, `lib/update.js:108–110`. The exclusive create protects the write, but both callers subsequently reopen the destination by pathname to hash it. Init additionally rehashes every previously created file whenever it records another file. If the new guide is replaced or edited after creation, the replacement can become the recorded baseline. A subsequent update can then overwrite that user content as an unmodified managed guide. A substituted symlink also bypasses the no-follow read used for existing guides. Preserve the digest of the exact buffer successfully written and retain that digest across subsequent manifest writes. Exercise replacement after successful creation, including during a later init record. PW-01's existing injection occurs before creation and cannot expose this failure.

- **CR-03 — A failed second-guide installation can strand an already refreshed runbook.** `lib/update.js:66–72,85,108,188`. On an ordinary older managed project, let the listed runbook need refreshing and the existing guides directory permit reads but deny creation. Update rewrites the runbook, then the new playbook installation throws. The runbook's new hash never reaches the manifest. After permissions are repaired, retry classifies the tool's own runbook as locally modified and stops refreshing it. This compromises the prescribed upgrade path and the requirement to re-hash successful writes. Preserve completed listed-file refreshes across a later failure while retaining the existing end-of-pass semantics for adoption. Verify the retry with an injected installation failure after a real runbook refresh.

- **CR-04 — The guide leaves an exception to its source-derived expectation rule.** `guides/playbook.md:32,58,95`. The first hard constraint allows a step whose expectation was read from the code to remain marked as such. The guide never excludes that step from passed totals or covered requirement points. This permits a self-confirming check to contribute to the evidence delivered to the owner, contrary to PB-05 and the runbook's explicit rule. Require an independent expectation before a step can count as passed or covered. An observation without one belongs under unresolved or not covered until its basis is established.

- **CR-05 — PB-05 does not establish several required operating safeguards.** `test/playbook-guide.test.js:258–281`. I reran the existing PB-05 test with the made-up-data rule, the per-step evidence instruction and the record-before-classification instruction removed from its input in memory (`guides/playbook.md:43,79,86`). It still passed. The hard-constraint assertions also check headings without establishing the scrubbing instructions beneath them. These are substantive parts of the guide's behavior contract. Assert the actual operating instructions, including evidence scrubbing before persistence and the treatment of unsupported expectations. Edition membership protects byte identity but cannot establish those semantics when a new digest is registered.

## Risk surfaces examined

- Both guide registrations, package inclusion, shipped-edition hashes, adoption separation, existing-file protection, manifest hygiene, first installation, refresh, dry-run and recovery behavior.
- The shared descriptor and hard-link protections, existing adversarial tests, doctor D2's runbook-dependent findings, and CLI reporting.
- Runbook placement, owner initiation, unchanged prompts, absence of a new gate, guide instructions, both operator editions, troubleshooting, migration and release identity.
- Scenario assertions against their stated behavior. The read-only PB-04, PB-05 and PB-06 tests passed. Both live guide digests match their registered editions.

The requested gate reported C8 awaiting completed review evidence and C9 pending O-01. C1 was skipped because no test command was configured for that invocation. I did not independently rerun the full suite, package installation, filesystem-mutating scenarios or platform-specific descriptor behavior.

**O-01 is an acceptable uncovered product boundary for this delivery.** The optional guide makes no demonstrated effectiveness claim and no gate consumes a playbook. First use remains useful evidence for a subsequent assessment. The current pending item still requires disposition under the existing gate rules.

## Scope judgment

One evidence chain can establish this change. The shared guide machinery, installed instructions and operator entry point belong together. The release-heading adjustment is narrow and consistent with recording an unreleased change. No split or approach escalation is warranted.

## Advisory

PB-02 checks the CLI's creation line and absence of the all-matched summary, but does not assert the promised numeric refresh count. PB-04 similarly checks relative placement after an archive bullet without establishing that the playbook bullet is the final bullet. Tightening those assertions would make regressions easier to detect.

VERDICT: 5 issues open