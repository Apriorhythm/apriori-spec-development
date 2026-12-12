change: release-6-1-1
phase: review                             # ground | specify | build | review | done | abandoned
reviewer-session: 01a26a38-da63-7463-b5c9-6d40ef413a6b                     # the reviewer's resumable session id, the moment round 1 prints it

## Reality Check         # observed / decision / assumption — one line each, as you find them
- observed: source — owner 2026-12-12 approved the R1212 maintenance item「发一个 6.1.1，把今天的 README 带到 npm 页面上」(answer: 做); R1212 consensus `/root/asd-lab/work/astra-discuss/r1212/R1212-CONSENSUS.md` §三: the commitment-boundary text is the one planned product wrap-up, no release of its own — the owner then asked for the patch release so npm shows it
- observed: the text to publish is v6-dev 600a8db (docs only: README/README_cn section + narrowed intro and caption, VISION/VISION_cn pointer; 3 Astra rounds, ACCEPT); since 22da708 (6.1.0) the only other commit is d95cc17 (store bookkeeping: three stale bundles closed in place as abandoned, not packaged — `apriori/` is not in package.json `files`)
- observed: 6.1.0's identity lives in package.json, the RUNBOOK header (CK-11 compares major.minor), CHANGELOG first h2, MIGRATING opening and cli spec requirement「the package's release identity is the current release」with ID-01/ID-06 (test/identity.test.js); ID-07 is version-free
- decision: approach — patch identity only: package.json 6.1.1; RUNBOOK untouched (header stays 6.1, so `apriori update` in a project changes nothing); CHANGELOG `## 6.1.1 — 2026-12-12` with subsections `commitment-boundary` and `release-6-1-1` and an evidence note that adds no new claim; MIGRATING opening one paragraph「6.1.1 is a patch release: nothing to migrate from 6.1.0」; cli requirement MODIFIED in place (same name), ID-01/ID-06 restated, ID-07 unchanged
- observed: Build — identity tests changed first to require 6.1.1: ID-01 and ID-06 red, then 7/7 green after the bump; full suite 923/923 (`node scripts/run-tests.mjs`)
- observed: store bookkeeping before this change (d95cc17): archive-preflight and hotfix-channel closed in place as abandoned; state-switch-completeness-principle was first closed too, which drifted LNG-07 (the frozen 6.1 baseline oracle pins its C3 verdict `legal (mode standard, review)`), so it was restored byte-for-byte to 22da708 and stays `review, 1 open` — its rule already stands in the current RUNBOOK
- observed: `verify --change release-6-1-1` (repository entry `node bin/apriori.js`) = GREEN, exit 0: ID-01/ID-06/ID-07 bound green; MODIFIED INTEGRITY lists the three restated 6.1.0 lines as replaced, as intended; an earlier run was GAPS only because LNG-07 failed before the store fix above
- decision: lineage — committed on v6-dev; after review and archive, draft PR v6-dev→main runs GitHub CI (only on main); then main / release/v6 fast-forward, annotated tag v6.1.1, `npm stage publish` to registry.npmjs.org and the owner approves it on npmjs.com; then push main / release/v6 / tag to origin and judge. The company PC does not need the upgrade (docs only)
<!-- record the lineage as your first line: - decision: lineage — <target branch/line + its merge taboo> -->
- observed: Review round 1 (`review/code-review-v1.md`, Astra = codex gpt-6.3-astra medium, read-only, P3 verbatim) = `1 issues open`: CR-01 — ID-01's packed `check --self` stopped with ERROR (the package ships no `apriori/specs`, lib/check.js:327–333) before CK-11 ran, so its `doesNotMatch(/CK-11/)` proved nothing; pre-existing since 6.0.0. Confirmed by hand: exit 2 without `--specs`
- observed: CR-01 fix — ID-01 now passes an empty temporary spec store via `--specs`, asserts the checker reached `RESULT: PASS|FAIL` (not exit 2) with no CK-11 line, and copies the packed tree with the runbook header set to `0.0` to assert CK-11 fires through the same entry point (`CK-11 RUNBOOK.md: runbook-version 0.0 != package 6.1`); the packed tree's other self-check failures (README links to docs not shipped) are not CK-11's and are not asserted; identity 7/7, suite 923/923
- observed: Review round 2 (`review/code-review-v2.md`, same Astra session resumed) = `VERDICT: no spec-vs-code gaps`; CR-01 ADDRESSED, no new findings, no advisories

## Open                  # substantive unresolved items — one line each, stable id first: - <ID>: <text>

## Next                  # at most three concrete actions; the first is the resume point
- check / gate / archive --write (not piped) → squash onto v6-dev → draft PR v6-dev→main for CI → ff main / release/v6, tag v6.1.1 → npm stage publish → owner approves → push

gates:
  - 2026-12-12T20:23 note: change scaffolded by `apriori new`
  - 2026-12-12T20:27 note: Ground, Specify and Build done: source is the owner's 2026-12-12 approval of the 6.1.1 maintenance item; cli identity requirement MODIFIED for 6.1.1 (ID-01, ID-06; ID-07 unchanged); identity tests red then green; package 6.1.1, CHANGELOG 6.1.1 section, MIGRATING paragraph; runbook untouched; suite 923/923; verify GREEN
  - 2026-12-12T20:29 note: review code-review round 1 (Astra, codex gpt-6.3-astra read-only, P3 verbatim): 1 issues open, CR-01 the packed self-check in ID-01 stopped with ERROR before CK-11 ran
  - 2026-12-12T20:29 note: review-progress code-review round 2 — issues: CR-01; actions: CR-01 ID-01 gives the packed self-check an empty spec store via --specs, asserts it reaches its verdict with no CK-11 line, and asserts a copied packed tree with header 0.0 raises CK-11; evidence: test/identity.test.js; approach: kept — test-only fix, no product change
  - 2026-12-12T20:29 note: review code-review round 2 (same Astra session resumed): no spec-vs-code gaps; CR-01 ADDRESSED; entering check, gate and archive
