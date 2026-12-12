<!-- apriori-base: sha256:ec41e83a2e4b4480c4f75a744662d7c7a8f47f8f47d40822bdf3ccad81eddca2 -->
# Delta — update (playbook-guide)

## MODIFIED Requirements

### Requirement: apriori update refreshes tool-owned files after a CLI upgrade
`apriori update` SHALL refresh every tool-owned scaffolded file — the runbook copy (`apriori/runbook.md`) and per-tool command files that already exist — to the installed package's versions, SHALL never modify user-owned files and never create new per-tool files (the only creations permitted are protocol-required scaffolding, UP-05, and a guide's first install, PW-02 and PB-02), and SHALL report per-file what it did.

#### Scenario: UP-01 refreshes the runbook copy and existing command files
- WHEN `apriori update` runs in an initialized project whose `apriori/runbook.md` or existing per-tool command files differ from the installed package's copies
- THEN each differing file is rewritten to the packaged version and reported `updated`; identical files are reported `up-to-date`; exit 0

#### Scenario: UP-02 user-owned files are never touched
- WHEN `apriori update` runs
- THEN `apriori/process-config.md`, `specs/`, `changes/`, `review/`, `truth/`, and the tool rules files the init pointer was appended to (CLAUDE.md, AGENTS.md, …) are left byte-identical, and no new per-tool file is created (adding a tool is `apriori init`'s job); the only creations permitted are protocol-required scaffolding (UP-05) and a guide's first install (PW-02, PB-02)

#### Scenario: UP-03 uninitialized project errors
- WHEN `apriori update` runs where `apriori/runbook.md` does not exist
- THEN it errors with a message naming `apriori init` and exits non-zero

#### Scenario: UP-04 --dry-run previews without writing
- WHEN `apriori update --dry-run` runs with stale files present
- THEN it reports what would be refreshed and writes nothing

#### Scenario: UP-05 protocol-required scaffolding is re-established
- WHEN `apriori update` runs in a project initialized before the gitignored scratch dir existed (no `apriori/.gitignore`)
- THEN it creates `apriori/.gitignore` (containing `tmp/`) and `apriori/tmp/`, so the refreshed runbook's "gitignored `apriori/tmp/`" claim holds; an existing `.gitignore` is never modified

### Requirement: update refreshes only manifest-proven tool-owned files
`apriori update` SHALL consult `apriori/managed.json` (`{ "version": 1, "files": { "<relative path>": "sha256:<64hex>" } }`, hashes over the exact bytes the tool last wrote, never line-ending-normalized) and refresh a candidate file only when the manifest lists it AND its current content hash equals the recorded hash; after a real write the entry is updated to the new content's hash. A listed file with a differing hash is `modified` — skipped with a warning naming the file and the cure (delete it and rerun `apriori init --tools <t>`). An existing file with no entry is `unmanaged` — skipped, never written — with one exception: a guide (`apriori/guides/prototype-walk.md`, `apriori/guides/playbook.md`), adopted when its bytes are exactly a shipped edition of that same guide, read on a descriptor the platform can locate (its own requirement below). A listed file absent on disk is `missing` — skipped (recreating is init's job). Skip-only runs still exit 0 and name every skip. When no manifest exists (pre-manifest project), update adopts what it can prove: the runbook unconditionally (refreshed as today), each command file only if its content hash equals the current template or a known shipped generation, and the guide on the same proof as above (the package embeds every generation's sha256; a membership test over the live `templates/command.md` keeps the list honest); unproven content is `unmanaged`. The same adoption pass runs once more for a manifest marked `"adoptPending": true` (a project init touched mid-migration, see init): unlisted files are adopted on the same proof (the runbook unconditionally, command files only on a shipped generation), while listed files keep every rule above — an edited one stays `modified`. The adoption pass writes the manifest — materializing it, or rewriting it without the mark — and only at the end of a run that got through, so a run that throws leaves the mark for the next one. A manifest that exists but is unreadable, unparseable, missing `files`, hash-malformed, `version !== 1`, carrying an `adoptPending` that is not a boolean, or carrying a key that is absolute, contains `..`, or is outside the allowed refresh-target set (`apriori/runbook.md`, `apriori/guides/prototype-walk.md`, `apriori/guides/playbook.md`, `TOOLS[*].command`) SHALL make update exit nonzero naming the defect before touching any target; every write additionally requires realpath containment under the project root. The manifest's own path is held to that rule as it stands when it is read and when it is written: a symlink at `apriori/managed.json` (dangling or not, wherever it points), anything there that is not a regular file, a file with another hard link, or a path resolving outside the project makes `init` and `update` stop naming the defect before any target is touched — a dangling link is never taken for an absent manifest, and nothing is read or written through the link. This guards what is in the tree when the command looks; a path swapped while the command runs is not guarded here and belongs to the `install-safety` follow-up. `--dry-run` produces the identical report and writes nothing — the manifest included.

#### Scenario: UP-06 a foreign file at a tool path survives update
- WHEN a file exists at an unselected tool's command path with no manifest entry
- THEN update leaves it byte-identical, reports `unmanaged` with the cure hint, and exits 0

#### Scenario: UP-07 an unmodified managed file refreshes and re-hashes
- WHEN a manifest-listed command file matches its recorded hash but the package template has changed
- THEN update rewrites it from the template and the manifest entry becomes the new content's hash

#### Scenario: UP-08 a locally modified managed file is protected
- WHEN a manifest-listed file (the runbook included) differs from its recorded hash
- THEN update reports `modified` with the cure hint and leaves the file byte-identical, and `--dry-run` gives the same report while writing nothing at all

#### Scenario: UP-09 pre-manifest projects are adopted only on proof
- WHEN no manifest exists and command files variously match the current template, match a known shipped generation, or carry arbitrary content
- THEN the matching files are adopted (up-to-date / refreshed respectively), the arbitrary one is `unmanaged` and untouched, the runbook refreshes as before, the guides init wrote are each adopted on their bytes (where an opened descriptor can be located; elsewhere they are held back `not refreshed` and left out), and the manifest is written covering exactly those (except under `--dry-run`)

#### Scenario: UP-10 manifest hygiene fails closed
- WHEN `apriori/managed.json` is invalid JSON, lacks `files`, carries a malformed hash or `version: 2`, or lists an absolute, `..`-containing, or non-refresh-target path
- THEN update exits nonzero naming the manifest defect and no managed target is touched, identically under `--dry-run`

#### Scenario: UP-11 the shipped-generation list stays honest
- WHEN the live `templates/command.md` is hashed
- THEN the digest is a member of the package's embedded generation list (changing the template without appending fails the suite)

#### Scenario: PB-07 a manifest that is a symlink, not a regular file or hard-linked is refused as it stands, before anything is written
- WHEN `apriori update` (library and CLI) and `apriori init` run on a project that would get a guide's first install and whose `apriori/managed.json` is a symlink to a valid copy of itself outside the project (the runbook locally edited, so nothing else would be refreshed), a symlink to a file inside the project, a dangling symlink, a directory, a file with another hard link outside the project — and on one with an ordinary manifest
- THEN each of the first five stops with `managed.json: apriori/managed.json is a symlink — …` (the directory: `… is not a regular file`; the hard link: `… has another hard link — …`), the CLI exits nonzero naming it, the outside file and the other name keep their bytes and no guide is created; the ordinary manifest is read, the guide installed and its entry written

## ADDED Requirements

### Requirement: update installs the playbook guide once and then manages it like the prototype-walk guide
`apriori update` SHALL treat `apriori/guides/playbook.md` by its own manifest state, with the rules the prototype-walk guide's requirement states and through the same code path: never installed (not listed, not present) → installed, recorded and reported `created (first install)`, counted as a refresh in the summary; listed and unmodified → refreshed to the package's `guides/playbook.md` (`updated` / `up-to-date`) and re-hashed; listed and locally modified → `modified` and left alone; listed but missing → reported missing, never recreated; present but not listed → adopted only when its bytes are exactly a shipped edition of **this** guide (the package lists every edition's sha256 for each guide separately, and a test keeps the live playbook guide in its list) — an edition of the other guide proves nothing — and anything else there is `unmanaged` and left alone, a file that cannot be read included: an unlisted file whose bytes cannot be examined proves nothing, is reported `unmanaged`, and does not stop the run (a listed guide that cannot be read still stops it, as before); an obstruction at its path is reported and nothing is hashed or written through it. The no-follow read, the located-descriptor conditions for adoption and for an in-place rewrite, the hard-link refusal and `--dry-run` apply as they do to the prototype-walk guide. Within a run, every guide's first install is done before anything is refreshed — the runbook, a listed guide, a command file: a first install is the one step that can still fail for a reason no earlier check sees (the directory refuses a new file, the package copy cannot be read), it stops the run as it always has, and because nothing has been refreshed yet nothing is left refreshed but unrecorded — the retry finds every file exactly as the manifest says. The refreshes that follow keep their order, and the report keeps its order (the runbook, then the guides). What a failure during a later refresh leaves behind is unchanged by this change and belongs to the `install-safety` follow-up. The two guides are judged independently in one run: the state of one — missing, modified, obstructed, changed in the package — never changes what is done to the other. A CLI from before this change refuses a manifest that lists the playbook guide (`not a refresh target`) — downgrading is not supported, and MIGRATING says so.

#### Scenario: PB-02 the playbook guide is installed once, then refreshed, protected or left alone by its own manifest state
- WHEN `apriori update` runs on a project initialized before this change (the prototype-walk guide present and listed, the playbook guide neither), from the library and from the CLI, with `--dry-run`, runs again, runs after the package's playbook guide changed, runs with only the prototype-walk guide's package copy replaced, runs after the user edited the playbook guide, runs after the user deleted the listed one, runs where an unlisted user file sits at its path, where such a file cannot be read while the listed runbook is an older one, where a listed playbook guide cannot be read, where unlisted bytes are exactly the shipped guide, where unlisted bytes are an edition listed only for the prototype-walk guide and then one listed for the playbook guide, and where a directory sits at its path
- THEN the first run creates the playbook guide byte-identical to the package's, records it and reports `created (first install)` while the prototype-walk guide is `up-to-date`; the CLI prints the creation, counts it and never says "everything already matches"; the dry run reports the creation and writes neither the guide nor its entry; the second run reports `up-to-date`; the changed package guide is `updated`, installed and re-hashed (held back `not refreshed` where no descriptor can be located) while the prototype-walk guide's bytes and entry are unchanged; replacing only the prototype-walk guide's package copy leaves the playbook guide `up-to-date`; the edited guide is `modified` and keeps its bytes; the deleted one is reported missing and not recreated; the user file is `unmanaged`, untouched and unrecorded; the unreadable one is `unmanaged` and untouched too while the runbook is `updated` and its new hash recorded in that same run, so the next run reports the runbook `up-to-date`; the unreadable listed guide stops the run; the shipped bytes are `adopted (its bytes are the shipped guide)` and recorded; the edition listed only for the other guide is `unmanaged`, and the one listed for this guide is `adopted and updated` with the package's bytes installed and recorded (adoption held back where no descriptor can be located); the directory is reported `not a regular file (skipped — …)` naming `apriori/guides/playbook.md`, nothing recorded, the prototype-walk guide still `up-to-date`; the package's edition list for the playbook guide carries the live guide, and the allowed refresh targets include it and no other path under `apriori/guides`

#### Scenario: PB-08 a guide's first install happens before anything is refreshed, so one that cannot happen leaves nothing refreshed but unrecorded
- WHEN `apriori update` runs on a project whose listed runbook and listed prototype-walk guide are both older, unmodified editions and whose playbook guide cannot be created because its package copy cannot be read; then runs again normally, then once more; and runs with `--dry-run` on a project lacking only the playbook guide
- THEN the first run throws naming the cause, the runbook and the prototype-walk guide keep their older bytes, the manifest is byte-identical — the guide's bytes still match its entry — and no playbook guide exists; the retry reports the runbook `updated`, the prototype-walk guide `updated` with the package's bytes installed and recorded (held back `not refreshed` where no descriptor can be located) and the playbook guide `created (first install)` and recorded; the report lists the runbook, then the prototype-walk guide, then the playbook guide; and the dry run reports the creation in that same place and writes nothing

## Notes

The guide mechanics are unchanged — one loop over a list of two guides replaces the single-guide block; each guide keeps its own package copy and its own edition list, so adoption proof never crosses guides.
