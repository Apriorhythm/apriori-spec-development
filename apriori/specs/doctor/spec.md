### Requirement: doctor diagnoses the project-apriori seam
`apriori doctor` SHALL run eight read-only checks (D1 Node floor (≥22) · D2 init scaffold · D3 runbook freshness · D4 tool pointers · D5 TAP probe · D6 store health · D7 changes overview · D8 legacy 3.x layout roots), each reporting ok/finding/not-applicable with a fix hint on findings, and SHALL encode the aggregate in its exit code: 0 = zero findings (`DOCTOR: HEALTHY`), 1 = ≥1 finding (`DOCTOR: <n> finding(s)`), 2 = unusable (Node below floor, `apriori/` missing entirely, positional-arg usage error) — printing whatever checks already ran. Doctor never repairs and never writes; its ONLY side effect is D5 executing the project's test command once, removed by `--no-run`.

#### Scenario: DR-01 a healthy initialized project reports HEALTHY
- WHEN every applicable check passes on a freshly initialized project with a valid TAP test command
- THEN each check reports ok or not-applicable, the final line is `DOCTOR: HEALTHY`, and the exit code is 0

#### Scenario: DR-02 an uninitialized project is unusable, with guidance
- WHEN `apriori/` does not exist under the target root
- THEN doctor exits 2, the message names `apriori init`, and `--json` reports `result: "UNUSABLE"` with the already-run checks (D1) listed

#### Scenario: DR-03 init-scaffold gaps are findings with their fixer
- WHEN `apriori/runbook.md`, `apriori/specs/`, `apriori/.gitignore` (with its `tmp/` line), or the `apriori/tmp/` dir is missing
- THEN D2 emits ONE check entry PER GAP (each with id `D2`, status finding, naming the file and its fixer `apriori init` / `apriori update`) — the aggregate `findings` count equals the number of finding-status entries; a missing `apriori/process-config.md` is not-applicable (optional, defaults apply), never a finding

#### Scenario: DR-04 runbook freshness points at update, and never contradicts D2
- WHEN the runbook copy differs by any byte from the packaged RUNBOOK.md
- THEN D3 is a finding naming `apriori update`; WHEN the copy is absent THEN D3 is not-applicable ("see D2") — absence is D2's finding alone

#### Scenario: DR-05 detected tools must keep their pointers
- WHEN a tool that `detectTools` finds has a missing rules file, a rules file without the `apriori/runbook.md` pointer, or (command-level tools) a missing command file
- THEN D4 reports a finding per tool naming the file and `apriori init`; a project with no known tool markers reports not-applicable

#### Scenario: DR-06 the TAP probe classifies every plumbing edge
- WHEN the test command (from `--test-cmd` or the config row) runs
- THEN D5 classifies: spawn error, signal kill, `Bail out!`, empty output, zero parsed TAP without a version/plan line (naming `--test-reporter=tap`), a TAP version or non-`1..0` plan with zero result lines ("truncated or malformed"), and a non-zero exit unexplained by parsed TAP failures — each a finding; parsed TAP whose failures explain any non-zero exit is ok (counts as info — test failures are NOT doctor findings), and an exactly-`1..0` plan with exit status 0 is ok ("empty suite") — a `1..0` plan with a NON-ZERO exit is the unexplained-exit finding, classified first

#### Scenario: DR-07 an explicit skip is not-applicable, a missing test command is a finding
- WHEN `--no-run` is given, or the effective id-pattern config is uncompilable
- THEN D5 reports not-applicable with the reason ("probe skipped (--no-run)" / "probe skipped (invalid id-pattern config)") — an explicit human skip is never a finding; WHEN instead NO test command is configured anywhere and no `--no-run` was given THEN D5 is a FINDING whose detail names the CONSEQUENCE (`apriori gate` cannot run C1, the binding check, at all) and whose fix names the `test-cmd` row in `apriori/process-config.md`, so the aggregate is `DOCTOR: <n> finding(s)` with exit 1 rather than `HEALTHY`; a CONFLICTING `test-cmd` row stays the pre-existing config finding, whose detail is distinguishable from the missing-command one — while a whole `process-config.md` that cannot be read is classified upstream as an id-pattern problem and lands in the first branch (`n/a`), not here; the branch order is: invalid id-pattern → config problem → `--no-run` → missing command → run the probe

#### Scenario: DR-08 store health flags unbindable and ambiguous scenarios
- WHEN `apriori/specs/` contains scenarios without a leading default-pattern ID, or the same ID in more than one scenario
- THEN D6 reports findings listing them (detail names the default ID pattern); an empty store or zero scenario files is not-applicable ("normal for a new project"); a missing specs dir is not-applicable here ("see D2")

#### Scenario: DR-09 changes overview validates flow-states and surfaces pending gates
- WHEN an active change dir has no readable flow-state.md, or `parseFlowState` yields an empty `change`, or its `change` mismatches the dir name
- THEN D7 reports a finding naming the dir and the failed clause; healthy active changes are info lines; archived candidates (basenames matching `<YYYY-MM-DDThhmm>-<name>`, directories only) are read ONLY when they satisfy realpath containment under `apriori/changes/archive/` — an escaping symlinked entry is skipped with an info note, never read; contained archived changes whose phase is neither `done` nor `abandoned` are listed as info ("archived <dir> @ <phase> — closeout pending") — never a finding

#### Scenario: DR-10 output is machine-consumable in every class
- WHEN `apriori doctor --json` runs — HEALTHY, FINDINGS, or UNUSABLE (incl. the positional-arg usage error)
- THEN stdout parses as JSON shaped `{ result, findings, checks: [{id, status: "ok"|"finding"|"n/a", detail, fix?}], errors }`

#### Scenario: DR-11 doctor is read-only and rejects stray arguments
- WHEN doctor runs with `--no-run` against any project tree
- THEN no file is created, modified, or deleted; WHEN any positional argument is given THEN doctor exits 2 with usage (pure JSON under `--json`)

#### Scenario: DR-12 the Node floor is enforced testably
- WHEN the detected Node major version (injectable for tests) is below 22
- THEN D1 is a finding entry and doctor exits 2 (`result: "UNUSABLE"`), with D1 listed in the checks; at or above 22 → ok

### Requirement: doctor detects legacy 3.x layout roots
Doctor SHALL check (D8) for the **apriori-owned** pre-4.0 scattered roots — `apriori/review/`, `apriori/design/`, `apriori/explore/` — using existence-level probes only (lstat/exists, never following or reading through); any hit is a finding listing every root found, with a fix pointing at the MIGRATING.md 4.0 section. A clean 4.0 project reports D8 ok; the check performs zero writes.

The 3.x protocol also placed artifacts at top-level `requirement/` and `spike/` (see MIGRATING.md 4.0 — that historical mapping stands). Those two are **deliberately out of D8's probe list**: they are ordinary directory names any project may own, and an existence-level probe cannot tell a 3.x artifact from the user's own notes. The trade-off is explicit — D8 no longer flags a project whose *only* remaining pre-4.0 artifacts live in those two roots; migrating them is the user's own check, per MIGRATING.md.

#### Scenario: DR-13 mixed 3.x layouts are named, clean ones pass
- WHEN a project carries any of the three probed legacy roots (a directory or a symlink at that path both count), and another project carries none
- THEN doctor reports a D8 finding naming exactly the roots present with a fix pointing at the migration guidance, and the clean project's D8 is ok — with no file content read and nothing written

#### Scenario: DR-21 a project's own generic directories never trigger D8
- WHEN a project owns top-level `requirement/` and `spike/` holding its own material, and no apriori-owned legacy root
- THEN D8 is ok and names neither — an existence-level probe must not accuse a user's own directories of being migration debt

### Requirement: the probe speaks the same TAP as verify
`classifyProbe` SHALL consume the shared version-aware lexer and judge by the D5 matrix: probe TAP containing failures (any shape, unattributed included) is D5 **ok** with a detail noting the failures are verify's business and the TAP channel itself is healthy; an unsupported TAP version is D5 **finding** naming the version and the supported matrix; a stdout-empty probe whose stderr carries TAP-shaped output is D5 **finding** with a `2>&1` fix; every other classification and doctor's exit taxonomy stay unchanged.

#### Scenario: DR-14 the D5 matrix follows the lexer
- WHEN probes emit: a failing `not ok` with exit 0; a `TAP version 99` stream; TAP on stderr with empty stdout; and a healthy TAP-13 stream
- THEN D5 reports ok (failures noted as verify's business), finding (version named), finding (`2>&1` fix), and ok respectively — with doctor's exit taxonomy unchanged

### Requirement: doctor reads config through the structured reader
Doctor's config consumption (the D5 probe's test-cmd fallback) SHALL use the shared structured reader; a `test-cmd` CONFLICT is a D5 finding naming the config problem rather than a probe run over an arbitrary row.

#### Scenario: DR-15 doctor refuses to probe on conflicted config
- WHEN doctor runs (no explicit test command) in a project whose process-config carries two live conflicting `test-cmd` rows
- THEN D5 is a finding naming the config conflict and no probe command executes

### Requirement: D6 shows its pattern source and diagnoses a bad config row
`doctor`'s D6 SHALL scan the store with the effective id-pattern (config `id-pattern` row > `DEFAULT_ID`; doctor gains no flag) and its detail SHALL name the source — `config` when the row supplied the pattern, `default` otherwise. The id-pattern is resolved AND its D6 store scan is executed BEFORE the D5 probe runs (execution order; the report keeps its display order): an uncompilable config row — or a config-origin scan whose terminable child fails (timeout/kill/crash/malformed output) — makes D6 a `finding` that names `process-config` (fix: repair the row) WITHOUT throwing, AND D5 becomes `n/a` with the deterministic detail `probe skipped (invalid id-pattern config)` — the test command is never spawned under a broken id-pattern (the validate-before-any-test-command rule covers doctor too). Absent any other unusable condition the overall result stays `FINDINGS`, exit 1 — doctor diagnoses a repairable config, it does not refuse to run. D5's probe parsing SHALL NOT consume `DEFAULT_ID` at all: it keeps its own frozen classification regex, because it judges TAP PLUMBING rather than scenario identity, and borrowing the project's ID vocabulary made a widening of that vocabulary able to reclassify a healthy TAP stream — a tagged SKIP/TODO contributes nothing to the parsed count, so newly-recognised skips could turn `ok` into `truncated or malformed`. The earlier claim that the parsed-count classification is pattern-insensitive was FALSE; decoupling makes it true by construction. D6 SHALL also distinguish WHY a scenario is unbindable: a title whose first whitespace-delimited token contains at least one digit AND at least one `-` or `_` is ID-SHAPED, so its fix names the `id-pattern` row in `apriori/process-config.md`; a title without such a token gets the unchanged add-an-ID fix. Each class produces exactly one finding, and the pattern-mismatch detail carries both the bounded pattern source and its origin, plus AT MOST THREE sample titles taken in store order and each truncated to 40 characters — a diagnostic that dumps fifty titles is as unusable as one that names none.

#### Scenario: DR-16 D6 names its pattern source
- WHEN doctor runs with a valid config `id-pattern` row covering the store's IDs, and separately without any row
- THEN the first D6 is `ok` with a detail naming the config source, and the second names the default source (finding or ok per the store's IDs) — both source texts are asserted

#### Scenario: DR-17 an invalid config id-pattern is a D6 finding and skips the probe
- WHEN the config `id-pattern` row does not compile and doctor runs on an otherwise healthy project whose test command is a sentinel (it would leave a marker file if spawned)
- THEN D6 is a `finding` naming `process-config` with a repair fix, no scenario scan happens, no exception escapes, D5 is `n/a` with detail `probe skipped (invalid id-pattern config)`, the sentinel marker does NOT exist (the command never ran), and the overall result is `FINDINGS` (exit 1)

#### Scenario: DR-18 a terminated config-pattern scan is a D6 finding and skips the probe
- WHEN the config pattern is catastrophic against the store's titles and doctor runs with a sentinel test command
- THEN the D6 child scan is killed within its budget, D6 is a `finding` naming `process-config`, D5 is `n/a` (`probe skipped (invalid id-pattern config)`), the sentinel marker does NOT exist, and the overall result is `FINDINGS` (exit 1)

#### Scenario: DR-19 D5 does not consume the project ID vocabulary
- WHEN the effective default scenario-ID pattern is widened and a TAP stream carries a tagged skip whose description uses one of the newly-recognised ID shapes (for example `ok 1 - AC-30f pending # SKIP flaky`)
- THEN D5's classification is IDENTICAL to what it was before the widening — it reads its own frozen regex, never `DEFAULT_ID`, so no widening of the project's ID vocabulary can move a healthy TAP stream into `truncated or malformed`

#### Scenario: DR-20 D6 tells you which repair it means
- WHEN the store holds scenarios whose titles carry an ID-shaped leading token that the effective pattern does not match, and separately scenarios with no such token at all
- THEN two findings appear, each naming only its own scenarios: the first's fix points at the `id-pattern` row in `apriori/process-config.md` and its detail carries the bounded pattern source, its origin, and at most three store-order samples each capped at 40 characters, the second's fix is the unchanged add-a-leading-ID text — a well-formed ID that merely misses the pattern must never send a human off to rewrite fifty IDs

### Requirement: D2 names the guide the runbook relies on when it is missing
When the installed runbook names `apriori/guides/prototype-walk.md` and that path is missing or not a regular file, D2 SHALL report one finding naming the guide and the fix (`apriori update` installs a guide never installed; when update reports it missing, `apriori init --tools <t>` recreates it). It judges the path as update does — by lstat, never following a symlink: a symlink at the path (even to a good file), a directory or other non-file there, or anything but a plain directory at `apriori/guides` is a finding whose fix is to move it aside and then run that cure; a path resolving outside the project is a finding too. A runbook that does not name the guide, or no readable runbook, raises no guide finding (a missing runbook is D2's own finding already).

#### Scenario: PW-03 doctor reports a missing guide the runbook names, and nothing otherwise
- WHEN doctor runs on a healthy project whose runbook names the guide and the guide is present, then with the guide deleted, then with a directory in its place, then with the guide replaced by a symlink to a regular file inside the project, then with `apriori/guides` a symlink to a directory inside the project, then with the guide deleted and the runbook missing
- THEN the first is HEALTHY (exit 0); the second and third each give exactly one D2 finding naming `apriori/guides/prototype-walk.md` with a fix naming `apriori update`; the symlinked guide and the symlinked `apriori/guides` each give exactly one D2 finding saying what sits there, the guide's with the move-aside fix, and the result is FINDINGS; the fourth gives the runbook's D2 finding and no guide finding

### Requirement: D2 names the playbook guide the runbook relies on when it is missing
D2 SHALL judge `apriori/guides/playbook.md` exactly as it judges the prototype-walk guide, and separately from it: when the installed runbook names that path and it is missing or not a regular file (judged by lstat, never following a symlink), D2 reports one finding naming that guide and the fix (`apriori update` installs a guide never installed; when update reports it missing, `apriori init --tools <t>` recreates it). A runbook that does not name the playbook guide — an older copy — raises no finding for it, present or not. Each guide the runbook names and the project lacks is its own finding.

#### Scenario: PB-03 doctor reports a missing playbook guide the runbook names, and nothing otherwise
- WHEN doctor runs on a healthy project whose runbook names both guides and both are present, then with the playbook guide deleted, then with a directory in its place, then with both guides deleted, then with the playbook guide deleted and a runbook copy that does not name it
- THEN the first is HEALTHY (exit 0) with no D2 finding; the second gives exactly one D2 finding naming `apriori/guides/playbook.md` as missing with a fix naming `apriori update`, and none naming the prototype-walk guide; the third gives one finding saying it is not a regular file; the fourth gives one finding for each guide; the last gives none for the playbook guide
