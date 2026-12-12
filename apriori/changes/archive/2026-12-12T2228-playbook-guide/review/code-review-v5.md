# Independent code review — playbook-guide, round 5

**Reviewed revision** `366a09b5c08911a62096f3e0cad91f7835141bb5`, including the split from `dd37a43`, the delivered diff against `v6-dev` (`b930f6d`), and the second edition of the guide.

## Round-four findings

- CR-07: ADDRESSED — The permission-prediction implementation and its additional contract were removed. The original installer's preview limitations remain part of the installation-safety follow-up.
- CR-09: ADDRESSED — The newly introduced pathname cleanup that could delete a replacement user file no longer exists. The original partial-write recovery limitation remains relevant to CR-03.
- CR-11: ADDRESSED — The manifest staging probe and its unsafe collision cleanup were removed entirely.

The library matches `bd146e0` apart from the playbook edition digest. The owner-authorized split is reflected in the delivered code, contracts and tests.

## Judgment on the split

**Splitting installation safety into a separate change is legitimate. Treating all three original findings as independent, non-blocking follow-ups is not supported by the resulting behavior.**

The underlying mechanisms predate this change. Adding a second mandatory installation target changes when those mechanisms execute. I compared both revisions using the same in-memory project states and the actual `init` and `update` implementations from each revision.

| Finding | `v6-dev` | Delivered HEAD |
|---|---|---|
| CR-01 | Outside manifest unchanged | Outside manifest rewritten |
| CR-02 | Concurrent edit reported `modified` and preserved | Concurrent edit reported `updated` and overwritten |
| CR-03 | Refresh succeeds, retry reports `up-to-date` | Refresh throws `EACCES`, retry reports `modified` |

- **CR-01 — Necessary fix for this delivery.** With an existing prototype-walk guide, a locally edited runbook and a valid manifest reached through an outside symlink, the baseline has no refresh requiring manifest persistence. HEAD installs the playbook guide and writes through that link. The new installation introduces an outside-project mutation in a previously non-writing execution. This violates the retained containment requirement in the update delta. Guard manifest persistence before allowing the new installation to trigger it.

- **CR-02 — Necessary fix for this delivery.** In an existing Cursor project where init recreates the missing prototype-walk guide, an edit injected immediately after its first manifest record survives on the baseline. HEAD subsequently creates the playbook guide, and `lib/init.js:138–143` re-hashes the edited prototype-walk guide while recording the second guide. Update then overwrites the edit. This is a regression in the existing guide's protection caused by the additional recording pass. Preserve the original creation digest across subsequent records.

- **CR-03 — Necessary fix for this delivery.** With a stale listed runbook, an already installed prototype-walk guide and a guides directory refusing creation, the baseline refreshes and records the runbook successfully. HEAD refreshes it, attempts the newly required playbook installation, throws, and never persists the refreshed hash. A retry misclassifies the tool's own work. Preserve the completed refresh or refuse before changing targets when the new installation cannot proceed.

The guide's instructional content can be delivered independently of a general installation-hardening project. Its promised installation and upgrade behavior depends on resolving these three demonstrated regressions. The owner can retain the separate `install-safety` change and make the relevant protections delivery dependencies. That does not require reinstating every mechanism attempted during rounds 1–4.

## Second-edition product findings

- **CR-12 — The seed instructions contradict the isolation rule.** `guides/playbook.md:42–51,116`, `test/playbook-guide.test.js:263–267,282–283`. The guide prohibits reading development, test or production systems, then instructs the agent to inspect what the target environment actually holds before preparing the seed. Read-only access still constitutes a read. An agent given the ordinary local-stack request cannot follow both instructions unambiguously. Require the inspection to use an authorized, scrubbed local copy or an approved description of the relevant data shapes. Where neither exists, record the missing coverage. Keep the owner's shared-environment edition distinct from the agent's local execution.

- **CR-13 — The release rehearsal is incompatible with the kit's prescribed starting state.** `guides/playbook.md:61,83,94–99`. The new first chain requires executing the release sequence, including scripts that precede deployment of the new code. The kit's precondition requires the new build running and the migrations already applied, while its one-command sequence goes directly from stack checks and seed to interface and page steps. Following that sequence can bypass the very first-run migration failure the second edition is intended to expose. Define the pre-release baseline, execute the release chain from it, then check the resulting build and migrations before functional steps. State how a rerun restores that baseline. PB-05 currently asserts both incompatible instructions independently.

- **CR-14 — Isolation and cleanup reporting prescribe successful results regardless of observation.** `guides/playbook.md:52,94–96,115–117`. The guide tells the runner to sample outgoing connections and report that none left the machine, then count remaining marked data and report zero. A sample supports a statement about what was observed during that sample. Cleanup can fail, and the kit explicitly supports retaining data. Its listed summary also precedes cleanup. These instructions can produce misleading evidence about isolation or residual data. Require the observed sample scope and result, the actual remaining count, an explicit retained-data outcome when selected, and a failed or unverified result when appropriate. Finalize the run record after those facts are known.

- **CR-15 — PB-05 does not protect important safeguards of the owner's edition.** `test/playbook-guide.test.js:280–287`, `guides/playbook.md:55–56`. The protocol delta requires the shared-environment edition to carry scoped cleanup and rollback. I removed the local rehearsal instruction, the ownership-prefix cleanup instruction and the rollback section from the guide in memory. PB-05 still passed. The test currently checks the heading, responsibility table and non-delivering address while leaving those operational safeguards unprotected. Assert the actual rehearsal, cleanup scope and rollback instructions within the owner's edition.

## Other product and evidence assessment

The second edition materially improves the procedure. Whole-page expectations and reopening saved objects address observable defects that an interface-only check can miss. The independent-expectation rule, corrected-assertion record, coverage mapping, production differences and human-walkable counterpart are useful and consistent with the intended evidence boundary.

The runbook and both operator paragraphs retain owner initiation, local execution, optional status and independent review. The shared-environment edition is compatible with those entry points when understood as separately prepared material for the owner, subject to the execution boundary in CR-12. No new CLI command, gate or default offer was introduced.

PB-04 through PB-06 passed in the read-only environment. The live guide digest matches its registered edition. I examined the updated guide, protocol and installation contracts, changed library callers, operator editions, migration guidance, changelog and affected test assertions. The revision comparisons and mutation checks used in-memory simulations. I did not execute the full filesystem-mutating suite, native platform checks or a real requirement playbook, and did not independently inspect the owner's external source playbooks.

The gate reports C8 blocked on review completion and progress coverage, and C9 pending O-01. C1 was skipped without a configured test command. Those review-record conditions do not determine this product verdict. O-01 remains an acceptable uncovered boundary for the optional guide's effectiveness, subject to its existing gate disposition.

## Advisory

The guide would benefit from naming evidence locations by run as well as step. Its current `OUT/evidence/<step>/` convention leaves the preservation of earlier evidence across reruns unspecified.

## Scope judgment

The owner's decision to separate the installation-safety work is reasonable. The comparative evidence establishes that three parts of that work affect this delivery directly. The second edition also has independently actionable operating-instruction gaps. Neither the guide concept nor the shared two-guide implementation requires abandonment.

VERDICT: 7 issues open
