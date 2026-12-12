<!-- apriori-base: sha256:9bffd4a8b445054240894328ead01f58bce67ba0f2cd9bc4c71f21cf686fde91 -->
# Delta — cli (playbook-guide)

## MODIFIED Requirements

### Requirement: the package's release identity is the current release
The package SHALL identify itself as release `6.1.1` everywhere a reader meets a version: `package.json` and `apriori --version` say `6.1.1`; the packaged runbook's header says `runbook-version: 6.1` (CK-11 compares major.minor, and a patch release leaves a project's copy as it is); the CHANGELOG's first second-level heading is the `6.1.1` release, then `6.1.0`, `6.0.0` and `5.0.0`; every entry written since 6.0.0 is a subsection of a release — a change that lands after `6.1.1` and before the next release is a `### Unreleased since 6.1.1 · <name>` subsection of the `6.1.1` section, and no other `### Unreleased since` heading and no `## Unreleased` heading above `5.0.0` exists; the `6.1.1` section says it changes neither the CLI nor the runbook and states the evidence as it stands, including that an archived change that passed review can still contain defects, and the `6.1.0` section keeps its subsections and its note that the stored-value result is not a general guarantee of zero data loss; MIGRATING's opening names 6.0.0 as the first release of the 6 line, 6.1.0 as a minor release with nothing to migrate from 6.0.0 and 6.1.1 as a patch release with nothing to migrate from 6.1.0, and no section is labelled `(Unreleased)`; and no runtime message names the retired working stage `6.2`.

#### Scenario: ID-01 in the packed directory, --version, the runbook header, the installed copy and update's target agree
- WHEN the package is packed with `npm pack` and, from the packed `bin`, `--version`, `init --tools claude --yes` in a fresh project, `update` there and `check --self` in the packed tree are run
- THEN `--version` prints `6.1.1`, the packed runbook header is `6.1` and byte-identical to the source runbook and to the project's installed copy, `update` reports the runbook up-to-date and `everything already matches apriori-cli 6.1.1`, and CK-11 raises nothing

#### Scenario: ID-06 6.1.1 is the release identity everywhere a reader meets it
- WHEN `package.json`, the `RUNBOOK.md` header, the `CHANGELOG.md` second-level and third-level headings, the `MIGRATING.md` opening and every `lib/` and `bin/` source with its comments stripped are read
- THEN the version is `6.1.1` and the header `6.1`; the CHANGELOG's `## ` headings run `6.1.1 — 2026-12-12`, `6.1.0 — 2026-11-01`, `6.0.0 — 2026-10-23`, `5.0.0`, with no `## Unreleased` before `5.0.0`, and every `### Unreleased since` heading reading `### Unreleased since 6.1.1 · <name>` inside the `6.1.1` section; the `6.1.1` section carries the subsections `commitment-boundary` and `release-6-1-1`, says there is no change to the CLI or the runbook and that an archived change that passed review can still contain defects; the `6.1.0` section still carries `gates-note-command`, `runtime-evidence-not-reviewable`, `discriminating-examples`, `ground-writeback-trace`, `writeback-fate-default`, `source-conflict-entry-points`, `preserve-source-outcomes` and `release-6-1-0` and says the stored-value result is not a general guarantee of zero data loss; MIGRATING says 6.0.0 is the first release of the 6 line, 6.1.0 is a minor release with nothing to migrate from 6.0.0 and 6.1.1 is a patch release with nothing to migrate from 6.1.0, and carries no `(Unreleased)`; and no source string contains `6.2`, while `lib/gate.js` carries `retired in 6.0 — nothing is read` and `ledger retired in 6.0 — open items live in ## Open`

#### Scenario: ID-07 every install line a reader meets installs the published package
- WHEN README.md, README_cn.md, RUNBOOK.md, docs/ci.md, docs/ci_cn.md, MIGRATING.md, every file under docs/, guides/ and templates/ are read
- THEN README's Quickstart block and its install sentence, RUNBOOK §0 and both CI pages carry `npm i -g apriori-cli` (the CI pages as `apriori-cli@6`), and none of the files contains `github:Apriorhythm/apriori-spec-development` or `#v6-dev`

## Notes

release-6-1-1 forbade every `### Unreleased since` heading, which is right at a release and wrong the day after: the first change after 6.1.1 needs a place in the CHANGELOG. The 6.0.0-era convention is restored for entries after 6.1.1.
