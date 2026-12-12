<!-- apriori-base: sha256:d30b980193d27714436fa64a8e1380282ddedaea026d84f8047cf5703301dea7 -->
# Delta — init (playbook-guide)

## MODIFIED Requirements

### Requirement: init records what it creates in the managed manifest
`apriori init` SHALL maintain `apriori/managed.json` entries ONLY for files it actually creates in a run: a fresh init records the runbook, the two guides (prototype-walk and playbook) and each command file it wrote; init for an additional tool merges into a valid existing manifest preserving entries it didn't touch; a command file that already existed on disk is skipped as today and gains NO entry (existing content is never blind-adopted). When init creates a file that is absent on disk — including a manifest-listed file the user deleted as the prescribed cure — the entry is written/replaced with the hash of the bytes just written, so the next update sees `up-to-date`, not `modified`. Each entry is written the moment its file is created, so a run that fails at a later step leaves everything it created recorded (init never adopts what it finds, so an unrecorded file of its own would otherwise stay `unmanaged` on every retry). `init --dry-run` never writes or modifies the manifest (it reports would-be entries). A hygiene-invalid manifest (per the update module's rules) makes init exit nonzero before scaffolding or merging anything. A project with no manifest whose runbook predates the run as a regular file inside the project (initialized before `managed.json` existed, or its manifest deleted) is mid-migration: init records what it creates exactly as above and marks the manifest `"adoptPending": true` so that `apriori update`'s adoption on proof, which a manifest of only this run's files would otherwise end, still runs once (reported as `created (adoption pending — …)` / `merged (adoption pending — …)`); a later init keeps the mark; a runbook path that is a directory or a symlink sets none. Init itself still adopts nothing it finds.

#### Scenario: IN-13 fresh init writes the manifest for exactly what it created
- WHEN `apriori init --tools <t>` scaffolds a new project
- THEN `apriori/managed.json` lists the runbook, the two guides and the created command file(s) with hashes of the written bytes, and nothing else; and when a fresh `--tools claude,cursor` run throws after Claude's command files were written (`.cursor` is a file), the manifest already lists the runbook, the guides and both Claude command files, and once the obstruction is gone `apriori update` reports those commands `up-to-date`, not `unmanaged`

#### Scenario: IN-14 add-tool init merges without adopting bystanders
- WHEN init runs for an additional tool in a project where another tool's command path already carries a user file
- THEN the new tool's created file gains an entry, existing entries are preserved, and the pre-existing user file gains no entry (a later update reports it `unmanaged`)

#### Scenario: IN-15 the delete-and-reinit cure closes cleanly
- WHEN a managed file was locally modified, deleted, and `apriori init --tools <t>` recreates it
- THEN the manifest entry is refreshed to the recreated bytes and the next update reports `up-to-date`

#### Scenario: IN-16 init dry-run leaves the manifest alone
- WHEN `apriori init --dry-run` runs fresh or for an additional tool
- THEN the manifest is not created or changed, while the report shows the would-be entries

#### Scenario: IN-17 a hygiene-invalid manifest blocks init
- WHEN `apriori/managed.json` exists but is invalid per the hygiene rules
- THEN init exits nonzero naming the defect and writes nothing

#### Scenario: IN-21 init on a project without a manifest marks it mid-migration; update adopts, then clears the mark
- WHEN a project an older CLI initialized (no `managed.json`, an older runbook, no guide) runs `apriori init --tools claude,codex` with `--dry-run`, then for real, then init again; then (with one listed codex command edited) `apriori update --dry-run`, an update that throws midway, and an update that completes; then an unlisted command with shipped bytes appears; separately when the runbook path is a directory during init and is repaired before retrying, when a partial manifest an older init wrote is marked by hand, and when the mark is not a boolean
- THEN the dry init reports `created (adoption pending — …)` and writes nothing; the real init records codex's commands and the guides at once and marks the manifest; the later init keeps the mark; the dry update writes nothing; the throwing update keeps the mark (the runbook it already refreshed stays unrecorded); the completed update adopts the runbook and Claude's commands, reports the edited listed command `modified`, clears the mark, and records every entry it adopted or refreshed as the hash on disk (the edited listed command keeps its earlier hash); afterwards the unlisted shipped-bytes command is `unmanaged`; the directory-runbook project gets no mark, records what init created, and after the repair update reports those commands `up-to-date`; the hand-marked partial manifest adopts the runbook and Claude's commands while its edited listed entry stays `modified`; a non-boolean mark is refused naming `adoptPending`; and a fresh project and an ordinary add-tool init carry no mark

## ADDED Requirements

### Requirement: init installs the playbook guide as a second managed file
The package SHALL ship `guides/playbook.md` (under the `guides/` entry of `package.json`'s `files`), and `apriori init` SHALL install it as `apriori/guides/playbook.md` beside the prototype-walk guide, by the same rules and in the same pass: one exact tool-owned file, never the directory around it; recorded in `apriori/managed.json` the moment it is created; created exclusively, so a file already at the path is left alone and gains no entry; a symlink, a directory or another non-file at the path, anything but a plain directory at `apriori/guides`, or a path resolving outside the project is skipped with the reason; `--dry-run` writes nothing. Each guide is judged on its own: what blocks or occupies one guide's path does not stop the other from being installed and recorded. The digest of each file init creates is read once, when that file is recorded, and kept for the rest of the run: recording a later file never re-reads an earlier one, so an edit made to an earlier file in between does not become its recorded baseline.

#### Scenario: PB-01 init installs the playbook guide byte-for-byte beside the prototype-walk guide and records it, and skips what is not its own
- WHEN `apriori init --tools claude` runs in a new project, in a project that already has a user file at `apriori/guides/playbook.md`, in one where a directory sits at that path, and with `--dry-run`
- THEN the new project gets both guides byte-identical to the package's `guides/playbook.md` and `guides/prototype-walk.md`, each with its manifest entry; the user file is untouched and gains no entry while the prototype-walk guide is still created and recorded; the directory is skipped with a reason naming `apriori/guides/playbook.md`, nothing is recorded for it, and the prototype-walk guide is still created; the dry run reports the creation and writes nothing

#### Scenario: PB-09 init keeps each created file's digest for the run: recording the second guide never re-reads the first
- WHEN `apriori init` runs on an existing project whose two guides are missing and unlisted, the prototype-walk guide is edited right after it is recorded and before the playbook guide is created and recorded, and `apriori update` runs afterwards
- THEN both guides are reported `created`; the prototype-walk guide's entry is the digest of the package's bytes, not of the edited file, and the playbook guide's entry is the digest of its package bytes; and the update reports the prototype-walk guide `modified` and leaves the edit in place

## Notes

Owner 2026-12-12 (R1212 maintenance: 「剧本…我想要加入」, then 「先写剧本指南」): a requirement playbook is added the way the prototype walk was — one guide the runbook references, installed and managed by the same code path, generalized from one guide to a list of two. The manifest requirement is restated because a fresh init now records two guides.
