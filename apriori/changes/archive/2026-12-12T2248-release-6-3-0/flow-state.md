change: release-6-3-0
phase: review                             # ground | specify | build | review | done | abandoned
reviewer-session: 01a26ab6-78ec-7973-a42a-d80eaa02afd1                     # the reviewer's resumable session id, the moment round 1 prints it

## Reality Check         # observed / decision / assumption — one line each, as you find them
- observed: source — owner 2026-12-12 (asd-lab main session), asked whether to release the playbook guide and told that「6.2」names a retired working stage:「发版 6.3.0，但是，公司还有一个 session 正在开发，会影响到吗？影响不到的话就升级」
- observed: what is released — v6-dev ceb4f15 = 6.1.1 (b930f6d) plus one change, `playbook-guide` (archive 2026-12-12T2228-playbook-guide; 8 review rounds, last verdict no spec-vs-code gaps); between v6.1.0 and v6-dev the only library files that differ are lib/doctor.js, lib/init.js, lib/managed.js and lib/update.js — verify, gate, archive, note, status and check are byte-identical, so a project mid-change is not affected by the upgrade until `apriori update` is run in it
- observed: where the identity lives — package.json, the RUNBOOK header (CK-11 compares major.minor), CHANGELOG first h2, MIGRATING opening, cli requirement「the package's release identity is the current release」with ID-01/ID-06 (test/identity.test.js); the one `### Unreleased since 6.1.1 · playbook-guide` heading must move under the new release
- observed: 6.2 — MIGRATING carries one 6.2-stage section (ID-03), CHANGELOG a「6.2 code layer」subsection of 6.0.0 (ID-04), and ID-06 forbids the string `6.2` in runtime messages; a release numbered 6.2.0 would read as that stage
- decision: approach — a minor release numbered 6.3.0: package.json 6.3.0; RUNBOOK header `runbook-version: 6.3` (header only — P3 unchanged by hash, PB-04/PW-04 keep passing); CHANGELOG `## 6.3.0 — 2026-12-12` carrying `playbook-guide` (moved from under 6.1.1, the `Unreleased since` prefix dropped) and `release-6-3-0`, a note that there is no 6.2.0 and an evidence note that the guide is not yet exercised; MIGRATING opening one paragraph (minor release, no 6.2.0, run `apriori update`); cli requirement MODIFIED in place (ID-01, ID-06 restated; the Unreleased rule now reads `since 6.3.0`; ID-07 unchanged)
- observed: Build — identity tests changed first: ID-01 and ID-06 red; after the bump 7/7; suite 932/932 (`node scripts/run-tests.mjs`)
- decision: lineage — feature/release-6-3-0 from v6-dev ceb4f15; after review and archive squash onto v6-dev, draft PR v6-dev→main for GitHub CI, then main / release/v6 fast-forward, annotated tag v6.3.0, `npm stage publish` to registry.npmjs.org, the owner approves on npmjs.com, and only after npm shows 6.3.0 are main / release/v6 / the tag pushed (the 6.1.1 run pushed before npm was live; not repeated)
<!-- record the lineage as your first line: - decision: lineage — <target branch/line + its merge taboo> -->
- observed: Review round 1 (`review/code-review-v1.md`, Astra = codex gpt-6.3-astra high, read-only, P3 verbatim) = `1 issues open`: CR-01 — ID-06's `## 6.2` guard needed a trailing dot (a bare `## 6.2` heading passed) and its subsection checks used `\\b`, which a longer name such as `playbook-guide-follow-up` also satisfies. Fixed: the guard is `^## 6\\.2(?![0-9])`, and a subsection name must be followed by a space, a colon or the end of the line; the reviewer's three mutations (append `## 6.2`; rename to `playbook-guide-follow-up`; rename to `release-6-3-0-rc:`) now fail ID-06, checked by hand; identity 7/7, suite 932/932
- observed: Review round 2 (`review/code-review-v2.md`, same session, high) = `VERDICT: no spec-vs-code gaps`; CR-01 ADDRESSED, the reviewer reproduced six mutations failing ID-06; no new finding

## Open                  # substantive unresolved items — one line each, stable id first: - <ID>: <text>

## Next                  # at most three concrete actions; the first is the resume point
- review (Astra, high) → check / gate / archive --write → squash onto v6-dev → draft PR for CI → tag / stage publish / owner approval / push

gates:
  - 2026-12-12T22:42 note: change scaffolded by `apriori new`
  - 2026-12-12T22:44 note: Ground, Specify and Build done: owner 2026-12-12 asked for 6.3.0; cli identity requirement MODIFIED (ID-01, ID-06; ID-07 unchanged); identity tests red then green; package 6.3.0, runbook header 6.3, CHANGELOG 6.3.0 section with playbook-guide moved under it, MIGRATING paragraph; suite 932 of 932
  - 2026-12-12T22:47 note: review code-review round 1 (Astra, codex gpt-6.3-astra high, read-only, P3 verbatim): 1 issues open, CR-01 ID-06 accepted a bare 6.2 heading and longer subsection names; fixed, the reviewer's three mutations now fail
  - 2026-12-12T22:47 note: review code-review round 2 (same Astra session, high): no spec-vs-code gaps; CR-01 addressed; entering check, gate and archive
