### Requirement: apriori init scaffolds the workflow and per-tool pointers
`apriori init` SHALL scaffold the single `apriori/` root and write a thin pointer to the self-contained runbook in each selected AI tool's native location and format, selected explicitly via `--tools` (there is no interactive menu), without ever overwriting existing files silently.

#### Scenario: IN-01 detects present tools and names them in the guidance
- WHEN the project already contains a tool's own high-confidence marker (CLAUDE.md, .cursor/, .github/copilot-instructions.md, …)
- THEN detection finds that tool — the missing `--tools` refusal names it (IN-20) and `doctor` D4 watches its pointers

#### Scenario: IN-18 low-confidence markers attribute no tool
- WHEN the project carries only an ambiguous marker — a `.github/` dir without `copilot-instructions.md`, or an `AGENTS.md` that any of several tools could have written
- THEN detection attributes NO tool to it (no mis-add), while a genuinely present tool is still found by its own marker (`.github/copilot-instructions.md`, `.codex/`, `.opencode/`)

#### Scenario: IN-19 explicit --tools is unchanged by detection
- WHEN the same `--tools` selection runs in a project with misleading markers and in one without
- THEN the scaffold actions are identical, no file is written for an unselected tool, and a user-owned `AGENTS.md` is untouched unless codex or opencode was selected

#### Scenario: IN-02 the tool universe is the six supported tools
- WHEN any selection is validated
- THEN the known-tool universe is exactly {Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, Windsurf}

#### Scenario: IN-03 non-interactive via flags
- WHEN run with `--tools a,b --test-cmd "…" --yes`
- THEN it scaffolds without prompting (CI-friendly)

#### Scenario: IN-20 no interactive menu — every selection cell has an explicit outlet
- WHEN `init` runs on a TTY or off one, with no `--tools`, an empty `--tools`, a single tool or several
- THEN missing/empty `--tools` is a refusal (exit non-zero) whose message names the flag, the known tools and the DETECTED tools (a genuinely present tool is never silently left unconfigured); a valid selection installs completely for every selected tool — no cell ever produces a silent partial install

#### Scenario: IN-04 the protocol is written once; tools get pointers
- WHEN any set of tools is selected
- THEN `apriori/runbook.md` is written once, **byte-identical to the package's own `RUNBOOK.md` (single source — no separate template copy to drift)**, and each tool gets only a pointer to it (no protocol duplication)

#### Scenario: IN-05 per-tool native location and format
- WHEN a tool is selected
- THEN its pointer lands at that tool's path in its format (e.g. Cursor → `.cursor/rules/apriori.mdc` with MDC frontmatter; Claude Code → `CLAUDE.md` + `.claude/commands/apriori.md`; AGENTS.md shared by Codex/OpenCode)

#### Scenario: IN-06 additive and non-clobbering
- WHEN a target file already exists
- THEN init appends the pointer (rules files) or skips with a notice (runbook), never silently overwriting; re-running is safe

#### Scenario: IN-07 preview before writing
- WHEN about to write
- THEN it lists every file it will create or touch and asks to proceed (skippable with --yes)

#### Scenario: IN-08 reports command-level vs rule-level entry honestly
- WHEN a selected tool has no slash-command mechanism (e.g. Cursor, Copilot)
- THEN init states that tool gets a rule-level entry (point the agent at the runbook), not a `/apriori` command

#### Scenario: IN-09 --language pins a language in the scaffolded config
- WHEN init runs with `--language 中文` on a project without an existing config
- THEN the scaffolded `apriori/process-config.md` has its `language` field set to `中文` (default is `auto` = match the human); an existing config is never overwritten

#### Scenario: IN-11 a gitignored scratch dir for ephemeral instruments
- WHEN init scaffolds the `apriori/` root
- THEN it creates `apriori/tmp/` and an `apriori/.gitignore` containing `tmp/`, so P7 screenshot self-checks and similar ephemeral instruments never enter version control; an existing `.gitignore` is never overwritten

#### Scenario: IN-12 --test-cmd is persisted, not parsed-and-dropped
- WHEN `apriori init --test-cmd "<cmd>"` creates a fresh process-config
- THEN the config gains a `test-cmd` row that `apriori verify` uses as its default test command; an existing config is never rewritten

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

### Requirement: init installs the prototype-walk guide as one managed file
The package SHALL ship `guides/prototype-walk.md` (listed in `package.json`'s `files`), and `apriori init` SHALL install it as `apriori/guides/prototype-walk.md` — one exact tool-owned file, never the directory around it — recording it in `apriori/managed.json` like the runbook — the moment it is created, as every file init creates is recorded. Init never overwrites: the guide is created exclusively, so whatever appears at the path after the checks (a file, a symlink) is never followed or overwritten — it is skipped with a reason and gains no entry; an existing file at that path is skipped and gains no entry; a path that is not a regular file, a non-directory at `apriori/guides`, or a path resolving outside the project is skipped with the reason; `--dry-run` writes nothing.

#### Scenario: PW-01 init installs the guide byte-for-byte and records it, and skips what is not its own
- WHEN `apriori init --tools claude` runs in a new project, in a project that already has a user file at `apriori/guides/prototype-walk.md`, in one where `apriori/guides` is a regular file, in one where `apriori/guides` is a symlink out of the project, in one where a symlink to a file outside the project appears at the guide's path right after `apriori/guides` is made, in one whose `CLAUDE.md` is a directory (init throws after the guide is created), and with `--dry-run`
- THEN the new project gets the guide byte-identical to the package's `guides/prototype-walk.md` with its manifest entry; the user file is untouched and gains no entry; the other two are skipped with a reason naming the path and nothing is written outside the project; the planted symlink is reported `changed during install (skipped — …)`, its target is untouched and no entry is made; the failing init still leaves the created guide recorded; the dry run reports the would-be creation and writes nothing; and `package.json`'s `files` lists `guides/`

### Requirement: init installs the playbook guide as a second managed file
The package SHALL ship `guides/playbook.md` (under the `guides/` entry of `package.json`'s `files`), and `apriori init` SHALL install it as `apriori/guides/playbook.md` beside the prototype-walk guide, by the same rules and in the same pass: one exact tool-owned file, never the directory around it; recorded in `apriori/managed.json` the moment it is created; created exclusively, so a file already at the path is left alone and gains no entry; a symlink, a directory or another non-file at the path, anything but a plain directory at `apriori/guides`, or a path resolving outside the project is skipped with the reason; `--dry-run` writes nothing. Each guide is judged on its own: what blocks or occupies one guide's path does not stop the other from being installed and recorded. The digest of each file init creates is read once, when that file is recorded, and kept for the rest of the run: recording a later file never re-reads an earlier one, so an edit made to an earlier file in between does not become its recorded baseline.

#### Scenario: PB-01 init installs the playbook guide byte-for-byte beside the prototype-walk guide and records it, and skips what is not its own
- WHEN `apriori init --tools claude` runs in a new project, in a project that already has a user file at `apriori/guides/playbook.md`, in one where a directory sits at that path, and with `--dry-run`
- THEN the new project gets both guides byte-identical to the package's `guides/playbook.md` and `guides/prototype-walk.md`, each with its manifest entry; the user file is untouched and gains no entry while the prototype-walk guide is still created and recorded; the directory is skipped with a reason naming `apriori/guides/playbook.md`, nothing is recorded for it, and the prototype-walk guide is still created; the dry run reports the creation and writes nothing

#### Scenario: PB-09 init keeps each created file's digest for the run: recording the second guide never re-reads the first
- WHEN `apriori init` runs on an existing project whose two guides are missing and unlisted, the prototype-walk guide is edited right after it is recorded and before the playbook guide is created and recorded, and `apriori update` runs afterwards
- THEN both guides are reported `created`; the prototype-walk guide's entry is the digest of the package's bytes, not of the edited file, and the playbook guide's entry is the digest of its package bytes; and the update reports the prototype-walk guide `modified` and leaves the edit in place
