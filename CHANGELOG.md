# Changelog

## 6.3.0 — 2026-12-12 · a requirement playbook, as a second guide beside the runbook

**What this version is.** 6.1.1 plus one change, `playbook-guide`: a second guide, `apriori/guides/playbook.md`, that the runbook
sends the agent to **only when the owner asks** for a requirement playbook — one end-to-end run of a whole requirement on an isolated
stack, with evidence for every step. No gate reads a playbook, no step is added to the default flow, and the prompts are unchanged. A
minor release because the runbook's text and the set of installed files change: `apriori update` refreshes a project's runbook copy
(header `6.3`) and installs the new guide; nothing is removed and no flag, delta format or flow-state field changes meaning
(MIGRATING.md). **There is no 6.2.0**: that number named an internal working stage of this line before 6.0.0 and is not reused.

**Evidence, stated as it stands.** The guide is generalized from an owner's playbooks on requirements that have gone to test and
production and from what those showed afterwards (what the playbooks caught; one defect a playbook step had walked past). It has not
been exercised: no playbook has yet been written by an agent following the guide, so whether following it reproduces those results is
unknown — the first real use is registered as a follow-up. Nothing here changes the 6.1.1 note: higher overall correctness, an advantage
or a saving over working without apriori, and a review that reliably finds every kind of error are not shown. Three protections for
the installer come with the guide because it adds a first install on every existing project; wider install hardening is a registered
follow-up, not part of this release.

### playbook-guide (2026-12-12) — a requirement playbook, as a second guide the runbook references

`guides/playbook.md` (installed as `apriori/guides/playbook.md` by `init`, and by `update` on a project that never had it; managed like the
prototype-walk guide — refreshed when untouched, left alone when edited, adopted only on proof) describes how to write and run a requirement
playbook: one end-to-end run of a whole requirement on an isolated local stack through its real entry points, every step with what was done,
what the sources say, what happened and the evidence; a kit that reruns it with one command; the problems found, classified; what was not
covered. The runbook's header names the two guides, and §4 Review & Deliver sends the agent to this one **only when the owner asks** — it is not
a default step and no gate reads it. `doctor` D2 reports a missing or obstructed guide for either file. The operator guide (EN/CN) tells the
human how to ask. Generalized from the playbooks an owner wrote on requirements that have since gone to test and production, and from what those showed
afterwards; no claim that a playbook raises correctness — it is operating material and evidence for the steps it ran. Because a second
guide means one more first install on every existing project, three protections come with it: a manifest that is a symlink, not a regular
file or hard-linked is refused as it stands; `init` keeps each created file's digest for the run instead of re-reading earlier files; and
`update` does every guide's first install before it refreshes anything, so an install that cannot happen leaves nothing refreshed but unrecorded.
Wider install hardening (paths swapped while a command runs, partial writes, what a dry run can predict) is a follow-up, not this change.

### release-6-3-0: the release identity is 6.3.0

`package.json` and `apriori --version` say `6.3.0`; the runbook header is `runbook-version: 6.3` (CK-11 compares major.minor, and a
project's copy follows through `apriori update`); the CHANGELOG's first second-level heading is `6.3.0`, the next `6.1.1`; MIGRATING's
opening names 6.3.0 as a minor release and says there is no 6.2.0; the cli identity requirement and ID-01 / ID-06 are restated.

## 6.1.1 — 2026-12-12 · the handbook states what is checked, what is asked for, and what is not shown

**What this version is.** A patch release with no change to the CLI or the runbook. The README (English and
Chinese) gains a section that separates what each command checks mechanically, what the workflow only asks
the agent to do, and what has not been shown; the intro's closing clause and the demo caption are narrowed
to match it; VISION points to the section. The runbook header stays `6.1`, so a project's runbook copy is
unchanged and `apriori update` has nothing to refresh.

**Evidence, stated as it stands.** No new evidence about correctness comes with this release. The section
restates the 6.1.0 note in the handbook itself: higher overall correctness, an advantage or a saving over
working without apriori, and a review that reliably finds every kind of implementation error are not shown,
and an archived change that passed review can still contain defects.

### commitment-boundary (2026-12-12) — what the tool checks, what the workflow asks for, what is not shown

README / README_cn gain the section "What it checks, what it asks for, and what is not shown". `verify`
needs real evidence that tests ran and no attributable failure (a change with no scenario in its scope, such
as a pure removal, can be green with nothing executed) and reports binding gaps as diagnostics that do not by
themselves block green; `gate` PASS is not a human decision; `archive` refuses a change that fails its
preflight and merges with `--write`; `apriori note` stamps with the CLI's clock; a command succeeding means
only its own checks passed. The runbook's rules on runtime evidence, stored content, source-stated results
and the one independent review are listed as requirements, not results. The intro no longer says a scenario
that was never built is caught by a command. VISION / VISION_cn point to the section. Docs only.

### release-6-1-1: the release identity is 6.1.1

`package.json` and `apriori --version` say `6.1.1`; the runbook header stays `runbook-version: 6.1` (CK-11
compares major.minor); MIGRATING's opening names 6.1.1 as a patch release with nothing to migrate; the cli
identity requirement and ID-01 / ID-06 are restated for 6.1.1.

## 6.1.0 — 2026-11-01 · stamped process records, and tighter rules for runtime evidence, stored structures and source outcomes

**What this version is.** The v6-dev line as of this entry: 6.0.0 plus the seven changes below, filed
here as subsections (they were written as `Unreleased since 6.0.0` entries while the line was built).
Six of them change only the runbook's rules; `gates-note-command` adds the `apriori note` command and
an `advisories` field to `status --json`. Nothing is removed and no flag, delta format or flow-state
field changes meaning, so a project needs no migration — `apriori update` refreshes its runbook copy
(MIGRATING.md). Consumers that validate `status --json` fields strictly need to accept `advisories`.

**Evidence, stated as it stands.** 6.1.0 adds a time-stamped process-record command and tightens the
rules for runtime evidence, write-back to stored structures, and changes to source commitments. On the
established B4 path of the custom-properties benchmark, the last five runs all kept the stored value or
refused safely, while the four runs before them all overwrote it; that comes from non-concurrent,
small-sample observations and is not a general guarantee of zero data loss. In the same worklog
source-conflict scenario, a fixed-input replay and a controlled experiment both showed the producer
keeping the source's result and leaving the conflict to the owner. Higher overall correctness, an
advantage over working without apriori, and cost improvements are not shown. (Benchmark records:
`evaluate-projects` comparisons `ref-d5a5060-`, `ref-c6543e7-`, `ref-0b32a90-*`,
`probe-0b32a90-review-replay-1`, `exp-r1101-source-review`.)

**Release steps (2026-11-01).** Tag `v6.1.0` is cut on this line; `main` and `release/v6` are
fast-forwarded to it; the package is published to npm as `apriori-cli@6.1.0`.

### ci-pytest-tap-compat (2026-11-01) — the Python example pins pytest below 9

The 6.1.0 release CI found the `python-example` job red on both runners: pytest 9.2.0, released just
before, breaks pytest-tap 3.5 when the plugin loads (`option dest 'tap_stream' already used by
['--tap']`), so `python run_tap.py` exited 3 with no TAP and `verify` refused the run. The job and the
example's README now install `"pytest<9" pytest-tap`, and the README says why (golden WN-02, guarded
by `test/ci-pytest-tap-compat.test.js`). An external release, not a change in apriori; the pin goes
when pytest-tap supports pytest 9.

### release-6-1-0: the release identity is 6.1.0

`package.json` `6.0.0` → `6.1.0`; `RUNBOOK.md` header `runbook-version: 6.1` (CK-11 compares
major.minor, and a project's copy follows through `apriori update`); the seven `Unreleased since 6.0.0`
entries become subsections of this heading; MIGRATING's opening says 6.1.0 needs no migration. The
`cli` requirement for the release identity is renamed and restated for 6.1.0 (ID-01, ID-06; ID-07
unchanged).

### preserve-source-outcomes (2026-10-31) — the source's outcome is not reduced when it becomes an expected result or when a review suggests otherwise

**Specify / P2.** For the examples that carry an observed source-vs-current conflict, return to the source itself: cite the applicable clause and state each required observable result separately, preserving its conditions and alternatives; equivalent wording is sufficient, but a consequence that can also hold when a required result is absent is not, and the expected result must exclude the conflicting outcome observed in current behavior. This replaces the sentence "each expected result retains every source obligation applicable to that example" (PR-78), which both producers of the trigger run believed they had satisfied while their tests accepted the wrong outcome outright. **Review & Deliver / P2 Build & Test.** Before accepting a suggested fix that changes an observable result a source states, the disposition cites the source clause and states the difference; current behavior, convention or a review recommendation alone does not authorize the change, the contract is not rewritten to make it a fix, the source's result is retained unless a source or a recorded owner decision authorizes otherwise, and an independently supported constraint that prevents that is recorded with both bases and left pending the owner — not a non-blocking follow-up. P1 and P3 are unchanged (guard compares both by hash). PR-79; Claude × Astra consensus R1031B, human 2026-10-31.

### source-conflict-entry-points (2026-10-31) — a source constraint applies to the existing entry points too

Ground: where a source explicitly rules out an exception, override or continuation of behavior under a stated condition ("does not override", "regardless of", "no longer"), Ground checks how the existing or reused paths handle that condition — within the change's requirement scope (the behavior being delivered, the caller-visible entry points the sources name or imply and the code they reuse; not the files being changed) — tracing each affected entry point far enough to establish what determines its observable result and recording condition, entry point, deciding code and current result as `observed:` lines; the same trace for any source-vs-current-behavior conflict Ground has already observed; only the paths needed, never a repository sweep; checking only new code does not settle the existing entry points the same requirement governs. Specify / P2: every observed conflict reaches the examples at the affected caller-visible entry points, existing ones included, one representative per distinct deciding path (shared only on `observed:` evidence that the same path decides under that condition), each expected result keeping every applicable source obligation. P1 carries the trace. Trigger: v6-dev@d5a5060 on custom-properties@3 twice — both producers had observed the existing permission shortcuts the task ruled out, one wrote "new endpoints need a strict check", and the examples covered only the new entry points (Claude × Astra consensus R1031, human 2026-10-31). P3, §4 Build & Test and the docs are unchanged; no new mechanism. Guard: `test/source-conflict-entry-points.test.js` (asserts the wording, compares P3 with its v6-dev@d5a5060 text by hash, and forbids task-specific words).

### writeback-fate-default (2026-10-31) — what the edit path cannot represent is kept or refused, never dropped silently

Ground / Specify: the fate of the parts of a stored value the changed page or API cannot represent is contract behavior whenever the change changes how that content enters an edit path, is represented, edited or written back — an existing adapter the change extends included, whether or not the write-back function itself is touched (the "builds or replaces the write-back" trigger of ground-writeback-trace was too narrow: a producer that only extended an adapter kept "the previous behavior" — dropping — by its own decision). Where no source settles it, the runtime-update moment states the runbook's safe default as a decision citing §4 Ground, never an `## Open` item asking the owner whether data may be lost: without a source authorizing the loss nothing is dropped silently ("the existing path already drops it" authorizes nothing) — keep what the edit did not touch and apply the edit where structure and meaning can be kept (a meaning-changing splice is not keeping), otherwise refuse the edit or make the region read-only before anything destructive happens, with the reason shown and the stored value re-reading unchanged; read-only does not satisfy a source that requires editability; the owner's wishes beyond the default are a follow-up. Build & Test / P2: for such a structure the evidence includes one full walk with content the edit path cannot represent — read → attempt the edit → save or the refusal → independent re-read — showing the untouched parts kept with their meaning (refusal: message shown, stored value unchanged); the adapter's conversion, a success status or a refresh alone is not that evidence. P1 carries trigger and default; concepts and the CLI reference echo the default in both editions (PR-77). Trigger: v6-dev@0cdebfc still failed custom-properties B4 twice (2026-10-30); Claude × Astra consensus R1030 §二. No gate, field, diagram, search action or task-specific text is added; P3 is unchanged.

### ground-writeback-trace (2026-10-28) — an extended persisted structure is shared state, traced to the write-back

Ground: a persisted structure whose meaning the change extends (a stored JSON field, a settings record, a saved document) is external shared state in the sense of Specify's three moments; Ground traces how it is read, what intermediate form it takes, where it is edited and how it is written back, and records as `observed:` what the existing write-back does to the parts of the stored value the changed representation cannot hold (kept, merged, dropped or refused, for example) — until that write-back is read, that fate is an `assumption`; where the change builds or replaces the write-back, that fate is contract behavior for Specify's runtime-update moment (a `decision` or an `## Open` item), never an assumption. P1 carries the instruction; P2 and §4 Specify name such a structure among the shared state and pin the runtime-update moment to that fate; concepts and the CLI reference echo it in both editions (PR-76). Trigger: the candidate v6-dev@e8f9342 still failed custom-properties B4 twice (2026-10-28) — Ground had found the stored field and the editor's adapter but never asked what the write-back does to the conditions the editor cannot show. No gate, field, diagram or search action is added.

### discriminating-examples (2026-10-25) — examples that tell right from wrong, asserted completely, at every entry point

Specify: a scenario's examples cover the conditions in the sources that change the expected result and the entry points in the real code through which the same rule can fail — representatives that tell a correct implementation from a likely wrong one, never every combination by default — each naming its entry point and expected result. Build & Test: each chosen example has evidence that asserts its complete expected result; a shared parametrized test counts as covering an example only when it actually executes and asserts that example's condition and entry point. Review & Deliver: after a fix, the other entry points the same rule applies to are checked for the same omission — a finding fixed at one entry point is not closed for the rule. P2 carries all three; the concepts handbook (both editions) echoes the evidence clause. No gate, field, coverage ledger or matrix obligation is added; P3 is untouched. Why: across four evaluation-baseline runs the failing requirements were in the contract but not carried to every entry point (a role rule enforced in the API, not in the settings page or the detail editor; a decoding guard on the query parameter, not on the body) and the tests asserted less than the contract (`"a" * 256` cannot tell code points from UTF-16 units; a creator's detail read asserted a field's absence instead of 403/404) — Claude × Astra consensus 2026-10-25 (R1024 §六). Specs: protocol (PR-75).

### runtime-evidence-not-reviewable (2026-10-24) — review reads, it does not run

The Build & Test sentence "Where no executable instrument exists for a risk, the independent review is the instrument there" is replaced: a runtime behavior no test executes — a new or changed page or user-visible flow, a migration, a job, a real-service call — is run once in the environment at hand and recorded as an `observed:` line (done / expected / happened / where the evidence lives), or it is an `## Open` item for the owner, never only a sentence in the final report; "no test runner" is not "cannot be run"; a run of the normal path is evidence for that path only; the independent review confirms what reading settles and never closes a runtime gap. P2 carries the clause with its condition (the run first; `## Open` only for a run that genuinely cannot be made); the concepts handbook and VISION (both editions) agree, and the old project-type exemption list is gone. No gate, field or UI-specific check is added, UNBOUND stays advisory, and a change that has its evidence or can get it adds no owner stop. Why: in three evaluation-baseline runs of 6.0.0 every producer wrote "the UI was never run in a browser" into its final report under the old sentence, and the one new front-end defect of those runs was missed that way (Claude × Astra consensus 2026-10-24, ①A). Specs: protocol (PR-74).

### gates-note-command (2026-10-24) — the CLI stamps `gates:` entries

`apriori note --change <name> [--owner] "<text>"` appends one entry to a change's `gates:` log with the CLI's local clock as its stamp — the time of recording, never a time the agent fills in; there is no date argument. It only appends, refuses anything but an active change's own flow-state with one `gates:` block, and writes a multi-line text as one entry. `apriori status --change` now flags a stamp later than the machine's clock as an `advisory:` line and `advisories` in `--json` — advisory only: stamps carry no time zone, so no gate, archive refusal or decision reading changes. RUNBOOK §3 and §1 R4 and the C8 hints send the agent to the command; `docs/cli.md` / `docs/cli_cn.md` document it. Why: in three evaluation-baseline runs of 6.0.0 every hand-written gates stamp but the scaffold's disagreed with the real production time (Claude × Astra consensus 2026-10-24). Specs: note (NT-01..NT-06, new), status (ST-47, ST-48), protocol (PR-73).

## 6.0.0 — 2026-10-23 · the first release of the 6 line: one flow, one bundle, one independent review

**Why a major.** Against 5.0.0 the CLI surface, the `--json` shapes, the delta format and the flow-state
schema all changed, and the 3.0.0 stability promise says that only happens in a major: the fixed
artifact family (requirement doc, proposal, design, gap report, task list, issue ledger) is gone; the
hotfix lane is gone and `apriori hotfix` refuses with a pointer; a change is one bundle under
`apriori/changes/<name>/` with `phase:` as its identity; the review loop derives its round per family
and the owner holds its limit; `gate` keeps `C2`/`C4` as placeholders and judges `## Open` items in C9;
`archive` records a manifest, refuses an unfinished change and offers the owner's `--unreviewed`
closeout. The 5.0.0 → 6.0.0 migration is MIGRATING.md, read upward from its `5.x → 6.0` section.

**What this version is.** The v6-dev line as of this entry. Every entry between this heading and
`5.0.0` below is part of 6.0.0: the entries were written as the line was built and keep the working
names they were written under — `6.0 slice 1`–`5`, `6.2-sub-doc`, `6.2 code layer`, the
`preview/v6-20260926` snapshot, and the per-change entries after it. None of those stages was ever
published: `6.2` was the name of a development stage, not a version, which is why the first release
of the line is 6.0.0 and not 6.2.0. The package version goes from `6.2.0-rc.0` to `6.0.0`, the runbook
header to `runbook-version: 6.0`, and the tool's own messages say `6.0` where they said `6.2`.

**Release steps (2026-10-23).** Tag `v6.0.0` is cut on this line; `release/v6` (the limited-use
preview line) and `main` (5.0.0 until now) are fast-forwarded to it; the package is published to npm
as `apriori-cli@6.0.0`, so `npm i -g apriori-cli` installs this version. No GitHub release page is
written.

**Evidence, stated as it stands.** Between 2026-09-27 and 2026-10-22 four real back-office
requirements were delivered on this line (from `stable/v6-20260927-touchstone` = 5d3fc78 to c69174a)
and passed QA with zero bugs; the owner intervened throughout, so nothing is attributed to the tool
alone. No comparison against a control arm has been run, and cost is not endorsed (see the
cost-record entry below). Only Claude Code is verified as a client.

### bd08-windows-separators: one more separator-bound assertion

- BD-08 (boundaries) compared a `path.relative` result with `'kv/spec.md'` and matched the walk-root
  message with `kv\/out`; both read either separator now. Found by the first Windows CI run that got
  past CL-21 — the runners can create symlinks, so they ran the case a host without the privilege had
  skipped. Test only; `mdFilesUnder` is unchanged.

### windows-ci-portability: the suite runs on the Windows CI matrix

- Eight tests failed on Windows for reasons unrelated to the code under test, found on a Windows host
  once the CL-21 hang that stopped the 6 line's first Windows CI run (PR #1) was skipped: `npm` spawned by its bare name (ID-01, ID-02, OPM-01, OPM-07 —
  it is `npm.cmd` there), the LNG-07 golden compared with backslash paths, TX-02's filter bound to
  `/`, AM-140/GT-57 creating symlinks on a host without the privilege, and a GT-57 assertion that
  stripped `/ext.txt` from a `path.join` result. Now: one npm seam
  (`test/helpers/npm.js`), a separator-neutral `<ROOT>` normalizer, a separator-neutral filter,
  and `canSymlink()` guards on the two tests (the symlink cases still run wherever links can be
  made). **`WN-01` new** pins the seams; **`CL-22` new** — the Windows-safe companion of CL-21: an
  early-closed stdout reader leaves the exit code alone on every platform; CL-21 and CL-22 carry a
  60 s timeout so a future hang fails the test instead of holding the job. No pinned expectation,
  `bin/` or `lib/` change.

### cl21-windows-blocking-pipes: the early-closed-reader test is POSIX-only

- `CL-21` (cli-json-pipe-flush) is skipped on Windows with its reason: a Node child sets its own stdio
  pipes blocking there (net.Socket via libuv), so nothing is queued at exit — the truncation JP-1 closes cannot occur on
  Windows — and the test's paused-stderr choreography deadlocks (found by the 6 line's first Windows CI
  run, PR #1). The CLI itself exits with its own code after an early-closed reader on Windows too
  (EPIPE in 5 ms, verified on a Windows host). Spec: the CL-21 scenario states the platform scope.
  No `bin/` or `lib/` change.

### release-tag-6-0-0: the install line points at npm, and the release steps are recorded

- README (both editions) and RUNBOOK §0 install from npm again (`npm i -g apriori-cli`); the CI
  page (both editions) pins the major (`apriori-cli@6`) and notes Node ≥ 22; the repository form
  `github:…#v6-dev` that bridged the gap before the publish is gone — follow-up FU-A3 of
  release-6-0-0 closes with it (no `#v6-dev` line is left to re-point at the tag). The 6.0.0
  section's "Not part of this entry" paragraph becomes the release-steps record above.
- Spec: the cli release-identity requirement now states the install lines and the owner's release
  acts; **`ID-07` new** — every install line a reader meets installs the published package, and no
  repository or branch-pinned form remains in README, RUNBOOK, MIGRATING, docs/, guides/ or
  templates/. No code or template changes.

### release-6-0-0: the 6 line's release identity is 6.0.0

- `package.json` `6.2.0-rc.0` → `6.0.0`; `RUNBOOK.md` header `runbook-version: 6.0` (CK-11 compares
  major.minor; `apriori update` refreshes a project's copy of the runbook).
- The runtime messages that named the `6.2` stage now say `6.0`, strings only: gate `C2`/`C4`
  details (`retired in 6.0 — nothing is read`, `ledger retired in 6.0 — open items live in ## Open`),
  doctor D7's fix (`mode: is optional and inert since 6.0`), readiness's legacy notes
  (`legacy ## Evidence section ignored (6.0: risks live in ## Open)`,
  `archive-force has nothing left to force in 6.0`) and its 5.x-identity refusal. No `--json` key,
  status or judgement changes.
- CHANGELOG: the line's entries become subsections of this release. MIGRATING: the opening names
  6.0.0 as released and the headings lose `(Unreleased)`. RUNBOOK §0 installs from the repository until 6.0.0 is on npm. Specs: gate (the three strings, the
  requirement title), cli (the release-identity requirement).
- Tests: `ID-01` pins `6.0.0`; **`ID-06` new** — the identity everywhere a reader meets it, and a
  comment-stripped scan of `lib/` and `bin/` for any string still naming `6.2`. The tests (13 cases in 8 files) and the
  LNG-07 golden oracle that pinned the old strings follow (`_meta.repins` records the text-only repin).
- README (both editions): the install line now installs from the repository
  (`npm i -g github:Apriorhythm/apriori-spec-development#v6-dev`) and says npm still serves 5.0.0;
  the two demo GIFs are captioned as recorded on the 4.x CLI; `verify`'s promise is stated as it is
  (green needs tests that ran and no attributable failure — binding gaps are reported, not required);
  the `mode`/`fast`/`standard` wording, "this round"/"this machine" and the V1/V2/V3 line names are
  gone; `/apriori-discuss` and `archive --unreviewed` are named. VISION (both editions): design-notes →
  a Reality Check `decision`, P8/§6/P11-P12/§1.5 pointers restated against the current runbook (the
  historical trigger sentence stays, with a present-day gloss). The runbook drops its three `(6.2)`
  markers. `scripts/golden-path.mjs` recognises the repository install line as the install seam it
  rewrites (GP-01 follows).
- docs/ (both editions, 23 audit findings): the quoted gate/readiness strings say `6.0`; `init`'s and
  `update`'s exit codes, the `status --json` open-item (`followUp`) and error shapes, the per-command
  `--json` error view and `check`'s exit 2 are stated as the code has them; the troubleshooting entries
  for a non-TAP test command, D2/D4/D7 and the scenario-ID rule (the ID starts the test title) are
  corrected; the concepts handbook names P3 as the reviewer prompt, hands a fresh reviewer its four
  default inputs instead of a ledger, replaces the fast/standard table with the runbook's risk list,
  and no longer says `archive` writes the knowledge base; the mini-kv walkthrough's `init` and KB
  example run as written; OpenCode joins the tool tables; the CI page installs from the repository
  until 6.0.0 is on npm; the stage markers (`6.2`, `batch C`, `V3`) are gone.

### Preview snapshot — `preview/v6-20260926` (limited-use preview line `release/v6`)

This tag fixes the v6 line at de304fc (plus this note) as a **limited-use preview**: two real
projects have run the v6 line since 2026-09-10 (on 59e5c15) and the line is now offered for
installation from this snapshot. It is **not a release**: the package version stays
`6.2.0-rc.0`, nothing is published to npm, `main` still points at 5.0.0, and the entries below
remain "Unreleased".

Known limitations, stated as they stand:

- **Cost is not endorsed.** The one direct measurement against rc1 was unfavourable and could
  not be attributed (see the cost-record entry below); a later paired run of a reconstructed
  slice showed no repeatable advantage. Nothing here claims to save time or tokens.
- **Only Claude Code is verified** as a client (README support matrix). The Codex CLI,
  OpenCode, Windsurf, Cursor and Copilot entries are installed but not exercised.
- **Behavioural acceptance gaps are on record** for the shared-rule routing (G) and the stall
  routing (W2) that entered v6-dev with the S2 merge; the human accepted that scope knowingly
  (`work/astra-discuss/fast-plan/V6DEV-MERGE-SCOPE.md` in the lab, not in this repository).
- The review loop's round-2 stop of 6.0 was retired in favour of the owner-held
  `review-round-limit`; real-project data from the 59e5c15 period shows the old stop was
  routinely bypassed, which is consistent with the change but does not validate the new limit.

Later preview snapshots are cut from `release/v6` after v6-dev work merges back; fixes in flight
(authorization-scope, archive-manifest) are not part of this snapshot.

### status-last-gate-order: the last decision is the latest owner entry, never a note

- `apriori status`'s `last decision:` line and the `lastGate` field now show the latest OWNER entry of the gates log by its stamp (a tie goes to the later line), `null` when there is none; before, they took the textually last dated entry and could show a `note:` as a decision — in the real corpus 4 of 20 in-flight changes had it wrong. `lastRecorded` is unchanged. Follow-up LG-1 (status-last-recorded, 2026-09-27).

### cli-json-pipe-flush: the CLI exits only after its output has drained

- `apriori <cmd> --json` through a pipe lost everything past 64 KiB: the entry point called `process.exit()` right after `console.log()`, and a POSIX pipe write is asynchronous. The process now exits once stdout and stderr have drained (when nothing is queued it exits at once, as before); exit codes are unchanged — a reader that closed early included — on the success path and the uncaught-error path alike. Follow-up JP-1 (status-last-recorded, 2026-09-27); reproduced with a 90-change project before the fix.

### delivery-material-check: a delivered operating material is checked at its recipient's entry point

- The operator's script paragraph gains one sentence: before it is handed over, a delivered operating material (a script, an API flow, a test manual) is checked against its recipient's actual entry point — the prerequisite state, the inputs and the observable result each step needs — and its key references against the applicable version, with what was not verified stated. Advice only: no stage, checklist, gate or unattended-run demand. Basis: across four real requirements the owner repeatedly had to stop and ask where to look, what state a step needs or which input to use.

### check-recipe-revision: the requirement-level check for any requirement, the script on its own

- The optional requirement-level independent check (`docs/operator.md`) now applies to any requirement, split into several changes or not, before it goes to test, at the owner's call; RUNBOOK §2's risk surfaces are offered as help, not as a validated threshold. Its inputs are pinned to the version checked — each repository's commit and comparison base, the whole requirement's diff, and the effective contracts (the store as of the comparison base with the changes' deltas applied in merge order, archived ones included). It adds three dimensions — regression of the behavior the changes touch and its callers, the permission and data scope of the other entrances to the affected data, and concurrency, transactions and side-effect consistency — counts a finding only once verified against the code, and lets a fix land back in a change still in flight. The prototype-walk guide's requirement-level successor follows (before test, carrying ids, sources and evidence references; carried rows gain no authority); its new edition is registered so existing projects adopt it on proof.
- The owner acceptance or integration script stands on its own paragraph: it can be delivered with or without the check, for the owner or whoever they hand it to; before handing it over the agent runs what it is already authorized and able to run and says which path ran and which did not. No gate.
- RUNBOOK §4 says a delta's preamble and `## Notes` never reach the merged spec, so the source and decision basis a reader needs go in the requirement body. `docs/concepts.md` no longer says a fast and cheap tier is enough for the faithfulness review. P3 is unchanged.

### archive-unreviewed: the owner's closeout of a delivered change without a converged review

- `apriori archive --change <name> --unreviewed`, with the owner's `- <ts> owner: archive-unreviewed <name> — <reason>` in `gates:`, archives a change the owner says is delivered although its independent review never converged (or never ran). Real projects left most delivered changes unarchived for exactly this reason: once the work shipped nobody closed the process, and no exit said so honestly. Both halves are required; only the phase demand (`build` is accepted) and the review loop's convergence are waived — a pending open item, a standing assumption, an illegal state, a structural defect, a CAS or merge conflict still refuse, and a change at `review` whose review loop owes nothing refuses the flag. Integrity findings of the review evidence (a gap, a removed or conflicting verdict, an orphan transcript) are waived only by name and always make the review `not converged`; a round claimed beyond a family's last attributable one is named `(unattributable)`. The declaration's critical-evidence line says `independent review: none`, `not converged`, `evidence incomplete` or `converged` (only the phase was waived) with each family's last attributable round, the owner's record and every waived demand follow as notes, the manifest carries them in a new `review` key (normal archives unchanged), and `apriori check` names every archive closed this way with its recorded review state. RUNBOOK §4 gains CLOSED WITHOUT REVIEW.

### fence-tilde-readers: one fence grammar, tildes included

- Every structural Markdown reader — scenario discovery in `check` and `verify`, the delta parser, the store scan and the MODIFIED-block engine in `archive`, the process-config reader, gate's truth-doc `source-commit` reader, and the review reader — now uses one fence grammar from `lib/text.js`: a `~~~` fence (a line of three or more `~`, closed by a bare line of at least as many) is opaque like a backtick fence, so a tilde-fenced example of a config row, scenario, requirement, stamp or verdict no longer takes effect. A store's requirement blocks no longer split at a requirement heading inside a fence of either marker (before, a fenced example heading split the block in `archive`'s merge, for backtick fences too); the block keeps its raw text — and a store with no requirement yet (prose, or only a fenced example) keeps its text when its first requirement is added, where `archive` used to drop it. `archive` now reads every rendered store back against its merged requirement blocks and refuses the module, writing nothing, when the text of one part would swallow another (an unclosed fence opener before a block). Backtick fences strip exactly as before, and every spec store and delta in this repository splits into the same blocks (both checked). The grammar is the tool's own, not CommonMark. Follow-up FU-1 of batch-review-fixes.

### init-premanifest-adoption: a project mid-migration keeps its adoption pass

- `apriori init` on a project with no `apriori/managed.json` whose runbook predates the run (a regular file) records what it creates as always and marks the manifest `"adoptPending": true`; `apriori update` treats a marked manifest like a missing one for the adoption on proof of unlisted files — the older runbook, command files whose bytes are a shipped generation — while listed files keep their rules, and clears the mark after a complete run. Before, init's manifest of only its own files ended that adoption and left the older runbook and command files unmanaged. Follow-up FU-2 of batch-review-fixes.
- `managed.json` accepts an optional boolean `adoptPending`. An older CLI drops it when it rewrites the manifest; MIGRATING gives the by-hand recovery.
- `init`'s report no longer ticks an action that wrote nothing (a skip with a reason).

### batch-recheck-fixes: three findings of the requirement-level re-check

The requirement-level re-check of batch-review-fixes (9020f02) found all 19 original findings addressed and confirmed three new ones (two adversarial votes each), fixed here under their ids.

- **check-self-R1 (and BRC-R1/R2 of this change's review).** CK-11 no longer parses CommonMark in the runbook header: by the owner's decision (2026-10-03) the header region is read literally, and any run of three or more backticks or tildes in it fails as an unsupported header format, naming the line. The line-based fence reader kept missing container edges (quotes, list items, list continuation, an ordered list after a paragraph); none can be misread now. This withdraws CK-12's tolerance of a fenced occurrence in the header; the body region is unaffected.
- **guide-R1.** `update` adopts an unrecorded guide only on a read located on its descriptor — never on a pathname check — so on macOS and Windows an unrecorded guide is held back `not refreshed` like an outdated one (delete it and rerun `apriori init`).
- **SST-R1.** The guide tests follow the platform: where no descriptor can be located the suite asserts the refusals, and symlink-dependent cases are skipped on Windows as elsewhere in the suite; the whole suite passes with `/proc` hidden.

### batch-review-fixes: the 19 findings of the 10-02 batch's requirement-level check

A requirement-level independent check (codex, two adversarial votes per finding) over `5d3fc78..c290842` confirmed 19 findings; this change fixes all of them under their original ids.

- **Guide install (guide-1..4).** The guide is created exclusively (`wx`): whatever appears at the path after the checks is never followed or overwritten (residual stated in MIGRATING). `init` records every file it creates the moment it exists; `update` adopts an unrecorded guide only when its bytes are a shipped edition (`GUIDE_GENERATIONS`, kept honest by PW-02), and judges and rewrites a present guide through one no-follow read and an identity-checked no-follow write, each checked to be inside the project on the opened descriptor, so a symlink swapped in meanwhile — for the guide or for its directory — is never written through; where a descriptor cannot be located (macOS, Windows) or the guide has another hard link, the rewrite fails closed as `not refreshed` with the delete-and-`init` cure. The update summary reports `N missing or obstructed (skipped)` instead of "everything already matches". `doctor` judges the guide by lstat as update does — a symlink or a non-directory `apriori/guides` is a finding with the move-aside cure.
- **check --self (check-self-1..4).** An existing but empty EN/CN mirror is aligned, not skipped. CK-11's version entry ignores every CommonMark fence (``` and ~~~, closed by the same character at least as long, at the fence's own blockquote depth, unclosed to the end); the shared `stripFences` stays backtick-only for now (follow-up `fence-tilde-readers`). The CK-11 and CK-17 spec text says what the code does: major.minor, whole-verdict recognition.
- **Recipes and handbook (goal-1, shipping-docs-1/2).** Review & Deliver, which can go back to Build & Test, ends at that stage's 25-turn bound too; Build & Test's condition names what is still open; the concepts mini-kv goal (both editions) carries the human-stop outcome and the bound; the CLI reference names the three forms of an escalated family `--force` answers, the owner's reframe at the limit included.
- **Guide text (PW-1/2).** Recorded owner decisions come before the requirement sources (guide §4 and the runbook's Ground bullet); a walk before any change exists registers nothing, creates no change and lists its owner rows by id for the change that later takes it up.
- **Specs and tests (SST-1..6).** PR-11/PR-16 (and the stale PR-08/PR-10 wording in the same block) state the current runbook; PR-66, PR-67, PW-02, PW-03 and PW-05 now assert what their scenarios promise.

### requirement-check-recipe: an optional requirement-level independent check

- `docs/operator.md` (with the identical recipe and a Chinese explanation in `operator_cn.md`) gains an optional fifth `/goal` recipe for a requirement split into several changes: after its last change is archived, a reviewer independent of the building session reconciles every `in` row of the source checklist (corrected rows against their ruling), traces the end-to-end paths, checks delivery dependencies handed outside the workflow and the assertion and run conditions behind each tick; it reads the code and does not fix it. Its inputs are listed apart from P3's default input.
- The report, every re-check and the one current checklist live in the requirement's document directory — never in an archived bundle or a change's `review/` — and the report pins the code commit, source versions and scope. Necessary fixes land in one or more changes with their own P3, then a separate re-check; a clean check opens no change. The goal ends at a human stop, an actual capability block or a set execution bound only by handing the requirement back, never as a delivery. An optional owner acceptance walk may follow.
- `guides/prototype-walk.md` names the requirement directory as where a requirement-level check keeps its successor checklist. No machine check is added.

### prototype-walk-guide: a prototype walk, as one guide the runbook references

- New `guides/prototype-walk.md` (English), generalized from the walk specification an owner used on a real requirement: a parameterized entry (prototype and version, sources, scope, caps, where kept artifacts and scratch go), the walk's method (static analysis, a local server, runtime discovery, a state model with a justified equivalence basis, traversal, boundaries, path-explosion control by component class, errors, screenshots, coverage), a reconciliation checklist (`ID`, `version`, `observable`, `evidence`, `scope`, `ruling`, `implementation`, `verification`) as the one progress source, four hard constraints, completion criteria and how the result is registered.
- `apriori init` installs it as `apriori/guides/prototype-walk.md` and records it; `apriori update` installs it on a project that never had it (`created (first install)`) and manages it like the runbook afterwards; both skip, with a reason, a path that is not a regular file or resolves outside the project. `apriori doctor` D2 reports the guide missing when the runbook names it. `package.json` ships `guides/`.
- RUNBOOK §4 Ground: when the sources include a runnable UI prototype meant as an acceptance basis and no walk of it is on record, the agent offers an optional walk once per requirement (the answer recorded as a `decision`), and reads the guide in full before running one; its checklist is source material. The header says the runbook is self-contained but for that guide. `docs/operator(_cn).md` tell the human how to ask for a walk.
- The first, deliberately small, use of a runbook-referenced file; the runbook is not split. A CLI from before this change refuses a manifest listing the guide — see MIGRATING.

### owner-calls-and-handoffs: owner items stay the owner's, outside hand-offs keep their id, and a goal can end at a human stop

- §1 R1: an item a review or an outside report marks as the owner's call (a scope, a caliber, a risk to accept) and that no valid owner decision covers is not decided by a broad instruction such as "fix everything else" — it stays a pending `## Open` item until the owner answers; one answer may settle several when it names them. A decision recorded in `gates:` on the owner's behalf carries a `note:` saying so and where the words came from, and says which parts are the agent's. The same paragraph, and §4's archive `--force` sentence, now name the families `--force` carries as the code derives them since limit-ruling: the derived escalation, including the owner-reframe path at the limit.
- §4 Specify / P2: a delivery dependency handed outside this workflow — a manual release step, another repository, a person — keeps its id as a pending item naming its carrier and what is unverified; a document describing the work is not the work done, and a `decision` line never stands in for it. No new grammar: C9 and R5 treat it as any pending item.
- `docs/operator.md` (and the verbatim recipes in `operator_cn.md`): every `/goal` recipe's condition now carries a second outcome — the agent stopped at a human stop (for Build & Test also the 25-turn bound) and its last message names it, what is still open and the decision needed; that outcome hands the change back and is never a pass or a delivery. `/goal`'s evaluator judges only the condition, so a stop listed only in the body kept the loop re-prompting. `docs/concepts.md` §4.7 (both languages) says why.
- From the 2026-10-02 analysis of a real project run; written rules only — the CLI does not check a note's content or what an owner item is.

### runbook-english-only: the runbook has one edition, in English

- `RUNBOOK_cn.md` is gone. `apriori init` and `apriori update` only ever installed the English `RUNBOOK.md` (the repository's README_cn pointed readers at the Chinese edition); keeping it meant every rule change was written and pinned twice. The English runbook is the only rule source. Nothing changes in an installed project.
- The checks that compared the two runbook editions now run on `RUNBOOK.md` alone (verdict phrases, the `< /dev/null` guidance, codex forms, links, CK-11); the EN/CN codex-command comparison is retired. `apriori check --self` fails if a `RUNBOOK_cn.md` reappears (CK-23). Every obligation once pinned only through the Chinese edition is pinned on the English text.
- The runbook header no longer carries a language switcher — in an installed project it linked to a file that is not there. The Chinese human documents (`README_cn.md`, `docs/*_cn.md`) stay and point at `RUNBOOK.md`. This removes a duplicated rule source; it is not a claim that agents execute better.

### limit-ruling: at the review-round limit the producer rules and one re-review decides; the default limit is 8

- A `revise` at the owner's `review-round-limit` no longer stops for the owner. The producer writes one `note: ruling <family> round <n> — <ID>: <fixed|rejected|follow-up|owner> — <basis>` line per finding still open in that round (a necessary fix is never set aside), and exactly one independent re-review follows as the next round — the same reviewer session, answering each ruled id `- <ID>: ADDRESSED|NOT ADDRESSED — <basis>`. `gate` C8 checks it mechanically: legal kinds and a basis, every opening id covered, no id ruled two ways, exactly one re-review, every ruled id ADDRESSED or a pending `## Open` item (an `owner` ruling always pending; conflicting conclusions block), new re-review findings pending, and — when the re-review's provenance does not prove the same session — every `rejected` / `follow-up` pending. These are producer findings, never an owner gate; the re-review round needs no `review-progress` record. A family that passes is closed; its residuals are pending items R5 holds for the owner. Only an `escalate` verdict or a round past the one re-review stops for the owner (reframe as before); a reframe on the limit round itself keeps the old owner path. `--force` is no longer needed at the limit. The archive declaration keeps its three states and lists every ruling after them. RUNBOOK §1 R1/R3/R4, the Fix Packet, principle 9 and the Specify exit (both editions), `docs/operator.md` (a new one-goal Build → Review → Archive recipe), `docs/concepts.md`, `docs/cli.md`, the `/apriori` template (new generation) and the process-config template follow.
- `review-round-limit` defaults to 8 (was 7). An explicit row keeps its value — projects scaffolded earlier carry an explicit `7`.
- Deliberate relaxations the owner approved: no check that a ruling's evidence path exists, and the same issue under a new id, family or change earning no second re-review is a written rule the CLI does not check. The rulings and the one re-review do not guarantee the approach is right. Nothing here claims fewer rounds or lower cost. Basis: human approval of `DA-CONSENSUS` §三 (Claude × Astra, 2026-09-27) with the owner's own two conditions — the default raised to 8, and a flow that stays simple and runs under one `/goal`. Scenarios GT-50..66, AM-87/89..117/136, ST-40/44, CF-30..35, PR-40/41/61/62.

### status-last-recorded: status shows when each change last recorded something

- `apriori status` lists each active change with `last recorded in gates: <time>` — the latest date the change's own `gates:` log carries, to the minute when that entry's time is readable and to the day otherwise — or `unknown (no dated entry | no flow-state)`, followed by one line saying the time is self-recorded and not proof of activity. `--change` prints the same time on its own `last recorded:` line, and every JSON change view carries `lastRecorded: {at, source: 'gates', reason}` (`null` in the error view). The latest date wins whatever order the entries were written in: five of fifteen real in-flight logs with more than one dated entry were written out of order, and in four of them the last line is not the latest entry (two by several days). Status computes no age and labels nothing stale. `lastGate` / `last decision:` keep their meaning (the textually last dated entry). Scenarios ST-41..43.

### review-round-scope: a later review round is scoped to what changed

- RUNBOOK §4 Review & Deliver (both editions) gains one bullet: from round 2 on, the producer's resume message (R2) asks the reviewer to judge each finding still open from the previous round ADDRESSED / NOT ADDRESSED and to review the fix diff together with what it affects (callers, shared state, tests — never trimmed to the edited lines). A new finding outside that diff still counts when it violates the current contract or a safety constraint; anything else is advisory and does not extend the loop. A finding is wording only when fixing it changes neither the contract nor how anyone would execute it. The scope rides on a resumed reviewer session: a later round in a fresh session (the non-Codex path when not resumed, or after failed transport recovery) gets only the default input and reviews the whole change as round 1 does. R2's resume clause points at the bullet. P3 is byte-identical (RIB-10); R4 limits, stop points and the verdict vocabulary are unchanged. Scenarios PR-59/60. Nothing here claims fewer rounds.

### commitment-carry: a commitment handed across a split keeps its id

- Split first and P2 (both editions): a commitment a split hands to another change keeps its id — a pending `## Open` item naming its carrier (`- <ID>: <text> — carried by <change>`) when this delivery depends on it, a follow-up when it does not, never both. The carried line never keeps the `follow-up →` prefix (a pointer appended to a follow-up line leaves it a non-blocking follow-up). The receiving change carries the original id as a pending item with an `observed:` origin line and closes it only on its own exit evidence (§4 landing sentence, §5); pick-up, archive or rename never closes it. No new grammar: the carried form is an ordinary pending item to C9 / R5. Scenarios PR-57/58 (PR-44 assertion updated).

### source-intake: the contract is checked against its sources; a discussion held elsewhere is source material

- P2 [Specify] (both editions) adds a four-question check of the contract against its sources: every in-scope requirement lands (scenario, explicit out-of-scope, or `## Open`), every scenario traces to a source, conditions are testable, source conflicts are settled by a recorded decision or left open. A choice the sources leave to the producer is `decision: producer — <choice>`; a user-visible behavior no source settles is the owner's `## Open` question; only an unproven fact is an assumption.
- Ground: a design document, spec draft or prototype from a discussion held outside the workflow is source material — `observed: <path> — <version or date>; approved: <scope, or "unknown">` — and a decision only as far as the owner approved it. It authorizes neither `apriori new` nor development, and its next steps are not chained on automatically.
- `/apriori-discuss` can save from such a document without re-running the discussion (same two approvals); the discuss template points at the rule by section and stays under its size cap. The `/apriori` routing template treats "build this design concluded elsewhere" with the document pointed at as identifying the work; the exhaustiveness clause stays last. Both templates get a new generation in `TEMPLATE_GENERATIONS`, so `apriori update` refreshes installed copies. The store's stale PR-07/09/14 wording is rewritten to current semantics. Scenarios PR-53..56.

### archive-manifest: an archive records what it contained, and check reports drift

`apriori archive --write` now writes `archive-manifest.json` into the bundle — one sha256 per
regular file (streamed; review raws included), symbolic links recorded as `link:<target>` and
never followed, the manifest itself excluded — **inside the transaction, before the first store
byte is staged**: if the manifest cannot be produced or written the run stops with nothing
written, so no state exists in which stores were rewritten but the archive lacks its baseline.
The move reuses the stamp the manifest recorded; a rerun after a failed move recomputes it.
Dry-run counts the entries and writes nothing.

`apriori check` (both modes) re-lists every archived bundle that carries a manifest and reports
differences as `! archive drift: <dir> +added −removed ~modified` with one line per path —
a **note, never a failure**: appending material to an archive is not always wrong, but it must be
visible. Bundles without a manifest are summarised in one `no baseline` line (archived before
manifests were written, or the manifest is gone — check cannot tell which and says so); an
unparseable manifest is named. Content hashes, not mtimes, so a touched-but-identical file is
not drift. Nothing repairs, rewrites or deletes a manifest; `status` is unchanged.

Why: the archive is documented as a frozen snapshot, but a real project wrote eight review
files into an archived bundle seven days after archiving with no trace (Claude × Astra
consensus 2026-09-26, `DN-CONSENSUS` / `TT-CONSENSUS` in the lab). Scenarios AM-128..131,
CK-19..21.

### protocol-text-consistency: the descriptions catch up with the code

No obligation is added or removed. Sentences that still described retired mechanisms are
brought back to what the code and the recorded rulings say: §4's archive sentence now names
the readiness predicates the CLI runs (C3/C5/C8/C9 — a legacy `open` ledger row is the
one-shot migration refusal, a pending `## Open` item or a standing assumption refuses, and
`--force` covers only an answered `reframe` and a named `archive-drop`; an `archive-force
ledger` record forces nothing); the CN edition is realigned with the EN obligations at four
sentences that drifted in earlier edits (the kickoff no longer names a requirement-document
sign-off, R3 says "every phase change", the Reality Check bullet states the assumption
lifecycle once, the follow-up bullet says 委托); the EN Specify bullet attributes "contract
only — never source" to the producer's revisions, not to the reviewer; the concepts handbook
describes cross-round review memory as `## Open` + the reviewer session + `review-progress`
instead of a cumulative ledger, names P3's default inputs as contract / diff / `## Open`
items / uncovered boundaries, and lists the same archive refusals as §4; VISION's paving
table no longer presents a machine-read ledger, a verification matrix or test names carrying
ids as current mechanisms. Store specs: PR-08 says five R1 decision points, RY-17 / AM-82 /
AM-89 / AM-121 describe a `closed` row and the owner's limit instead of an `open` row and
"round 5", GT-04 no longer lists `lineage`. `scripts/check_docs.py` is removed — it had no
caller, its phrase table had drifted, and `apriori check` is its superset (CK-18).
Left open on purpose (no ruling to lean on): where a decision's "why" lands (VISION L9),
whether the P11/P12 row is deleted or replaced, and the CN §4 "By default" wording.
Test-side only, after the review rounds: the AM-30 reference parser now treats a trailing
`## Notes` section as the boundary the merge already ignores (this change's deltas are the
first in the corpus to carry one), and the LNG-07 golden re-pins the two store hashes the
archive rewrote (archive-merge, readiness) — the same deliberate re-pin 2716a54 and 84b6e83 made.

### earlier S2 commits that had no entry

- **G (e4200c9)** — both runbook editions route work by the delegation held, not by phase
  (the §1 table); finishing a delegated piece is a normal end, not a sixth stop; a capability
  block is reported as such. The `/apriori` template moved to a new generation.
- **W3 (c38dc5a)** — §4 states the review-input boundary: an earlier round's conclusion is not
  re-fed to the next reviewer under another label; a fact you re-verified yourself may be
  recorded; the diff is never trimmed by path; the three Reality Check kinds obey the same rule.
- **W2 (7c59510)** — §0's Fix Packet step first asks whether the family has already stopped
  (now: at the owner's limit or on `escalate`, per review-round-limit) with no valid `reframe`;
  if so it stops under R1's third point instead of entering the fix loop.
- **ac665ca** — the distributed `/apriori-discuss` template treats a scope stated in the
  request as an approval already held and only asks for the decisions that remain the owner's
  (template generation bumped; the runbook is unchanged).
- **discuss-save-fidelity (b649bc5)** — a discuss save is a faithful record of the four things
  said: it adds no commitment, risk acceptance or blocker, promotes no assumption, and a
  repeated save changes nothing of substance (RUNBOOK §4, P6; template generation bumped).
- **discuss-save-inference (1a35804)** — a decision is recorded only as far as the human stated
  it: an inferred one lands as an `assumption` or an `## Open` item, an unanswered question
  stays open, and holding the save approval does not license writing before the conclusion
  is stated (RUNBOOK §4, P6; template generation bumped).
- **P1 (4fd899b)** — `apriori init`'s closing "Next" is routed by intent; README (both
  editions) gains the two-interfaces table; RUNBOOK §0's entry paragraph follows.
- **P0 (0178b67)** — doctor D4's cure is the runnable `apriori init --tools <key>`;
  `check --self` CK-05 rejects the v1 fossil phrases (explore/propose/apply/archive); the
  `/apriori` template restores R1's third stop (now the limit / `reframe`) in a new generation;
  two obsolete obligations leave the handbook.
- P2 (46bb329) is an internal refactor (`commands` map, K=1 byte-identical install) with no
  visible behaviour change and needs no entry of its own.

All notable changes to `apriori-cli`. Versions follow semver; the stability promise: CLI surface & flags, `--json` shapes, the delta format and the flow-state schema only break in a major.

### scope-disposition

- Review findings get a per-finding disposition with its basis (contract / existing constraint / new ask) and a necessary-fix criterion (RUNBOOK §4 Review & Deliver, both editions; P3 untouched). A new ask the delivery does not depend on is registered as `- <ID>: follow-up → <new-change-name> — <text>` in `## Open`: C9 / R5 / the archive declaration / `status` report it as a note, never a blocker (`followUp` in `status --json`, `null` elsewhere); the grammar is exact and anything else stays a pending item. No closed vocabulary, no C8 marker check (S6, plan consensus 序 3).

### archive-drop-guard

- `apriori archive` never drops a store scenario silently: a MODIFIED replacement whose `dropped` class is non-empty is refused (`RESULT: REFUSED — nothing written`) with a `— DROPPED SCENARIOS —` block and a manifest fingerprint; release = the owner's fingerprint-bound `archive-drop <change> sha256:<fp> — <reason>` entry **and** `--force`. Ambiguous keys are never forceable; `missingLines` stays report-only; the single-file form refuses drops outright. `buildProjection` exposes `sources` (the store/delta texts of its own parse) for the manifest.

### review-round-limit: the review loop's limit belongs to the owner

The fixed round-2 stop and round-5 stop-loss of 6.0 are retired. One human-held number —
`| review-round-limit | <n> |` in `apriori/process-config.md` (missing row = 7, integers >= 1,
shipped visibly in the scaffolded template; the agent never writes it) — governs every review
family. A `revise` below the limit never stops the loop by itself; the loop stops for the owner
only on an `escalate` verdict or a `revise` AT the limit (`accept` at the limit proceeds), both
reported as the derived escalation the owner answers with `reframe … <split|tests|redo|accept-risk>`.
From round 3 on the producer logs a `note: review-progress <family> round <n> — issues; actions;
evidence; approach` entry that C8 checks structurally (family/round, four parts, coverage of the
ids that open list items or table rows of the previous round's summary, existing evidence paths)
— never an owner gate. An invalid or conflicting limit row blocks C8 and archive R4 naming the
key, the value and the legal range; no default is substituted silently. Cumulative counts never
reset. Why: across 37 real review families, 24% were still revising at round 2 and every one of
them converged by round 4 once allowed to continue; none reached round 5 — the round-2 stop was a
standing blocker only a human could release, not a rare escape hatch.

### S2 P3: a dedicated `/apriori-discuss` entry, and what its manifest does not do

`init` now installs **two** command entries per command-level tool: the existing `apriori`
entry and a thin `apriori-discuss` shell. The shell points at the runbook by **section**
(§4 Discuss first, §1 R1, §0) and carries no second copy of the rules.

**Compatibility boundary — read this before upgrading an existing project.**

`apriori update` will **not** adopt the new entry into a project whose `apriori/managed.json`
predates it. A file the manifest never registered is reported `unmanaged (skipped)`, not
silently taken over — adoption requires proof of provenance, and that rule is unchanged.
This is deliberate: on an upgrade the file at that path may be something you wrote.

To hand the entry to the tool, run `apriori init --tools <tool>` — it registers the entry and
writes the shipped bytes. `doctor`'s D4 reports the gap and prints exactly that command.
Hand-edited entries are protected either way: `update` leaves them alone, and re-running
`init` does not clobber a sibling entry you edited.

**Client support is claimed per verified client, not per shipped file.** The README support
matrix marks Codex CLI (its `.codex/prompts/` entry was never shown to expand — b0cba2c),
OpenCode, Windsurf, Cursor and Copilot **not yet supported**: those paths were not exercised
for discovery, invocation and argument passing. They predate this round and are tracked
separately.

### cost record for the v6-dev line: measured once, unfavourable, unattributed

*Not a code change.* This entry exists so that the next person to reach for "6.x is leaner"
finds the measurement instead of the intention. The v6 line was cut to make the document layer
lighter; whether that makes a run cheaper has now been measured once, and the answer is not yes.

- **What was measured.** One bugfix slice, replayed by two arms differing only in the apriori
  version: `v6-dev@59e5c15` against `v6.0.0-rc1@5dcbf04`, same task, same model, same machine.
  Producer token (deduplicated by message id) came out **+20.1%** on the v6-dev arm
  (118,894,140 vs 98,970,684). Execution time was flat on the bound ruler and up on the
  alternative one — the two rulers disagree, and that disagreement is itself unresolved.
- **What the number does NOT establish.** A third arm ran the *same* `v6-dev@59e5c15` with the
  *same* task; it used **fewer** turns than the rc1 arm, and the two mechanisms the first analysis
  had attributed to the version (more turns, more state-file writes) did not reappear on it.
  Within-version spread is the same order as the gap being attributed to the version, and there
  is only one rc1 run, so its own spread is unknown. **The version effect is not identifiable
  from this data** — which is not the same as absent.
- **What DID replicate.** All three v6-dev arms produced flat per-topic delta specs where the
  rc1 arm produced one nested monolithic spec. The version changes the shape of the artifact.
  Cost does not track that shape.

*Claims discipline:* until a design exists that measures cost and quality in the same run with
repeats per arm, **this line does not claim to save time or tokens against 5.x or against rc1**.
Green tests, a shorter runbook, and fewer words in the document layer are not benefit evidence.
The one direction that has been measured points the wrong way, and it is not yet attributable to
anything we could fix.

### D8 stops probing two generic directory names

**Branch `feature/d8-narrow-legacy-roots`, cut from `v6-dev`.** Reported from real trial use
(2026-09-10): a user's own `requirement/` directory — their product notes — made `apriori doctor`
say *"legacy 3.x layout root(s) present … migrate the artifacts into their change bundles"*.

- **`LEGACY_ROOTS` narrowed to the apriori-owned paths**: `apriori/review`, `apriori/design`,
  `apriori/explore`. Dropped `requirement` and `spike`. **Both were genuine 3.x protocol paths**
  (3.4.1's `lib/new.js` told changes to draft `requirement/<name>-req-v1.md`; MIGRATING.md 4.0 maps
  them and that mapping stands) — but they are also ordinary directory names any project may own,
  and the probe is existence-level: it never reads contents, so it cannot tell a 3.x artifact from
  the user's own material. This is a **false-positive trade-off, not a correction of history**.
- **Accepted cost**: a project whose *only* remaining pre-4.0 artifacts live in `requirement/` or
  `spike/` is no longer reminded by D8 or `update`; MIGRATING.md now states that this migration is
  the user's own manual check.
- Affects `doctor` D8 and the `apriori update` legacy warning (one shared list, both narrowed).
- D8 does not gate `gate`/`archive`, but it does count toward doctor's own findings total and
  exit code — narrowing removes a false ✗ from otherwise healthy projects.
- Specs synced to the three-root policy: `specs/doctor`, `specs/update`, `specs/protocol`
  (history vs. probe list now distinguished), MIGRATING.md (probe scope note added, mapping table
  untouched).
- Tests: `DR-13` re-anchored on apriori-owned paths; **`DR-21` new** — a user-owned `requirement/`
  + `spike/` must keep D8 `ok`; `UP-12` asserts the same for `update`'s warnings, covering both
  generic names.

### 6.2 code layer · one mechanism of risk acceptance

**Branch `v6.2-code`, cut from `v6.2-sub-doc`.** The runtime consumers the 6.2 document layer had
already stopped teaching are retired, and risk acceptance is unified on ONE mechanism.

- **`## Open` items + `evidence-accept <ID>` replace the Evidence row table.** An item is
  `- <ID>: <text>`; pending until the owner records the acceptance (grammar, parser and revoke
  unchanged); accepted items do not block and are reported `accepted, still present`; a line
  without an id blocks and cannot be accepted; duplicate ids fail closed; an empty section owes
  nothing. Deleted: `EVIDENCE_STATUS` and its alias table, `producer-diff`, the
  `contract-mutation` reserved row, the standard quota, the "no rows is a refusal" rule, the
  scaffold-row filter. Kept: `unreadable-delta` fail-closed, CAS, C1, C8/R4, `--force` semantics.
- **Legacy `## Evidence` migrates by rule** in flight (a `blocked` row, or an `owner-accepted` row
  with no valid acceptance → migration blocker; a row with a valid acceptance → accepted item;
  the rest ignored with one note); archived bundles are
  recorded, never re-judged.
- **The issue ledger has no consumer.** Gate C4 is a placeholder (`n/a`), archive R3 is gone,
  `status` never opens `review/issues.md` (`openLedger` stays, always `[]`); an `archive-force`
  record is reported as `note: archive-force has nothing left to force in 6.2`. The round-5
  escalation force path never depended on the ledger class and is untouched.
- **`mode:` is optional and inert.** Absent is fine, `fast`/`standard` echoed, anything else
  blocks C3; `risk.effectiveMode` and every `fast → standard` announcement are gone;
  `contract-mutation` is reported as information (`risk[]`, a C9 note). `status --json` keeps
  `mode` and `effectiveMode` (equal).
- **`gate --review-ready` has two items**, `tests` and `open` (readable Open section, no standing
  assumption, no kind-less Reality Check line); pending items never fail it.
- **C2 is a placeholder** (`n/a`, nothing read); `tasks.md` is never opened.
- **`apriori new`** writes no `mode:` line and no `## Evidence` section; `## Open` shows the id
  form. The archive declaration derives from `## Open`.
- **Batch A-2 — one flow-state reader (`lib/flow.js`, a leaf), one explicit Markdown subset.**
  A compatibility corpus (`test/fixtures/flow-corpus/`, FC-01..21) pins what stays readable
  (annotated headings, `*` bullets, indented continuation, CRLF, case-different titles, `T1100`
  / `T11:00`, Chinese reasons, 2026-02-31 — range-checked, not calendar-checked) and what is now
  a structural defect naming its line: a numbered or bare line under `## Open` / `## Reality
  Check`, a section written twice, a scalar set twice with different values (C3/R1 too), an
  unclosed fence or comment. Fenced and commented content is inert everywhere (an example
  acceptance authorizes nothing). Defects block C9/R5 and review-ready `open` on an active bundle
  and are recorded on an archived one. `lastGate` reads the gates block only.
- **Batch A-3 — `escalation:` retired; escalation is derived (stage × decision status).**
  `pending` exits 3 (`status --escalation`); `acknowledged` (owner reframe on record) is shown,
  never a stop by itself — C8/R4 still judge convergence; `historical` (archived) is shown as
  history and never exits 3 (RL-43), while evidence corruption in an archive still errors
  (RL-44). A hand-written `escalation:` with content in an ACTIVE bundle is a migration refusal
  at C3/R1, review-ready and the hard stop (`move it to ## Open …, then delete the field`);
  absent/`none`/`n/a` fine; archived → history. `apriori new` stops writing it. `status --json`
  adds `acknowledged` / `historical`; `--escalation --json` is `{change, escalations,
  acknowledged, historical}`. Tests: `escalation-states.test.js` (ES-01..09); ST-14, NW-04 updated.
- **Acceptance round 3 (Astra residual).** `status.requestOf` / `gate.requestOf` are the ONE
  normalization of parsed flags → `{change, json, …}` on the normal path and in the error views
  alike: an empty-string `--change` is no change (status: the list view; gate: `change: null`),
  a repeated `--change` is last-wins, an explicit `--escalation` keeps the escalation view.
  Pinned on the normal path, the strict-parser rejection and a real ENOTDIR (`apriori/changes`
  as a file): `accept-r3.test.js` (AR3-00..03).
- **Acceptance round 2 (Astra F5 partial).** The error views no longer re-guess argv: `args.consume`
  is the ONE token walker (a value flag consumes the next token verbatim, a repeated value flag is
  last-wins); `parseStrict` is its strict face and `args.recover` its lenient face, and every
  `jsonError(msg, argv)` (status, gate, verify, doctor) recovers `{view, change, json}` through it
  — returning null when `--json` was swallowed as a value — for the strict-parser rejection and
  the top-level exception handler alike. `status --change --escalation --json` is a change-view
  error for a change named `--escalation`; `--change c --change absent` errors for `absent`;
  `gate … --test-cmd --review-ready --json --bad` is a gate-view error. Tests:
  `accept-r2.test.js` (AR2-00..06). Advisories: AR-F6/F7 deduplicated; status.toJson comment fixed.
- **Acceptance round 1 (Astra F1–F7).** F1 the fence scanner records the opening marker
  (backticks or tildes) and its length; only a same-marker, at-least-as-long, bare line closes —
  an owner entry inside a ```` block quoting a ``` block authorizes nothing. F2 inside a section
  only a heading, `gates:` or a known state key ends it; a bare `risk: …` under `## Open` or
  `assumption: …` under `## Reality Check` is a located structural defect, never a scalar. F3 the
  legacy-ledger probe consumes the scan's own defects: an unclosed fence/comment in
  `review/issues.md` is a migration error, never "no open rows". F4 `init --test-cmd` validates
  the RAW argument and proves the round-trip through the real reader: comment markers, edge
  whitespace and newlines are refused before any write. F5 one JSON constructor per view for
  success, strict-parser errors and uncaught exceptions alike (status change/list/escalation
  views, verify, gate, doctor); the bin seam asks the command for its view. F6 `legacyIdentity`
  reads the five 5.x keys off the same fence/comment-stripped structured pass (`flow.legacyKeys`);
  fenced or commented examples are inert, live keys still refuse. F7 archive's old-duplicate
  debt counts occurrences (same-file too), still report-only. Tests:
  `accept-r1-reader.test.js` (AR-F1/F2/F3/F6/F7), `accept-r1-contracts.test.js` (AR-F4/F5);
  JC-04/JC-08 oracles replaced; MD-07 names `lib/flow.js` as the one place spelling the legacy keys.
- **Batch A-9 — identity, docs, install-time links.** Pinned on the PACKED artifact
  (`identity.test.js`): `--version` = `6.2.0-rc.0`, both runbook headers `runbook-version: 6.2`,
  the copied `apriori/runbook.md` and `update`'s target are the packed runbook byte for byte; the
  installed copy links nothing as if it were beside it. MIGRATING has ONE 6.2 section with an
  index of the nine changes. Extras from batch B: the readiness message says "could not rule out a
  contract risk"; docs/legacy labels `§4.8` (the anchor it always pointed at); concepts cites
  `cli §8.1 Spec-authoring rules` by link; concepts §7.4 no longer says archive "forces the KB
  writeback" — archive never touches `apriori/truth/`.
- **Batch A-8 — the docs-only exception is gone.** Both RUNBOOK editions and docs/concepts no
  longer say a documentation project may substitute `apriori check` for the test command (it
  emits no TAP, so C1 could never pass). One sentence replaces it: a change with no executable
  test evidence has no C1 evidence; a documentation project that wants the workflow must provide
  a real TAP-emitting check. No new mode, no fake TAP adapter. Test: `docs-only-exception.test.js`.
- **Batch A-7 — init / update / read boundaries / raw evidence / doctor D7.** `init --tools`
  validates the whole list before any write (`claude,claud` → exit 2, nothing written). `update`:
  a lone missing `apriori/tmp/` is recreated; old tool-written pointer paragraphs in rules files
  (`init.POINTER_GENERATIONS`, verbatim) are upgraded in place, user text untouched, hand-edited
  pointers left alone; the summary says `N modified (skipped)` when anything was declined; README
  states the pre-manifest adoption policy. Trust-root parity: gate resolves the flow-state through
  `artifactDefect` (symlink → C3 structural, C8/C9 n/a); `risk.scanDeltas` treats lstat/read
  failures as `unreadable-delta` (fs seam for tests); `mdFilesUnder` checks containment and a
  visited-realpath set before descending (escape refused, loops terminate; discovery and the store
  walk report it). A 0-byte `-raw` sibling is a missing raw, named. doctor D7: an archive at
  `phase: review` is the frozen norm; one archived before review is information. Tests:
  `boundaries.test.js` (BD-01..10); CF-18, UP-02-adjacent behaviour, the D7 doctor case follow.
- **Batch A-6 — `--json` contracts and argument semantics.** One fixed envelope per view for
  success AND error: verify (`clean` boolean; argument/config/projection errors print the
  envelope, exit 2), gate, gate `--review-ready` (`{change, ready, items, errors}` for the judged
  view, an evaluation error and an argument error alike), status (single/list/`--escalation`
  carry `errors[]`; resolve and argument errors are JSON), doctor. `--test-cmd ""` refused at the
  argument layer for verify/gate/doctor; `check --specs /abs` resolves; an uncaught exception
  exits 2 (was 1) and emits `{result:'ERROR', errors}` under `--json`. `args.withStrict` hands
  argv to `jsonError`. Tests: `json-contracts.test.js` (JC-01..08, types not key sets); CL-07,
  OI-05 follow.
- **Batch A-4 — `init --test-cmd` round-trips byte-for-byte.** Callback replacement plus an
  explicit cell serializer/parser pair (`config.encodeCell` ↔ `splitCells`); pipe, backslash,
  `$&`/`$1`, unicode pinned; an empty value, a newline, or an odd backslash run before a pipe is
  refused before any write; `--language` goes through the same pair. Tests:
  `init-test-cmd.test.js` (IT-01..06).
- **Batch A-1 — structural preflight before the projection is written.** In `archive` (both
  forms) and `verify --change`: a scenario the delta adds or modifies with no bindable id, an id
  introduced twice, or an id colliding with the store outside the replaced blocks is refused at
  preflight, per delta file:line, nothing written (archive exit 1, verify `structural:` error
  exit 2); recognition is the controlled matcher (`makeIdMatcher(...).batch`), and a matcher that
  cannot run refuses (fail-closed, replacing the integrity report's warning-and-skip). Store debt
  outside the scope is a note, never a block; native tests with no scenario-named tests stay
  legal. `collectChangePairs` moved to archive-merge (one scope derivation for verify and
  archive); `parseDeltaStrict` returns `scenarios` with delta lines; `check.checkScenarioIds`
  deleted (CK-04 is the CLI scan; CK-14 path 1 is the CLI). Tests:
  `structural-preflight.test.js` (SP-01..10); SR-59, AM-47 follow the contract.
- **Batch A-5 — legacy ledger migration gate (one-shot, move not copy).** Active bundles only:
  `review/issues.md` with `open` rows (old table contract, brought back as a private helper)
  refuses at C3 / R1 / review-ready listing each row and its line, and stops `status
  --escalation`; closed-only or missing → nothing; unreadable or unparseable content →
  structural; frozen archives never scanned; the gate never re-fires once no open row remains.
  ID rules documented (one token; closed ids never reused — the CLI cannot prove it). The C9
  assumption message carries the lifecycle (verified → `observed`; carried forward → `## Open`
  item; never both). `status --json` adds `migrations: []`. Tests:
  `legacy-ledger-migration.test.js` (LM-01..10).
- **Fix:** `sectionItems` matched a heading's annotation across newlines, so an empty section
  followed directly by another heading swallowed that heading and read the next section's items
  as its own. Horizontal whitespace only now.
- Docs: both RUNBOOK editions (§0/§1/§2/§3/§4/§5/§6, P1–P3), docs/cli, docs/ci, docs/concepts,
  MIGRATING (a 6.2 section). Tests: `open-items.test.js` (OI-01..10) replaces
  `evidence-status-synonyms.test.js`; the retired behaviors' tests are deleted or rewritten
  (see the commit messages for the ids). 612/612.
- **Zero-semantic deletions (batch B).** Dead code: `archive-merge.parseRequirements`,
  `parseStamp` (+ its three regexes), `DEPRECATED_RE`, `check.fileLinks`,
  `spec-runner.collectScenariosFromTexts`, `new.NAME_RE`, gate's unused `CHANGE_NAME_RE` import.
  Test-only leftovers: `init.parseArgs` (IN-03), `spec-runner.scopedEvaluate` / `opts.scope` /
  `run.scopedVerdict` (SR-69..72). The single-file `archive --store/--delta` form loses its
  unreachable `--changes-dir` move and the usage line that advertised it. One `stripFences` and
  one `HAS_REASON` in the new leaf `lib/text.js`; `CHANGE_NAME_RE` is sourced from `resolve`;
  the two containment helpers are `resolve.containsExistingPath` (existing paths, root counts)
  and `archive-merge.containsFuturePath` (ancestor walk, strict root) — different semantics, not
  merged. 34 exports used only inside their own file are no longer exported. Version identity:
  `package.json` `6.2.0-rc.0`, both runbooks `runbook-version: 6.2`, and `check --self` CK-11
  compares major.minor (a 6.0 runbook under 6.2 code now fails). Docs: review-ready is two
  items; the §6 recipe updates the KB before review-ready; one parametrized test may cover a
  scenario's examples table; the §4.5 matrix pointer and concepts §7.2's P3-input paragraph are
  gone; R1 names five stops in §1 and §6; the runbook's dangling `§6 risk` / `handbook §4.10` /
  footer `§6/§7` / `./README.md` references are reworded. 607/607.
- **The v6.1 fold-in, settled (plan/17 §四.1).** The "user-visible failure surface" rule is
  formally withdrawn and NOT folded in (zero field evidence; the rc1 sentence stands unchanged);
  the reclaim discipline is completed to both halves — the residue (probes, temporary files, dead
  code) and the erroneous statements (a comment or DDL header contradicting the implementation),
  the half two replay arms evidenced. Both review-ready prompts carry the full clause
  (`reclaim-discipline.test.js`, RC-01/02).
- **doctor D7 stops billing frozen 5.x precedent as migration debt.** A 5.x bundle that recorded
  its own closure (`current-step:` at DONE/SUPERSEDED/ABANDONED, or a `next-action:` naming
  SUPERSEDED) and is kept in place as precedent material is frozen history — the same reading
  archived escalations get (`historical`): reported as a D7 note (`frozen precedent (recorded,
  not re-judged)`), never a finding. A 5.x bundle still in flight keeps the finding (MD-12
  unchanged). Test: DR-16. This makes `doctor` pass its own repository, whose superseded
  `archive-preflight` / `hotfix-channel` bundles are owner-ruled to stay in place unmigrated.
- **SUB-18 — the finer-behavior pointer stops dangling.** Both runbook headers sent verdict
  parsing, the CAS algorithm and verify's diagnostic classes to `docs/concepts.md`, which
  carries none of them ("CAS": zero hits); the pointer now names the CLI reference
  (`docs/cli.md` / `docs/cli_cn.md`) and troubleshooting, and the two body pointers of the same
  class ("… are in concepts") follow. Test: ID-05.
- **Batch C row 6 — `delivery:` retired, legacy-tolerated; the archive's third state is one
  fixed sentence.** The field's only consumer was the archive declaration echoing it back.
  `apriori new` stops writing the line; the declaration's third line is now verbatim
  `delivery:          an archive is not a release`, whatever any legacy line says (the 09-08
  no-release ruling). The KEY stays in the reader's state-key set as legacy tolerance — every
  6.x scaffold up to 6.2 wrote it, so an old bundle carrying `delivery:` parses with zero new
  defects, the line still ends a section, and nothing consumes it. `status --json` keeps the
  `delivery` key for one version, always `null`, on EVERY path that carries a change view —
  the success single object, each list element, and the resolve/name/strict-parser error
  envelopes alike; the contract pins the type, not just the key (a `{}` in `toJson` or
  `emptyChangeView` turns DLV-06/JC-04 red — mutation-verified). Both concepts editions teach
  the fixed third state and their output examples print it (DLV-07). Tests: DLV-01..07;
  NW-04, ST-04, OI-08, AM-118, AR-F2 re-pinned; JC-04 extended.
- **Batch C row 7 — `lineage:` moves into the Reality Check decision line, legacy-tolerated.**
  The target branch/line + merge taboo is a Ground decision, so it is recorded as the bundle's
  first `- decision: lineage — <…>` line. `apriori new` stops writing the field and carries
  the sample as an inert comment; C3's required-key table is now `change` and `phase`; the KEY
  stays in the reader's state-key set as legacy tolerance — an old bundle carrying `lineage:`
  (the unfilled scaffold placeholder included) parses with zero new defects and zero new C3
  refusals, and the line still ends a section. `status --json` keeps the `lineage` key for one
  version, always `null`, on EVERY path that carries a change view — the success single object,
  each list element, and the resolve/name/strict-parser error envelopes alike; the contract
  pins the type, not just the key (a `{}` in `toJson` or `emptyChangeView` turns LNG-06/JC-04
  red — mutation-verified). The compatibility replay is the test's own work, not a file count:
  LNG-05 replays every flow-corpus fixture AND every shipped self-repo flow-state with and
  without the legacy line, requiring identical defect sets and C3 verdicts (line numbers
  normalized), zero lineage-attributable wording anywhere, and lineage-free readiness blocker
  sets on the active self bundles (re-adding `lineage` to C3's required table turns it red —
  mutation-verified). LNG-05 is a SELF-comparison, so LNG-07 adds the foreign oracle: the
  frozen 6.1 baseline's (v6-dev@2853684) complete verdicts over the same corpus — defect sets,
  C3 verdicts, full gate blocked sets, active readiness blocker sets — pinned as golden data
  (test/fixtures/lineage-baseline-golden.json, generated via test/helpers/verdict-corpus.js)
  that the shipped code must reproduce literally; a name-keyed C3 refusal that breaks both
  sides of LNG-05's replay alike turns LNG-07 red at the drifted bundle (mutation-verified).
  Tests: LNG-01..07; JC-04 extended; NW-01/04, OI-07, GT-04, RY-03, AM-81,
  MD-09 and the gate corpus re-pinned to the keys that stay required.
- **Batch C row 8 — bundle `--write` moves the change dir by default.** The declaration always
  said archive "merges the delta specs and moves the bundle", but the move happened only under
  an explicit `--changes-dir` (P6: declaration-behaviour mismatch). The behaviour is aligned to
  the declaration: `--write` merges AND moves to `<changes-dir>/archive/<stamp>-<change>/`;
  `--changes-dir` is only a location override; the destination containment probe now runs on
  every `--write`, and so does a destination SHAPE check (a plain file, a symlink to one, or a
  broken link squatting on `<changes-dir>/archive` is refused in preflight, exit 2, before
  anything is written). The `ARCHIVE DECLARES` block is computed early (the INCOMPLETE
  backstop needs it); a frozen SUCCESS declaration (`implementation: complete`) is published
  only in the dry-run report as the documented preview, or after the move actually succeeded.
  The INCOMPLETE backstop is the one refusal that also prints the block — exit 1, nothing
  written, and the declaration it prints is a NON-success one (`implementation: INCOMPLETE …`
  plus `RESULT: NOT READY — nothing written`). A run that fails in stage/commit/move exits 1
  with no declaration at all, and a move failure after committed stores says
  `stores committed …` rather than claiming nothing was written. Dry-run still moves nothing;
  a refused run (preflight / CAS / readiness) still moves nothing and merges nothing.
  Tests: ADM-01..04 enumerate the three registered path classes with before/after position
  oracles; ADM-05..08 pin the four post-declaration failure shapes (occupied archive path,
  stage, commit, move) against the printed report; AM-18/AM-39 re-pinned to the aligned
  default. A migration note (MIGRATING, 6.2 section) records the retired keep-in-place habit
  and the recovery paths.
- **Batch C row 9 — the single-file `--store/--delta` entry is NOT removed (pre-registered
  exit taken): deprecated in the docs, behaviour untouched.** The registered criterion demands
  a bundle-form replay with byte-identical stores for every legal single-file operation, judged
  PER CASE. The evidence (corrected by P3 acceptance r1): a store outside `apriori/specs` is
  not categorically out of reach — SFD-05 replays the AM-24/25 corpus shapes through a
  root-mapped workspace (`apriori/specs` symlinked to the store's own directory) byte-identically
  at the same absolute path, and pins the replay's two necessary preconditions (symlink support;
  the loose delta migrated into the bundle — beside the store it is refused as a duplicate store
  module). What still has no bundle route, and keeps the entry alive: a non-`*.md` store target
  (SFD-06 — bundle delta discovery reads `*.md` only, exit 2), and callers that cannot adopt a
  mapped workspace plus a ready change bundle. SFD-01 pins the DEFAULT route only (a default
  bundle run never reaches a root `store.md`) and is not a sentinel for the blocking conditions;
  SFD-02/03 prove byte-identical equivalence for the migratable subclass across all three
  registered classes (normal / conflict / CAS, `--no-cas` meaning preserved in the high-level
  form); SFD-04 pins the narrowed deprecation annotation in both doc editions.
- **Batch C row 10 — C5/R4 predicate unification, finished.** The C3/R1 common base had
  already landed (one trust root, one parser, gate C3 = `readiness.checkFlowState`); what
  remained were two judgment layers over the same completeness facts. The judgment now lives
  in ONE predicate — `review.completenessFindings(facts)` (a symlinked summary aborts, a
  verdict doc with no usable raw archive refuses, zero verdict docs attests nothing) — and
  gate C5 and archive R4 only render its findings in their own words. Per the §四 R6 oracle:
  PU-02 pins the complete pre-unification detail strings byte for byte — clean, missing raw,
  MULTIPLE missing (full list, sorted order), empty raw and the symlink abort, on C5 and R4
  both, with no prefix or wildcard matches left (an appended-drift mutation on either
  surface's symlink diagnostic turns it red — mutation-verified); PU-01 pins the predicate's
  own classification including symlink-priority termination; PU-03 runs every shape through
  ALL the renders — gate C5, archive R4, the status view (same facts, reported and never
  judged) and archive's own dry-run return (the R4 findings verbatim, exit codes pinned) —
  while the RY-03/04 one-way implication holds (archivable ⇒ gate-legal, never the reverse —
  the archive phase overlay and frozen semantics are kept stage differences). PU-04 keeps the
  limited static no-`require('./gate')` guard and adds a RUNTIME dependency probe: a fresh
  process exercises facts → predicate → readiness → archive dry-run and then asserts
  `lib/gate.js` is absent from the module cache, so an aliased or computed require is caught
  too (mutation-verified with a concatenated-string require). What is NOT claimed: coverage
  of review/ shapes beyond those enumerated, or process-level isolation beyond the probed
  paths. Tests: PU-01..04. No behavioural change.
- **Batch C row 1 — `artifact-root:` retired, legacy-tolerated.** The field was a
  never-implemented promise (no runtime consumer; every command hard-codes `apriori/changes`).
  `apriori new` stops writing the line; the kickoff prompt, the §3 schema and the §5 layout rule
  drop it in both editions and in concepts. The KEY stays in the reader's state-key set as legacy
  tolerance — v5.0.0's published template wrote it, so an old bundle carrying `artifact-root:`
  parses with zero new defects, the line still ends a section, and nothing consumes it.
  Tests: ARR-01..04; NW-04 updated.
- **Batch C row 2 — low-confidence tool auto-detection is gone.** `.github/` alone no longer
  reads as GitHub Copilot (every GitHub repo has that dir) and `AGENTS.md` alone no longer
  attributes codex-and-opencode at once; detection keeps only markers that name their tool —
  `.github/copilot-instructions.md`, `.codex/`, `.opencode/`, and the unambiguous ones as
  before. Rules-file LOCATIONS are untouched (codex/opencode still write `AGENTS.md`); explicit
  `--tools` and the default path are byte-identical. `doctor` D4 stops flagging Copilot on
  repos that merely have a `.github/` dir. Tests: IN-18, IN-19; IN-01 spec names the
  high-confidence list.
- **Batch C row 3 — the interactive multi-select menu is gone.** `init` without `--tools` is
  now a refusal on a TTY and off one alike (exit 2), and the message names the flag, the six
  known tools and any tools detected in the project — a genuinely present tool is never
  silently left unconfigured. The arrow-key state machine (`parseKey`/`reduceKey`/`renderMenu`/
  `multiselect`/`askTools`) is deleted; the preview + `Proceed? (Y/n)` confirmation and `--yes`
  are unchanged. Every TTY/non-TTY × zero/single/multi cell has an explicit outlet — explicit
  `--tools` installs completely, everything else errors non-zero; no silent partial install
  (P8). A selection that PARSES to nothing (`--tools ','`, pure whitespace) takes the same
  unified refusal as a missing flag — exit 2, known + detected tools, a legal retry example,
  zero writes — instead of a bare `no tools selected` exit 1 (P3 acceptance fix). Tests: IN-20
  (full matrix, plus a real-pty cell via script(1)); IN-10 retired with the menu.
- **Batch C row 4 — the default template keeps only what a user decides.** The scaffolded
  `process-config.md` carries the `language` row alone: the `id-pattern` and `cas` rows
  restated built-in defaults (a missing row IS the default — proven byte-for-byte: omitted vs
  explicit-default configs give identical verify/gate/archive output), and the ~10-line
  pipe-escaping comment moves to the CLI reference — docs/cli.md §8.0 (both editions) now also
  documents the `cas` key and states the built-in id-pattern verbatim as the single shipped
  copy. A custom row on the slim template works exactly as before: `\|` alternation, `[\|]`
  literal pipe, `| cas | optional |`. Tests: CT-01..04; CF-07/CF-12/CF-18 re-pinned to the slim
  surface, config-surface SCAFFOLD_KEYS = language.
- **batch-c-r5 — the Human Operator Appendix moves out of the runbook, verbatim.** Both runbook
  editions' §6 (the three `/goal` recipes and the five owner decisions — audience: the human,
  never the agent) now live in `docs/operator.md` / `docs/operator_cn.md`; the recipe text moved
  byte-for-byte (Fix Packet rule, the 25-turn bound, the escalation policy and every command
  order untouched — the only edits are the migration pointers and the heading level). The old §6
  position keeps a one-line pointer, and every internal §6 reference (runbook audience line, §1
  R3, `docs/concepts` §4.7 both editions) re-points; `lib/` carries no user-visible runbook-§6
  string, so no code changed and gate/check/verify behavior is byte-identical. The moved
  appendix STAYS DELIVERED: `docs/operator.md` ships in the npm package (`package.json`
  files whitelist — owner ruling: the published package is English-only; `docs/operator_cn.md`
  stays in-repo), and both runbook editions name the executable install-side read paths
  (`./node_modules/apriori-cli/docs/operator.md`, `$(npm root -g)/apriori-cli/docs/operator.md`),
  so an installed user keeps the launch / revise-reentry / bound-recovery recipes after
  init/update — proven by a real pack→unpack→install→init→read replay. Tests: OPM-01…OPM-07
  (`operator-move.test.js`; OPM-01's success condition is REVERSED from "docs/ not packaged"
  to "the operator doc ships", OPM-07 is the delivery proof).
  *Claims discipline (pre-registered mediating metric):* the token direction of this move is
  **untested** — green tests and a shorter runbook are NOT benefit evidence; the runbook
  read-event count will be delivered from the validation arm's session jsonl after that arm
  closes, and until then this entry claims relocation + preserved delivery only.

### 6.2-sub-doc · the document layer loses weight (text only; tool behavior unchanged)

**Branch `v6.2-sub-doc`, cut from `v6.0.0-rc1`.** Nothing under `lib/`, `bin/`, `templates/` or the
CLI defaults changes; every `--json` shape, gate/archive predicate, delta grammar and flow-state
field is exactly rc1's. What changes is what the agent reads.

- **Twelve operating principles** open both RUNBOOK editions; the sections below them are their
  operational detail. The runbook keeps only what an agent needs to act on a tool's output —
  the algorithm lectures (CAS, verdict parsing, verify's diagnostic classes) and the 5.x
  contrasts move to the concepts handbook, read on demand.
- **P3 is three questions**, not seven items: established behavior / actual safety constraints;
  real entry-point evidence (semantic faithfulness); scope beyond the goal or undecidable. The
  security surfaces stay named inside question one.
- **Self-added promises are retracted or narrowed by default.** The guarantee-claim discipline
  and its fault-injection tutorials (fsync, root/chmod, kill-after-ack) are replaced by one
  sentence in Build & Test, P2 and P3; established guarantees still need a success-path
  injection test.
- **No default brainstorm ritual.** The stance is "discuss first", entered only when the human
  explicitly asks; nothing durable before approval, then `apriori new` → Ground. The
  diverge→converge choreography (one question per message, 2-3 mockups, coverage checklist) is
  gone from the runbook, P6 and concepts. `/apriori` with no arguments still opens that door.
- **No label-triggered early spec-review.** The Specify loop runs only when the owner asks for an
  early judgment on a specific approach, or the requirement is still substantially uncertain
  after Ground — never because a change carries a risk label, and "when in doubt, run it" is
  deleted.
- **Two contradictions removed:** §2 no longer says standard "costs a task list", and verify's
  GREEN is stated consistently with its advisory UNBOUND/ORPHAN/UNIDENTIFIED classes.
- **Kept, deliberately:** the flow-state template and every closed `gates:` grammar, the Evidence
  row obligation and its `owner-accepted` syntax, the `producer-diff` review-ready row, CAS
  stamping, the verdict vocabulary, the lean four-action closeout, the ledger vocabulary for a
  change that keeps one. Those are tool inputs; they leave with their consumers in 6.2's code
  batch, not before.
- Tests: the text-anchor tests for the retracted disciplines (PR-07/09/11) now pin the
  subtraction; every behavioral test is untouched. 616/616.

### 6.0 slice 5 · the fixed artifact family is gone

**The 5.x seven-step artifact machine is removed from the runtime, the living specs, the tests
and both doc editions in one slice.** A half-removed state would have left the old obligations
and the new minimal flow running side by side, which is exactly what the blueprint's rule 0
forbids: a pilot that runs both proves nothing about either.

- **`current-step` → `phase`.** The state carries the four phases plus two exits — `ground`,
  `specify`, `build`, `review`, `done`, `abandoned`. `current-step` joins `tier`/`track`/
  `track-rationale`/`round` as a refused 5.x identity key: named by `gate` C3, `archive` and
  `status`, never silently read. Archiving happens at `phase: review`.
- **No document family, in either mode.** `apriori new` scaffolds `flow-state.md` plus empty
  `specs/` and `review/`; it no longer creates `requirement/` and names no document to draft.
  Readiness **R2** (the task list) is deleted outright. `gate` C2 can only report `–` — a 5.x
  `tasks.md` is read as a diagnostic and can never block. An absent ledger is `n/a` in both
  modes. Nothing anywhere requires a requirement doc, a proposal, a design doc, a gap report or
  a task list.
- **The ledger blocks on one finding.** A row still reading `open`. An unknown status token, a
  reasonless rejection, an unrecorded `waived`, and an archive-stage `fixed` that never became
  `verified` are reported as **bookkeeping notes** and never refuse — 5.x refused archives over
  those, on changes whose tests were already green. `archive-force` keeps one class, `ledger`.
- **One new refusal, and it is about reality.** The flow-state's `## Evidence` section carries
  one row per risk the change hits (`done | blocked | owner-accepted | n/a`). A `blocked` row
  blocks delivery — `gate` **C9**, archive **R5** — until the owner decides; an
  `owner-accepted` row blocks unless a `gates:` entry names it and accepts it. `--force` is not
  an owner decision, and acceptance never changes the change's mode. Absent section = `n/a`.
- **The Reality Check replaced the gap report.** `## Reality Check` in the one state holds
  `observed` / `decision` / `assumption` lines; `status` reports the counts, names every
  unverified assumption, and reports a kind-less entry as unreadable rather than dropping it.
  No second file was created.
- **`apriori gate --change <name> --review-ready`** re-faces the same evaluation as an
  admission answer and **writes nothing** — no receipt file, no state field, no cache. Four
  items from facts the run already produced: real tests, the evidence rows, the producer's own
  `producer-diff` declaration, and whether the reviewer's default context is available. Exit 0
  ready / 1 not — and a skipped C1 is never ready.
- **`ACCEPT | REVISE | ESCALATE`.** `VERDICT: escalate` joins the closed vocabulary: the
  approach is wrong rather than the details, and it escalates at whatever round it happened.
  Per-family derived rounds, the round-2 reframe, the round-5 stop-loss and the independent
  review floor are all unchanged. What decides whether the review itself must close is no
  longer the mode but whether the change keeps a ledger.
- **`apriori status --change <name> --escalation`** prints every reason a human is being waited
  on — the state's own `escalation:` line, each escalating family, each blocked evidence row —
  and **exits 3**. That exit code is the whole hard-stop mechanism; this repository still ships
  no hook and no supervision system.
- **The numbered gates are gone.** No gate ①–⑤ ladder, no consolidation authorization. Four
  things stop for a human: an escalation, blocked critical evidence, an external side effect,
  abandonment. `gates:` keeps two labels, `owner` and `note`.
- **`apriori archive` declares three states and freezes.** Implementation complete, critical
  evidence complete, released or pending external acceptance — in dry-run and `--write` alike.
  A defect found later becomes a short outcome note or a new change, never an edit to the
  archived bundle. No new mandatory document was introduced to say any of it.
- **`verification-profile` is gone.** The config row had a reader in `lib/config.js` and no
  consumer anywhere: it scaled evidence by PROJECT TYPE, which is the second list §6's risk rows
  replaced. The row, its reader, its spec and its tests are removed; `apriori init` no longer
  scaffolds it. Nothing consumed it, so nothing changes behaviour.
- **Docs and prompts shrank with the machine.** The prompt library went from twelve per-step
  prompts to six: Ground, the producer's contract → review-ready handoff, the independent
  review, the external-side-effect authorization ask, KB reverse-capture, and brainstorm. The
  per-project-type verification matrix is gone — what a change owes is one `## Evidence` row
  per risk it actually hits. The `2c. Scaling verification strength` section went with it.
- **Retired with their premises:** the 5.0 gate golden fixture and its capture script (an
  oracle that would have to declare every case divergent is no longer testifying), the
  `archive-force tasks` class, and the tests that pinned the old artifact obligations.
  Replaced by `test/slice5-subtraction.test.js` — GT-39/40, RY-16..19, ST-12..14, AM-118/119.

- **The default id-pattern is spelled formatter-stably.** The built-in default is now
  `[A-Z]+(?:-[A-Z]+){0,}-\d+[a-z]{0,}` — the exact same language as the `*`-spelled
  `[A-Z]+(?:-[A-Z]+)*-\d+[a-z]*` it replaces, and the accepted ID set is byte-identical. The
  respelling exists because the pattern ships inside a markdown table cell: a `*` pair in a cell
  reads as emphasis, so a host project's markdown formatter or lint `--fix` rewrites it to `_`
  and silently corrupts the scaffolded `apriori/process-config.md` row into a wrong or
  uncompilable regex — observed in the field, and pure toolchain friction rather than a product
  fault. `{0,}` has no markdown meaning. `lib/config.js`, the template's three copies and both
  doc editions state the one pattern; **CF-12** now also pins the VALUE and DEFAULT cells as
  `*`-free and fixed points of the emphasis rewrite, and **SR-08** pins the two spellings as the
  same language over a systematic title sweep. No new phase, doc, workflow step or lint adapter.

**Already-archived bundles are unaffected.** Nothing here is applied retroactively.

**Not yet:** the package and runbook versions stay at 5.0. 6.0.0 identity waits on three pilot
changes, a 7-day observation window after the last archive, and the Owner's release
authorization.

---

### 6.0 slice 4 · one flow, no parallel lanes

- **The hotfix lane is removed.** `apriori hotfix` refuses with a pointer to `apriori new
  <name>` + `mode: fast` rather than an unknown-command error; `lib/hotfix.js`, its dedicated
  tests and its dedicated spec are gone.
- **Leftover lane bundles are diagnosed, never read as changes.** A directory with
  `hotfix-state.md` and no `flow-state.md` is named by `gate` (exit 2) and `status`, with a
  **stage-aware** message: an in-flight leftover is told how to migrate, an archived one is
  told it is frozen history — a write-back instruction aimed at a finished record is an
  instruction to rewrite history. Residue beside a readable flow-state is just residue.
- **The explore track's three positions stopped being legal steps** (`INTENT-CARD`, `SPIKE`,
  `EXTRACTION`); slice 5 retired the whole numbered vocabulary that contained them.
- Living specs and doc text were corrected in the same slice where they still described the
  retired lanes.

---

### 6.0 slice 3 · fast gets a floor, and one risk signal closes its lane

**The hole, reproduced before it was fixed.** A `mode: fast` bundle with an empty `review/`
reached `GATE: PASS`, exit 0, and `archive` merged it. C5 was passing *vacuously* — "0 review
doc(s), every verdict has raw evidence" is true of zero verdicts and attests nothing — and C8
reported `n/a` because no family existed. Blueprint §3 gives fast exactly one independent
review and §7 lists a missing one as blocking; the CLI was enforcing neither.

- **Every in-flight change must carry one COMPLETE, ATTRIBUTABLE review round — either mode.**
  `gate` C8 blocks, archive readiness R4 refuses, `status` reports it, and `--force` cannot buy
  one: after-the-fact authorization is for progress, not for an outside look that never
  happened. §7 lists "the required independent review is missing" as blocking and says nothing
  about mode, and an exemption bought by editing `fast` to `standard` is not an exemption. A
  round is what slice 2's scanner already counts as a family: a summary with a verdict line
  from the closed vocabulary AND its `<stem>-raw.*` transcript. **No review matrix, receipt,
  ledger field or second counter was added** — the rule reuses the one reader of `review/`.
- **On `fast`, that review must also have CLOSED.** Standard's outstanding findings live in the
  ledger, which C4/R3 already drive to terminal states; fast keeps no ledger, so its review is
  the only thing that can close. A family whose **latest** round still says `gaps found` or a
  positive `N issues open` refuses a fast change at `gate`, at archive readiness and in
  `status`. A round-1 revise answered by a round-2 accept has converged and passes. **Standard's
  loop governance is untouched** — its control point is still round 2.
- **`archive` stops being blind to evidence `gate` refuses.** Readiness R4 now reads the same
  `reviewFacts` C5 reads, so a **symlinked** review summary or a verdict with **no raw archive**
  refuses the merge instead of sailing through it — previously `gate` printed `C5 BLOCKED` while
  `archive` printed `RESULT: MERGED` on the same bundle. Neither is forceable: evidence that
  cannot be read is not progress an owner can vouch for. `status` names the symlink as an
  unreadable-evidence defect rather than reporting the empty scan as "no review yet".
- **C5 stops claiming a vacuous pass.** With no verdict document it now reports `n/a` — "nothing
  to attest" — instead of a green tick. Whether that absence is *legal* is the loop's question,
  per mode, and it is answered in exactly one place.
- **One §6 risk signal is now mechanical: a contract-mutating delta.** If the change's own
  delta declares `## MODIFIED`, `## REMOVED` or `## RENAMED Requirements`, an already-published
  requirement is being changed or withdrawn — read off the delta grammar, not guessed from
  prose — and the fast lane closes: `gate`, `archive` and `status` judge the change as
  **standard** and print one shared reason,
  `contract-mutation: <file> <op> '<requirement>'`. An ADDED-only delta does not upgrade.
- **The upgrade is subtractive.** It withdraws fast's two waivers and demands *nothing standard
  does not already demand*: no document is generated, no artifact kind invented, no extra review
  round added. An upgraded change that meets standard's own requirements passes.
- **The five §6 rows this CLI cannot see stay unimplemented, and say so.** UI/prototype,
  data/transaction, config/deploy/environment, permission/security and the source-diff half of
  migration/compatibility need the product's routes, schema, auth or startup config; apriori
  reads none of them, and deriving them would mean the keyword taxonomy §9 and §11 forbid.
  RUNBOOK §2 now states both halves — what the CLI forces, and what is still only your rule.
- **Frozen history is not re-judged.** On an archived bundle neither rule applies: the declared
  mode stands, no signal is derived from an already-merged delta, and the review floor is not
  applied retroactively. Evidence INTEGRITY still refuses at every stage, unchanged.
- **`status` and `gate` now speak the same stage.** `status` was calling a frozen loop
  "stopped" while gate said the stop rule does not apply retroactively — one claim, two
  contradictory answers. `stopped` is now false on a frozen bundle in both, and the history
  stays in the report.
- **What this deletes.** RUNBOOK §2's paragraph promising that the blast-radius list is "**not
  enforced by the CLI** — no scanner reads your diff today" is retired together with the half
  that became mechanical (MD-15 now pins the new boundary in both editions), the `mode:`
  comment injected into every scaffolded flow-state drops from four lines to two, and `new`'s
  skeleton stops asking the human to self-certify the contract surface the CLI now checks.
  The README Quickstart gains the review round it was silently skipping — it walked a fast
  change to archive with no review at all, which is how the hole survived a golden-path test.
- **`--json` gains `effectiveMode` and `risk`** on `status`, plus `review.reviewFloor` (null,
  or why the floor is unmet). `mode` still reports the DECLARED mode and is unchanged.

---

### 6.0 slice 2b · the supervision parameters nothing reads are deleted

**Removed from `templates/process-config.md`:** `step5-cap`, `step6-cap`, `spike-cap`,
`extraction-review-cap`, `shrink-state`, `rejected-ratio-guard`, `shrink-proposal-freq` and
`post-merge-review-freq`. **Not one of them was ever executed.** `getConfig()` is the only door
into that file and every call site names a literal key: `id-pattern`, `verification-profile`,
`cas` and `test-cmd`. Instrumenting that door and running the full suite records 665 reads
across exactly those four keys — none of the eight appears once. They were prose formatted as a
control plane: they read like supervision and were obeyed by nobody. The evidence that this is
not hypothetical is in the corpus — `step5-cap = 25` was hit and exceeded by seven turns in a
real change, and nothing reported it, because nothing could.

- **The shrink governance is deleted with them, not replaced.** RUNBOOK §6's metabolism rule —
  a shrink/expand proposal every N changes, its mandatory data pack, the rejected-ratio guard,
  the post-merge re-review sampling rate and cap restoration — described a control loop no code
  ran and no command could observe. 6.0 adds **no** ledger, metric store, dynamic cap, shrink
  engine or gate in its place. The four outcome measures in the 6.0 blueprint are the whole
  measurement surface.
- **The `/goal` recipes lose their *configurable* `Cap:` clauses — not every bound.** STEP5
  keeps a fixed, non-configurable **25-turn safety bound** written into its recipe text: if turn
  25 ends with any success condition unmet, the loop STOPS and reports the failing evidence —
  which conditions failed, plus the last test and reviewer output — and that is **never a pass**,
  it is a stopped loop for the human. STEP6 carries no such bound and stops on its own exit
  conditions. §6's preamble now says plainly that `process-config.md` budgets neither.
  `gate` C8 and archive readiness R4 govern **review rounds**, per family; they do **not** govern
  STEP5's implementation/test turns and never terminate that loop.
- **Gate consolidation goes from three exclusions to two.** The shrink decision was one of the
  three gates a consolidation authorization could never cover; it no longer exists, so the KB
  sign-off and `intent-card sign-off` are the list. Gate ⑤ loses "turn-cap hit" as a trigger for
  the same reason — a cap that nothing enforces cannot be hit.
- **The STEP5 heading loses its cap** (`### STEP5 — apply · cap: step5-cap (default 25)` →
  `### STEP5 — apply`), the spike is bounded by its intent-card questions rather than by a turn
  number, and `extraction-review-cap` leaves P12 in both editions.
- **No CLI or runtime behaviour changes** — `lib/` is untouched, and C8, R4, archive readiness
  and the review-loop semantics accepted in slice 2 are byte-identical. **The agent-facing
  protocol does change**, and "lib is untouched" does not say otherwise: the runbook the agent
  executes loses the configurable turn caps and the whole shrink-governance rule. STEP5 keeps a
  worst case — a fixed **25-turn safety bound** written into its `/goal` recipe — but it is no
  longer configurable, and it is a bound on the implement-and-test loop, not on review rounds.
- **Two loops, two bounds, stated in §6 so they stop being conflated.** `gate` C8 and readiness
  R4 govern *review rounds*, per family, with no number written anywhere; C8 never terminates
  an implementation loop. STEP5's implement-and-test loop is bounded only by the literal 25
  turns in its recipe, and reaching it means stop and report the failing evidence — a stopped
  loop for the human, never a pass.
- **Three reader populations, not one list.** `id-pattern`, `verification-profile`, `cas` and
  `test-cmd` are read by the CLI through `getConfig()`; `language` is read by the *agent* out of
  the same file and by no command; the default `init` scaffold ships `language`, `id-pattern`,
  `verification-profile` and `cas`, with `test-cmd` added only by `init --test-cmd`. New tests
  CF-19/CF-20/CF-21 pin those three sets separately, and CF-12 drops its assertions on the eight.
- **Your config needs no migration.** The file is human-held and the CLI never rewrites it; a
  row you leave behind is as inert as it always was.

---

### 6.0 slice 2 · the review round is derived per family, in two phases

**New: `gate` check C8 and archive readiness rule R4 — the review loop.** The round is no longer
a number anyone writes; it is counted from the review evidence itself, **inside each review
family** (`req-review`, `spec-review`, `step5-review`, …). Rounds are never summed across
families: a change that ran two healthy 2-round loops did not reach round 5 and is not told it
did. `lib/review.js` is the one reader of `review/` and the one verdict classifier, and it works
in two deliberately opposite phases.

**Phase 1 — verdict MEANING, read leniently, from a CLOSED vocabulary.** Accept phrasings
(`no major issues`, `… , ready to proceed`, `… to execution`, `no spec-vs-code gaps`,
`no findings`, `extraction accepted`), revise phrasings (`gaps found`, `extraction rejected`),
and counts — `N issues open` **or** `N issues found`, singular or plural, any case, a trailing
period fine. **`0` is an accept**; a positive count becomes that family's `issuesOpen`. It is
not a prefix rule: a line reading `no major issues, but 3 blockers remain` opens with an accept
and is refused rather than misread. The hotfix lane's structured trailers (`role=`, `digest=`,
`boundary=`) are stripped as a closed `key=value` grammar; any other tail still fails to
classify.

**Phase 2 — evidence COMPLETENESS, judged strictly.** A round needs a summary, its verdict and
its transcript, and a family's rounds must run **1..N with no gap** — otherwise deleting round 1
would turn a stalled round-2 loop back into a fresh round-1 loop. These **block**: a verdict
outside the vocabulary, one document declaring two *different* outcomes, two documents claiming
the same family and round (refused deterministically, not by readdir order), a summary whose
verdict was removed while its transcript remains, a round-named transcript with no summary, and
an ordinal gap. These are **advisories and never block**: a document whose body was pasted twice
declaring the same verdict both times, and a transcript that was never a review round at all
(`kb-check-raw.txt`). Housekeeping touches neither phase.

- **Round 2 is the control point, per family.** A family still `revise` after ITS round 2 → C8
  blocks that family. The cure is one `gates:` line: `reframe <family> round <n>
  <split|tests|redo> — <reason>`. It names the family AND the round, so it pre-authorizes
  nothing else — and it never waives an evidence problem: those are fixed, not decided.
- **Round 5 is the stop-loss, per family.** Reaching it escalates whatever the verdict says.
  `status --json` grows an `escalation` array of `{family, round, verdict, acknowledged,
  decision}`; a pre-authorization lets the work continue but can never take the escalation out
  of the report, and a malformed document elsewhere never nulls it out.
- **`archive` refuses a stopped loop or an evidence problem** through readiness R4 — nothing
  merged, nothing moved; advisories pass. A stalled round-2 loop is **not** forceable. The
  round-5 stop-loss keeps archive's existing double authorization: the owner's decision recorded
  in `gates:` **and** an explicit `--force`.
- `status` reports `review.families`, `review.problems`, `review.advisories`, `review.defect`
  and `escalation`, and crosses the same trust boundary gate does: a symlinked, escaping or
  non-directory `review/` is named, never read through. There is deliberately **no** global
  `round` field and no per-round trend of newly-found issues — the evidence carries an open
  count, not a delta.
- **One verdict vocabulary.** CK-03 now calls the shared `isKnownVerdict` instead of keeping its
  own prefix matcher, so a phrase the docs checker calls legal is a phrase the loop can read.
  (Side effects: a CRLF-authored verdict line no longer fails CK-03, and a real count such as
  `VERDICT: 3 issues open` is accepted in prose where only the literal `<N>` form was before.)
- C5's verdict↔raw decision is unchanged, but consumes the same scan.
- **Removed:** `step0-cap` and `step2-cap` — the two review-loop caps C8 replaces. Neither was
  ever read by any command. The eight remaining `process-config.md` parameters are left for
  slice 2b, which removes them for the same reason.

**Enforcement boundary (stated, not papered over).** This repository ships no Stop hook and
`apriori init` writes none. What 6.0 provides is the machine-readable signal — `gate` exit code
1 with a blocked C8, archive's `RESULT: NOT READY`, and the `review` / `escalation` fields of
`status --json`. Wiring that into a Stop hook, a `/goal` condition or CI is the project's own
step. The runbook says so in §1 R4 rather than claiming an enforcement that does not exist here.

---

### 6.0 slice 1 · the change identity collapses to one field

**Behavior change (flow-state schema).** `tier`, `track`, `track-rationale` and `round` are
replaced by a single `mode: fast | standard`. Three of the four decided nothing: `round` was
parsed and discarded, `track` was only checked for presence, `track-rationale` was prose. A
5.x flow-state is **refused** by `gate` C3 naming the keys it found — there is no dual read.
Migration: `MIGRATING.md`, one line in and four out.

- `gate` C2/C4 and archive readiness R2/R3 take their waiver from `mode: fast` (same
  behaviour `tier: trivial` had — the recapture moved 0 of 25 corpus verdicts).
- `status --json` drops `tier`/`track`, gains `mode`.
- `process-config.md` is unchanged in this slice; slice 2 removes the two review-loop caps it
  replaces and leaves the other eight never-read parameters to the slice that replaces them.
- A 5.x identity key refuses **unconditionally** — a legal `mode` beside it is not a cure, so
  a stale row cannot ride along into a bundle that looks migrated. `gate`, `archive`, `status`
  and `doctor` all say the same thing and all point at `MIGRATING.md`.
- Fixed: an empty `mode:` used to swallow the following line (the key regex matched `\s*`
  across the newline), so a blank field read as a filled one.
- `test/fixtures/gate-state-a.golden.json` is untouched. The 5.0 oracle stays immutable and is
  now compared by DECISION — result, exit code, per-check status — across a five-entry id map,
  because slice 1 changed the detail wording on purpose. Regenerating it from the current
  implementation would have destroyed the only independent witness this repo has.

---

## 5.0.0 — 2026-08-16 · the mechanical gates stop lying: gate degrades instead of stopping, the ID pattern recognises real IDs, and archive refuses an unfinished change

**Why a major.** Three CLI-surface breaks, and the stability promise above says those only happen
in a major: the single-file `archive` form no longer accepts `--changes-dir`, `gate` gained exit
code 3, and the built-in `id-pattern` default changed. Read the three "Behavior change" blocks
below before upgrading; the migration is one line each.

---

### archive refuses a change that is not finished

**Behavior change (1/3) — `apriori archive --change` now has a precondition.** It refuses, in
dry-run and `--write` alike, with `RESULT: NOT READY — nothing written` (exit 1) unless the bundle
is actually done: the flow-state is structurally sound, passes the legality checks `gate`'s C3
already runs, and says `current-step: STEP6`; `tasks.md` has zero unchecked boxes; `review/issues.md`
is terminal at the archived stage. The predicates are the *same code* the gate runs — `gate` and
`archive` cannot judge a bundle differently.

Why: `archive` performs an irreversible write (it merges into the living store AND moves the change
dir) and until now read nothing about whether the change was finished. In one real project a change
was archived with 6 of 51 tasks checked and nothing stopped it. `gate` reports after the fact; this
refuses beforehand.

**Behavior change (2/3) — the single-file form no longer accepts `--changes-dir`.** `apriori archive
--store <f> --delta <f>` is one-module surgery on a store file; it never moves a change dir now, and
it never accepts `--force`. Consequence: the living-spec scenario `AM-12` ("the store commit and the
dir move are one transaction (single-file form)") loses its subject and is **removed** — this
release's only deletion of an existing promise. The high-level form's move-failure rule (AM-18) is
unchanged.

**Behavior change (3/3) — the single-file form refuses a `--delta` inside `apriori/changes`.** Both
the lexical spelling and the realpath are checked, at path-segment boundaries (`apriori/changes-other`
stays outside). This closes a path by which an ABANDONED change's delta could be written into the
living store. `SECURITY.md`'s "explicit operator-given file arguments are used as given" is narrowed
accordingly, and the bilingual `docs/concepts` STEP6 tutorial now uses the high-level form.

**If you have a script that archives with `--store/--delta` plus `--changes-dir`**, switch it to
`apriori archive --change <name> --changes-dir <dir> --write`. Nothing else changes for surgery on a
store file outside the changes root — that path is byte-for-byte what it was.

**`--force`, and why it needs a record.** `--force` overrides *progress* only: unchecked tasks, and
ledger rows that are `open`, `fixed`, or `rejected` with a reason. It never overrides the flow-state
class (`ABANDONED` above all), a structural defect, a missing artifact at medium/large tier, an
illegal status token, a missing reason, or a `waived` row without its human record. And it does
nothing at all unless the flow-state already carries an anchored `gates:` entry naming the class:

```text
  - <YYYY-MM-DDTHH:MM> gate⑤ (owner): archive-force tasks — <the human's reason, verbatim>
```

The keyword must open the entry's decision text, so `do not archive-force tasks — …` authorises
nothing. Revocation appends `archive-force-revoke <class> <reason>` — `gates:` is an append-only log
— and the last decision for a class wins. Note the honest limit: the authorisation is **standing**
for the bundle's lifetime, not per-run, so a later failure of the same class reuses it until revoked.

**Two limits stated rather than papered over.** Readiness is one look, not a lock: nothing is
re-read between the check and the commit, so a caller must not modify the bundle across the run.
And a *reason* now means "contains a letter or digit in any script", not `\w` — the ASCII-only class
would have made every Chinese reason illegal in a log that is written in Chinese.

**New module `lib/readiness.js`, in two layers.** The base layer is the gate's predicates moved
verbatim (`gate` consumes them; its observable behaviour is pinned byte-for-byte against a golden
captured before the move). The archive layer is separate on purpose: state A's `fileReadDefect`,
`reviewDirDefect` and `containsReal` all funnel every exception into a default, which is right for
callers that only report and unsound for one that writes — an `EACCES` reported as "missing" becomes
`n/a` at trivial tier and the archive proceeds. The archive layer classifies by `e.code` in a single
pass: only `ENOENT`/`ENOTDIR` mean "does not resolve"; everything else refuses and is never forceable.

---

### the default ID pattern recognises the IDs real projects write, and delta gains a legal home for commentary

**Behavior change — the built-in `id-pattern` default is wider.** It was `[A-Z]+-\d+`; it is now
`[A-Z]+(?:-[A-Z]+)*-\d+[a-z]*`, so multi-segment IDs (`AC-BIS-01`, `LIFE-DWS-01`) and
lowercase-suffixed ones (`AC-30f`) bind out of the box. In one real brownfield project 50 of 151
scenarios were permanently unbindable under the old default — verify reported GAPS, gate C1 blocked,
and every change carried a hand-written paragraph explaining that this was a tool limitation rather
than a defect. 4.1.0 made the pattern configurable but left the default alone, and the escape hatch
lives in `apriori/process-config.md` — a file the agent may never write — so the fix never actually
reached anyone: that project upgraded and its config file is still the untouched template.

Compatibility is a `leadId`-level property, and that is the level to check it at: for every title
the old pattern BOUND, the new one binds the byte-identical ID. (A raw `.match()` comparison would
differ — `AC-30f` used to yield `AC-30` — but that was never a binding, because `leadId` requires
the match to start at the title's first character and rejects a trailing word character.) This
repo's own store is unmoved: identical ID set, identical unidentified and duplicate counts.

**What you may newly see.** Scenarios that were UNIDENTIFIED can become UNBOUND (recognised, but no
test carries the ID) — that is the more honest message. **And test names using a lowercase-suffix
convention now bind differently**: a test called `XX-10b …`, written as "a second test for `XX-10`",
used to carry no ID at all (the trailing letter rejected the match); it now binds to the ID `XX-10b`,
and if no such scenario exists it is reported as an ORPHAN. This repo's own suite had exactly three
— the post-archive gate caught them — and they were renamed to the IDs they were always meant to
carry. If you use that convention, expect the same and rename likewise; it was never a real
binding. And if two previously-unidentified scenarios
now resolve to the same ID, they are reported as DUPLICATES: a defect that was always there, hidden
behind the narrower pattern. A project that wants the old behavior can pin it with an
`| id-pattern | [A-Z]+-\d+ |` row, which still outranks the default.

**`apriori doctor` stops sending you to the wrong repair.** D6 used to answer every unbindable
scenario with "add leading IDs" — advice that would have had that project rewrite fifty perfectly
good IDs. It now separates a title whose leading token is ID-shaped (a digit plus a `-` or `_`),
whose fix names the `id-pattern` row, from a title with no ID at all, which keeps the original
advice. Each class produces one finding naming only its own scenarios, with at most three samples.

**D5 no longer borrows the project's ID vocabulary.** Its TAP probe judges plumbing, not identity,
but it read `DEFAULT_ID` — so widening that constant could reclassify a healthy stream: a tagged
`# SKIP` contributes nothing to the parsed count, and `ok 1 - AC-30f pending # SKIP` moves from
untagged to tagged the moment `AC-30f` becomes recognisable, dropping the count to zero and
reporting `truncated or malformed`. D5 now keeps its own frozen classification regex.

**Delta files gain `## Notes`, and lose a silent hole.** A `## Notes` section is commentary the
merge ignores entirely — content, requirement and scenario markers, and stamp-shaped lines alike.
It exists because authors kept writing explanatory headings that the parser read as instructions:
one was refused loudly, and the worse one was not refused at all. A `###` heading that is not
`### Requirement:` inside a requirement block used to be absorbed as body text and written verbatim
into the living store; on a MODIFIED operation the integrity report surfaced it, on an ADDED one
nothing did. It is now a line-numbered problem pointing at `## Notes`. Two consequences worth
knowing: a stamp meant for the delta must sit BEFORE the Notes section, since the section is opaque;
and a Notes-only delta still fails the zero-operation guard, because commentary is not an operation.
Every archived delta in this repo (70 files) still parses with zero problems.

419 tests.

---

### gate degrades the check it cannot run — `INCOMPLETE`, exit code 3

**Exit-code semantics extended.** `apriori gate` gains a fourth outcome: `GATE: INCOMPLETE`
with **exit code 3**, and `checks[].status` gains `skipped`. If your CI treats any non-zero
exit as failure, an INCOMPLETE gate will now fail the job — that is the intended reading: a
gate that could not run its binding check has not passed. The `--json` key set is unchanged
(`{change, stage, checks, result, blocked, errors}` — still no `code` field); only the value
domains of `result` and `checks[].status` grew, and `blocked` still counts blocked checks
only, never skipped ones.

**Why.** A project whose `apriori/process-config.md` lacked a `test-cmd` row got exit 2 from
`apriori gate` before a single check ran — so C2 (tasks all checked) and C4 (ledger terminal)
never executed either, though neither needs a test command. In a real brownfield project that
meant the gate ran zero times across an entire change's life, while 45 unchecked tasks and
zero consistency reviews sailed through. Now a missing test command skips C1 alone: the other
six checks run and report real conclusions, and the aggregate says so. A *broken* test-command
source (conflicting or unreadable config, an empty or whitespace-only `--test-cmd`, a
non-string value through the API) stays exit 2 — broken is not absent. `--test-cmd` is now
judged by PRESENCE, matching `--id-pattern`: an empty flag is an error, never a config
fallback. A confirmed block still outranks a skip.

**`apriori doctor` stops calling that project healthy.** D5 reported `n/a` when no test
command was configured, and `n/a` is not a finding — so doctor printed `DOCTOR: HEALTHY` about
a project whose gate was dead. It is now a finding naming the consequence, with the
`process-config.md` fix. An explicit `--no-run` is still `n/a`: a deliberate skip is not a
defect, and that branch now sorts ahead of the missing-command one.

**Internals.** `lib/spec-runner.js` exports the change-projection builder plus a call-time
resolver and two test-only seams, so gate's skipped-C1 path provably shares verify's one
projection implementation rather than growing a second — a divergence there would have
silently un-blocked C7.

392 tests.

---

### the SR-64 byte-golden guard becomes platform-correct

The `--specs` byte goldens were captured on POSIX and compared byte-for-byte on every
platform, but spec file paths in the JSON come from a filesystem walk and are therefore
platform-native — as they were in state A too, which is what the guard compares against. On
Windows the run emitted `apriori\\specs\\m\\spec.md` against a golden holding
`apriori/specs/m/spec.md`, so SR-64 failed there and only there. The replay now folds the path
separator — and only the separator: a separator appears in the JSON text as two backslashes
while an escape like `\n` carries one, so folding pairs leaves escapes untouched, and the fold
itself is asserted in the test. No product behavior changes; the published 4.1.0 tarball ships
`bin/`, `lib/`, `templates/` and the two docs, so it is unaffected.

Found by CI the first time these commits reached `main` — the branch had never been through
the Windows matrix.

375 tests.

## 4.1.0 — 2026-08-14 · the brownfield P0 answers land: the change verdict judges the change, MODIFIED fidelity is mechanical, id-pattern is project config, and small records finally have a lane

Four changes, each run through the full loop with adversarial heterogeneous review, all
tracing to one brownfield deployment's feedback. Three of them harden what the tool already
claimed to do; the fourth adds the first new command since 4.0 — a lane for the records that
were too small to survive the formal process, with a verification floor built in so the light
path is not a hole.

**Upgrading from 4.0.x:** `npm i -g apriori-cli@latest`, then `apriori update` (refreshes
`apriori/runbook.md` to `runbook-version: 4.1`, which gains §2b the hotfix lane and §2c
verification scaling), then `apriori doctor`. Nothing else changes for existing projects — no
flag, no `--json` shape, and no gate check behaves differently. `apriori/process-config.md` is
user-owned and is never touched, so the new `verification-profile` row does **not** appear
automatically; an absent row means nothing escalates, which is the safe default. Add it by hand
to opt in:

    | verification-profile | ui | ui / backend / fullstack / docs / none | absent or `none` = nothing escalates |

375 tests.

### the hotfix lane, and verification strength that scales mechanically (change hotfix-lane)

Brownfield feedback P0-4 plus the verification-scaling half of the same problem: a conclusion too small for a change bundle went unwritten (a typo fix, a config correction, a two-hour "nothing is broken" investigation), and a "light path" without a declared verification floor would just have been a hole in the process. The two ship together on purpose — the lane defines the light path, the scaling rule defines the floor on it.

- **`apriori hotfix new|archive`** — the minimal write-back unit: `hotfix-state.md` (a fixed header block, `## Conclusion`, `## Bindings`), an optional spec delta, a direct archive. `hotfix archive` runs a **zero-write preflight** (field contract, grading, carrier exclusivity, CAS stamp, screenshot evidence, clean tree, review projection, scoped verdict) and prints grade, scope, digest, write set and a signoff token; `--approve <token>` writes in **three stages — stores → truth → bundle move**, each through a temp file and one atomic rename, and every failure names what committed and what did not.
- **Admission is graded mechanically by blast radius**, ordered-first: `(R3, n/a)` for REMOVED/RENAMED · a two-module union · a decision supersession or more than three decisions per module · a dual-end touch · any MODIFIED/ADDED block without a scenario; then a non-zero delta is `R3` **by default**, demoted to `(R2, whitelist)` only when every touched store block carries a human-granted `blast: low` marker; then `(R2, behavior)`, `(R1, n/a)`, `(R0, n/a)`. Fail-up is the rule — the defect account's GROUP BY and "latest"-criteria rewrites never reach the lane by construction. A delta may neither self-grant nor revoke the marker.
- **`| verification-profile | ui / backend / fullstack / docs / none |`** — a human-owned project declaration (same ownership semantics as `test-cmd`; absent, empty and `none` all mean nothing escalates). What is mandatory is the EXISTENCE of evidence; what scales with the tier is its COVERAGE: the screenshot observation record is required at the full tier and **advisory in the lane** (it prints a reminder and never blocks), while a record that IS present is validated identically at both tiers — full field set, repo-relative path under `apriori/tmp/`, ISO-UTC-seconds time, one `run` per bundle, `baseline` equal to repo HEAD, no marker impersonation, and `hash=` refused outright.
- **`verify` gains a scoped verdict** (`scope`): a named scenario set is judged and nothing else — out-of-scope orphans do not dirty it, an empty scope is clean by construction, and a scope member the store does not carry is a caller error rather than a silently satisfied one. The whole-store verdict is untouched.
- **The review surface is a grammar, not a convention**: one `=== VERDICT ===` zone per raw transcript, `VERDICT: <phrase> role=<inspection|p8> digest=<64 lowercase hex> [boundary=within|exceeds]`, role×phrase pairing closed, rounds named `round-<n>.md` + `round-<n>-raw.txt` with the highest `n` consumed and every pair complete. The projection is fixed by grade (R1 none · R0 only with decisions · R2 code one inspection · R2×docs inspection then p8), and the `boundary=` trailer is required exactly where the whitelist point-check stands in for a human signoff.
- **Two digest domains over one record encoding** (`<tag length>\n<tag>\n<bytes length>\n<bytes>`, both parts length-prefixed, UTF-8 byte ordering throughout): the review digest covers business entities only — `## Gates`, `approval.md` and `review/` are the exclusion domain and cannot move it — and the d1 signoff token binds that digest to the store and truth baselines in the fixed domain order `core → store → truth`.
- **Mapping m1 at the gate**: a hotfix bundle is refused with a pointer at `apriori hotfix archive`, and the seven checks are neither run nor reinterpreted — their logic is untouched. `status` lists and labels the lane; `--change` on a bundle reports it instead of erroring about the absent flow-state; `--json` carries `hotfix`. A directory holding both state files is an identity error at every consumption point.
- New truth docs: `truth/hotfix.md`, plus the previously missing `truth/new.md`, `truth/resolve.md` and `truth/config.md`. RUNBOOK §2b/§2c (bilingual), `runbook-version` 4.0 → 4.1.

375 tests (318 + 57: CF-13..17, HF-01..42, SR-69..72, GT-28/29, ST-10/11, CL-18, CK-17).

### MODIFIED replacement fidelity becomes a mechanical report (change modified-block-integrity)

Brownfield feedback P0-3: "MODIFIED replaces the whole block" fidelity was guarded only by LLM reviewer attention (a real deployment confirmed 11/13 preserved lines by manual subsequence comparison — the one ⚠ row in its defense table, "build it into the CLI").

- **A pure integrity engine** (`compareModifiedBlock`) compares every MODIFIED block against its store baseline at the projection's own snapshot (`buildProjection` returns `modifiedBlocks`; rename-then-modify baselines the complete pre-rename block; repaired reruns included): occurrence-level cardinality classification (retained / titleChanged / dropped / added / ambiguous), order-preserving greedy-subsequence line comparison (requirement prose and fenced content included), trim-equal fast path.
- **`verify --change` carries the report** — JSON `modifiedIntegrity` always present on GREEN/GAPS (absent on ERROR and on `--specs`, byte-golden proven); the human `— MODIFIED INTEGRITY —` section prints when a risk class is non-empty (`!`-prefixed, control chars sanitized, 120-unit field truncation). Old-block titles ride the existing single matcher batch; the verdict and exit codes never change — the report is informative by contract (a machine cannot tell an intended deletion from a slipped one; it puts the difference on the table for humans and the P8 review).
- **`archive --change` prints the same section** (high-level form; dry-run and pre-write) after every preflight guard; the id matcher is injected at the bin seam (archive-merge still never requires spec-runner); a broken id-pattern channel degrades to one bounded `warning: modified-integrity …` line and changes nothing else.
- The frozen live-specimen regression: the previous change's real nine-scenario MODIFIED rewrite reports exactly retained 9 / two lost THEN lines — hand-derived before implementation (the derivation itself corrected the spec author's wrong assumption, which is the point).

318 tests (306 + 12: AM-43..47, SR-65..68).

### the change verdict separates from store health (change verify-change-scope)

Brownfield feedback P0-2: with 8 parallel unarchived changes, `verify --change` drowned in historical UNBOUND (real replay: 107 scenarios, 61 unbound) while `--specs <delta>` false-orphaned every other change's tests (46) — "is THIS change done" took two commands plus a hand-written disclaimer per change.

- **`verify --change` is now change-scoped** — the verdict (exit 0/1) judges only this change's requirement blocks (provenance: the projection blocks its ADDED/MODIFIED/RENAMED produce; occurrence-level; rename-then-modify carries `operations: ["RENAMED","MODIFIED"]`; final-deprecated blocks excluded). Cross-boundary duplicate IDs and scoped unidentified scenarios still block.
- **Failure signals stay fail-closed** — only provably attributable failures are non-blocking: a red bound to an out-of-scope projection scenario, or a failing ID declared inside a sibling active change's CLEANLY-PARSED delta (strict parse; only ADDED/MODIFIED block bodies grant the exemption — malformed/REMOVED/symlinked sibling material grants nothing; the sibling scan joins the same single matcher batch). ID-less failures and unattributable failing orphans block, exactly as before.
- **The store report** — the same run prints a complete informative evaluation of the whole projection (bound-green count, bound-red, unbound, orphan, unidentified, unattributed, duplicates): historical gaps stay visible, they just stop drowning the verdict. `--change --json` adds `storeReport` + `changeScope` on GREEN/GAPS (absent on every ERROR class).
- **Explained non-zero exits can be GREEN (`--change` only)** — a test-process exit explained by parsed failures with a clean change verdict no longer forces a non-zero verify exit (a scoped amendment to the non-zero rule; unexplained non-zero stays ERROR 2). Zero-scope changes (removal-only and friends) are vacuous-GREEN with an explicit note; an all-empty projection stays ERROR.
- **gate C1 (in-flight) goes change-scoped** — detail `verify GREEN (in-flight, change-scoped)` with a six-count store summary suffix; parallel changes' gates go green independently. The archived stage still verifies the whole store.
- `--specs` runs are byte-identical to before (proven by golden captures); `am.buildProjection` additionally returns `deltaOps` (the per-suffix operation buckets from its own parse — single-snapshot provenance).

296 tests (284 + 12: SR-56..64, GT-26..27, plus byte-golden replay).

### id-pattern becomes project configuration (change gate-id-pattern)

Brownfield feedback P0-1: on a real store with letter-suffixed (`AC-08a`) and multi-segment (`AC-BIS-01`) IDs, `gate` C1 was permanently BLOCKED (no id-pattern channel) and `check` CK-04 false-failed — a forever-red gate carries no signal.

- **New process-config key `id-pattern`** (bare JS regex source) — one declaration, four consumers. Resolution: `--id-pattern` flag (verify + **gate, new flag**; judged by presence — an empty flag errors, never falls back) > config row > built-in `[A-Z]+-\d+`. `check` CK-04 and `doctor` D6 consume the row (no new flags); D6 names its pattern source (`config`/`default`).
- **One recognition contract** — `check` drops its private `^(…)\b` anchoring and recognizes through the same `leadId` semantics as verify/gate/doctor; the four consumers can no longer disagree on the same title.
- **Markdown cell escaping, all keys** — `parseConfig` cells now honor `\|` by backslash parity (odd escapes the pipe into the value, even separates); a regex matching a literal pipe is written `[\|]` in the cell (parses to `[|]`). Behavior change is additive: configs without backslash-pipe sequences parse identically. The template documents both layers.
- **Fail-closed errors naming their origin** — invalid patterns error at consumption before any spec read or test spawn: verify/gate exit 2 through their existing text/JSON shapes (`--change --json` keeps its `projection` field), check `RESULT: ERROR` exit 2, doctor D6 finding + skipped D5 probe (FINDINGS, exit 1). Messages are sanitized whole (control chars stripped, ≤200 chars; the engine message never re-leaks the source).
- **Config-origin matching is terminable** — a config row is repository input CI consumes automatically, so its actual matching runs in a SIGKILL-able child (`lib/id-match-child.js`, stdin data channel, 2s budget); every child failure class fails closed. A catastrophic-backtracking row cannot hang CI. The flag stays in-process (operator-trusted, documented).
- An unreadable `process-config.md` (e.g. a directory) is now a consumption-time problem for every key, never a thrown exception.

276 tests (254 + 22: CF-08..12, SR-50..55, GT-22..25, CK-13..16, DR-16..18).

## 4.0.7 — 2026-07-18 · drop the broken npm badge

Docs only — no CLI, flag, or behavior change; the published files are byte-identical to 4.0.6 apart from `README.md`.

- **The shields.io npm version badge is removed from both READMEs** — it rendered as a broken image on the npm package page; both READMEs now open directly on the language switcher.

254 tests.

## 4.0.6 — 2026-07-18 · the READMEs show the demos

Docs only — no CLI, flag, or behavior change; `bin/`, `lib/`, `templates/`, and the runbook files are byte-identical to 4.0.5.

- **Both READMEs now embed the demo GIFs** — the hero shows the CLI loop (`verify` GAPS → a scenario-bound test → GREEN → gate → archive), and Route A shows the full Claude Code onboarding (`npm i` → `apriori init` picks Claude Code → `/apriori` a tiny change → `/goal` drives spec → review → implement → verify → gate → archive, stopping only at the one human gate). The GIFs live in `docs/` and stay out of the npm tarball (the `files` allowlist covers `bin/`/`lib/`/`templates/`/runbooks only); npm resolves the relative image paths against the repository, so the package page renders them from `main`. `README_cn.md` embeds the Chinese-language run of the same flow.

254 tests.

## 4.0.5 — 2026-07-17 · v4 becomes the trunk

Repository/release plumbing only — no CLI, flag, or behavior change; the published files are byte-identical to 4.0.4.

- **The v4 line is promoted to `main`** — `main` now carries the product (the old V1 `main` is preserved on the `v1` branch). CI triggers moved from `[v4]` to `[main]`, and `package.json`'s `homepage` now points at the repository root (`#readme`, following the default branch) instead of `tree/v4`. Development continues on `main`; the `v4` branch is retired.

254 tests.

## 4.0.4 — 2026-07-16 · the Quickstart leads with the agent

Docs only — no CLI, flag, or behavior change.

- **README Quickstart restructured into two routes** — Route A is how you'll actually use it: drive an agent in Claude Code (`apriori init`'s interactive tool picker, then `/apriori` with no argument to brainstorm, or `/apriori <change>` to run the loop to the next human gate), never hand-writing a spec or state file. Route B keeps the deterministic run-it-by-hand walk (install → red → green → gate → archive) — the same 4-block sequence the golden-path check executes against this file, now labeled as the non-interactive / CI form of Route A's menu. Applied to both `README.md` and `README_cn.md`; the golden-path extractor scopes to Route B's runnable blocks, so the executable-Quickstart guarantee is unchanged.

254 tests.

## 4.0.3 — 2026-07-12 · the gate's KB check stops lying, the runbook version stops drifting

Both fixes trace to the 4.0.2 dogfooding experiments — two independent sub-agents (Opus, Sonnet) each ran a full change on a real project (quick-poll, mini-kv) — and echo GPT-5.6's earlier P2 note. Each change went through the full loop with adversarial codex review.

- **C6 binds through a truth index, not a filename guess** — gate's KB-freshness check was silently skipping whole classes of real project three ways: the truth doc's filename differed from the store basename (`poll.md` vs `quick-poll`), the `source-commit` sat in a non-bare form, or the code lived outside `lib/`. Now a truth doc may declare `store-module:` and `source-files:` in its header region (defaulting to the basename and `lib/<module>.js`); a covered module with a valid stamp is ALWAYS mechanically checked, never a silent skip; two docs claiming one module conflict-block; a non-canonical `source-commit` yields a format-pointing note instead of a vague "no source-commit"; and an explicit `source-files` is a complete promise — any missing, malformed, symlinked, escaping, or non-file token blocks (a declared directory is valid). Field-less truth docs — this repo's own — keep the byte-identical pre-change verdict, verified by the repo's own gate checking the `gate` module through the new index.
- **CK-11 keeps the runbook version aligned with the CLI major** — the runbook header declared `runbook-version: 3.0` while shipping with the 4.x CLI and being refreshed by `update`. `apriori check --self` now asserts RUNBOOK.md (canonical, required) and RUNBOOK_cn.md (optional) each carry exactly one header-region `runbook-version` blockquote entry whose major equals `package.json`'s — failing on missing, duplicate, malformed, or mismatch, never matching body-text or fenced occurrences — and both headers are corrected to `4.0`.

254 tests.

## 4.0.2 — 2026-07-12 · the judge's input boundaries harden

Every item answers the GPT-5.6 fourth review (each defect reproduced first; three changes through the full loop with adversarial codex reviews). The theme: the three places a verdict-maker touched raw input — TAP, markdown config, the filesystem — now treat it as protocol, structure, and trust chain.

- **TAP is a version-aware protocol** — a line lexer replaces the regex pile: closed version matrix (12/13/14/absent accepted; anything else, `banana` included, is an infra ERROR), `\#` escapes never open a directive (the reviewer's TAP-14 false-green dies), `bail out!` matches any casing at any indent, lone-CR streams cannot hide failures, mid-stream plans and out-of-plan numbers are untrustworthy, unterminated top-level YAML fails closed, `pragma` lines are the only ignored construct, dashless descriptions bind and `# SKIPPED:` skips. **stdout/stderr split (behavior change)**: TAP parses from stdout only; stderr becomes a reported diagnostics channel (report group + constant `--json` `stderr` field); TAP misrouted to stderr — bail-outs included — gets a `2>&1` remedy. Doctor's D5 probe speaks the same lexer.
- **process-config parses as structure** — the fenced-example waiver bypass dies: fenced/commented rows grant nothing (inline comments are spans), conflicting or illegal values fail closed at consumption (archive denies, gate C7 blocks, verify/doctor refuse a conflicted `test-cmd`), same-value duplicates stay benign, `--no-cas` stays supreme and is now discoverable (usage texts + a template `cas` row).
- **Resolution validates its trust chain** — the four gate-PASS bypasses die: symlinked/non-directory `changes/` or `archive/` roots are structural errors, a broken active entry never falls back to the archive, the reserved name `archive` and date-prefixed names are rejected on every by-name surface (one `validateChangeName`, kind-classified), pseudo-stamps like `9999-99-99T9999` and `2026-02-31` neither sort nor resolve (Gregorian round-trip), `status` checks flow-state identity, and file reads speak structured defect kinds (a dangling `review/` ancestor is a defect, not an empty ledger).
- `MIGRATING.md` now ships in the npm package and the D8/update pointers carry a stable URL; stale spec/doc sentences (AM-25, the gate waiver line, doctor's check list, MIGRATING's old CAS table) say what the code does. 247 tests.

## 4.0.1 — 2026-07-12 · the false-green dies and CAS keeps its word

Both fixes trace to the GPT-5.6 external review of 4.0.0 (each reproduced before work started; two changes through the full loop with adversarial codex reviews).

- **Unattributed test failures block GREEN** — any top-level non-SKIP/TODO `not ok`, whatever its shape (numbered-without-ID, bare, number-only, dash-less), is an *unattributed failure*: verdict GAPS (exit 1) even when the test command exits 0, a new report group (first 20 lines, 120-char cap) and `--json` `unattributedFailures {count, lines}` in every outcome class. Infra ERRORs keep precedence; `exec.status !== 0` never exits 0; nested-subtest indentation, directives, and `not ok:`-style prefixes stay exempt; gate C1 names the class. This kills the reviewer-reproduced teardown false-green.
- **`archive` denies unstamped mutation deltas by default** — the promise "mandatory in 4.0" is now code on both archive forms: preflight error naming the file and the cure, nothing written or moved; the two visible waivers are `--no-cas` and a `| cas | optional |` config row (the flag wins, the output names the source). `verify --change` stays warn-only; ADDED-only deltas stay exempt.
- **`status` sees archived changes** — the shared resolver (new `lib/resolve.js`) plus file-level containment guards: `stage`/`path` in output and JSON, bad names / missing changes / escaping paths exit 2.
- **`doctor` D8 + `update` warnings** name the five legacy 3.x roots with a pointer at MIGRATING.md's new 4.0 section (manual mapping table; a full migrate command stays out until external users need it).
- `package.json` homepage now points at the v4 tree. 218 tests.

## 4.0.0 — 2026-07-12 · the change bundle

Everything a change produces lives in ONE directory: `apriori/changes/<name>/` — `flow-state.md`, the `requirement/` history (plain names: `req-v{N}.md`, `req-final.md`, `intent-card.md`), `gap-report.md`, `proposal.md`, `design.md`, `tasks.md`, the `specs/` deltas, the `review/` evidence (ledger `issues.md`, review docs, raws), and `spike/` on the explore track. The five scattered per-change roots (`requirement/`, `spike/`, `apriori/review/`, `apriori/design/`, `apriori/explore/`) cease to exist.

- **The archive move carries the whole bundle** — `apriori archive` moves the change dir in one atomic rename with everything already inside; the 3.4.x staging phase is deleted. Explore-track `spike/` is deleted or quarantined by the executor *before* the archive action (the command never touches it).
- **Gates read the bundle** — C4's ledger lives at `<dir>/review/issues.md`, C5 scans `<dir>/review/*.md` with the same stem→`<stem>-raw.*` evidence rule; both work identically in-flight and archived because the evidence travels with the dir. The `review/` entry itself is containment-checked (symlink/non-dir/escape blocks with a named defect).
- **`check` CK-10 re-rooted** — the secret tripwire sweeps every bundle's `review/` under `apriori/changes/` and `apriori/changes/archive/`, containment-guarded, symlinked entries warn-skipped by name.
- **Review-doc names drop their prefixes** — P5 evaluations are `spec-review-v{N}.md`, STEP5 consistency reviews are `step5-review-v{N}.md`, requirement reviews stay `req-review-v{N}.md`, all inside the bundle's `review/`.
- **`new` scaffolds the bundle skeleton** (`specs/`, `requirement/`, `review/`); `init` no longer creates a shared `apriori/review/`.
- **Node floor: ≥ 22** — `engines`, doctor's D1 check, and CI (22/24) move together.
- Both runbook editions and the concepts handbook are rewritten to bundle paths throughout; a corpus-level strip-scan test (PR-21) keeps the legacy roots from creeping back.

## 3.4.1 — 2026-07-12 · requirement paths carry their change

- **`requirement/<change>-req-v{N}.md` / `<change>-req-final.md` / `<change>-intent-card.md`** — requirement-stage paths gain the change prefix in both runbook editions, the concepts handbook, and `apriori new`'s scaffolded next-action, closing the global-path collision where parallel (or successive) changes overwrote each other's requirement history (dogfooded twice; ported from V1.4's stopgap). The root relocation (Change Bundle) remains scheduled for 4.0.
- **STEP6 preservation clause** — after the archive move and before the closeout commit, the change's requirement docs (all versions, plus the intent card if any) are copied into `apriori/changes/archive/<stamp>-<change>/requirement/`; the requirement history travels with its change.
- Already-archived changes keep their old file names (nothing parses requirement filenames). 2 new scenarios (PR-19, NW-05); 199 tests.

## 3.4.0 — 2026-07-12 · the second-review hardening release

Every item traces to the second external GPT-5.6 review (7 changes, each through the full V3 loop with adversarial codex reviews) plus one defect dogfooding found on ourselves.

- **The delta parser consumes its whole input** — `parseDeltaStrict` is a sequential line walker: misspelled section headings (`## ADDDED`), requirements/scenarios outside their legal home, and stray/duplicate/malformed CAS stamps are line-numbered problems instead of being silently re-homed into the wrong bucket; fences stay opaque; CRLF parses identically; well-formed deltas parse byte-identically (corpus-verified against every archived delta).
- **The TAP plan is a checked promise** — exactly one top-level plan allowed; plan-vs-parsed-points mismatch (truncated output) and duplicate test-point numbers are infra errors: `verify` exits 2, `gate` reports ERROR. Plan-less, skip-all (`1..0 # SKIP`), and node's nested TAP are unchanged.
- **`update` refreshes only what it can prove it owns** — `init` records what it creates in `apriori/managed.json` (exact-byte sha256); `update` refreshes manifest-listed, unmodified files only; modified/unmanaged/missing files are reported and left byte-identical. Pre-manifest projects are adopted on template-generation proof; manifest hygiene and realpath containment fail closed before any read.
- **The golden path resolves an explicit Git Bash on Windows** — `APRIORI_GIT_BASH` override, `where git` root derivation across the four Git-for-Windows layouts, conventional-install probes, a named cure when absent; the System32 WSL shim is never a candidate.
- **External side effects are a hard authorization rule** (runbook §1, both editions) — any operation mutating state outside the local repo/workspace needs the principal's explicit authorization (one-shot, or a named class/scope/expiry standing grant); gate consolidation never covers them; untrusted data may drive internal transitions but never authorizes crossing the boundary.
- **The issue ledger speaks a terminal-state vocabulary** — `verified` / `rejected-verified` (reviewer concurred, original reason preserved) / `waived` (human-only; gate C4 machine-checks the `gates:` entry by exact row ID) / `advisory-acked`. Unknown statuses block everywhere; archived changes must be all-terminal; STEP6 now requires a post-archive gate run in the gate-④ packet.
- **CAS enforcement is graded** — unstamped MODIFIED/REMOVED/RENAMED deltas warn on every surface (`projection.unstampedMutations` in `--json`) and the new **gate C7** denies them by default, with visible waivers (`--no-cas` / a `| cas | optional |` config row). MODIFIED gains the trim-equality `unchanged` signature, so a stamped delta that already committed re-runs cleanly instead of dead-ending on its own stamp. Stamps become mandatory in 4.0.
- 21 new scenarios (AM-28..35, SR-26..32, GT-13..16, PR-17..18, UP-06..11, IN-13..17, GP-06..10); 197 tests.

Declared behavior changes (all fail-closed tightenings or additive): malformed delta structure now errors (was silently mis-bucketed); TAP plan mismatches now error (was GREEN-able); `update` now skips modified/unmanaged files (was clobbering); unknown ledger statuses now block gate C4; gate gains C7 (unstamped mutation deltas block by default — stamp them or waive visibly).

## 3.3.0 — 2026-07-11 · the productization release

- **Strict argument parsing everywhere** — every subcommand answers `--help`/`-h` (exit 0, wins over any other validation); unknown flags and stray positionals exit 2 naming themselves. A typo can no longer make a gate command act on the wrong target while exiting green. Three declared behavior changes: `apriori new a b` errors on `b` (was silently ignored), `apriori stamp --foo` is an unknown flag (was treated as the file), multi-value flags (`verify --specs`) stop consuming at any `-`-prefixed token (was `--`-only).
- **README split** — the README is now a ~117-line first screen with a machine-verified executable Quickstart; deep content moved to `docs/{concepts,legacy,ci,cli,troubleshooting}` (EN/CN pairs). `check --self` guards the new pairs (a one-sided pair fails) and resolves links per-file with cross-file fragment validation.
- **Golden path in CI** — the CI job packs the tarball (`npm pack`) and `scripts/golden-path.mjs` installs it into an isolated prefix and walks the README Quickstart verbatim on ubuntu and windows, asserting the documented exit sequence and final state. The published package is now proven as installed, not just as checked out.
- CHANGELOG.md, MIGRATING.md, SECURITY.md — the security fact-check drove a real hardening (doctor per-file flow-state containment).
- `examples/python-pytest/` — the any-language TAP pattern, verified in CI (ubuntu+windows, py3.12).
- CK-10 review-evidence secret tripwire (three airtight literal patterns) + provenance header convention + retention clause.
- `validation/` — the four labs' primary materials with an honest evidence-grade README (single-operator, no external replication yet).

## 3.2.0 — 2026-07-11 · the gate & doctor release

- **`apriori gate --change <name>`** — six mechanical checks, one exit code (0 PASS / 1 BLOCKED / 2 untrustworthy): stage-aware binding verify (projected in-flight, plain archived), tasks all checked, flow-state legality, ledger (open rows and reasonless rejections block), the verdict-evidence backstop (every VERDICT-bearing review doc needs its `S-raw.*` archive — the anti-simulated-review rule, now mechanical), git-based KB freshness that degrades to n/a rather than fabricating blocks. PASS covers the mechanical face only — human gates remain human, and the output says so.
- **`apriori doctor`** — seven onboarding checks with fix hints: Node floor, init scaffold (type-honest: files impersonating dirs are findings, never crashes), runbook freshness, tool pointers, a TAP plumbing probe with a complete failure taxonomy (test failures are explicitly NOT findings), store health, and a changes overview that surfaces pending gate-④ archived changes as information.
- 26 new scenarios (GT-01..12, DR-01..12, CL-09..10); 142 tests.

## 3.1.0 — 2026-07-10 · the projection release

- **`apriori verify --change <name>`** — verify against the in-memory projected (post-merge) store; the mid-change STEP5 gate. Fixes the verification-target misalignment: store-only scans miss new scenarios, dual-dir scans miscount MODIFIED/REMOVED/RENAMED.
- **`apriori archive --change <name>`** — whole-change discovery, per-module dry-run by default, four-phase failure-atomic `--write` (preflight/stage/commit/move).
- **CAS base stamps + `apriori stamp <store-file>`** — opt-in divergence detection; a diverged store refuses to project or merge (the §4.11 serialize rule, mechanical).
- **Deprecated blocks excluded from ALL verify forms** — post-REMOVED stores no longer demand tests for removed behavior forever; lingering tests turn ORPHAN. (See MIGRATING.md.)
- Realpath containment on every participating path (incl. symlinked specs/, subdirs, the archive destination); strict delta hygiene (duplicate requirement names, malformed stamps, zero-op files — all fail closed).
- 26 new scenarios (SR-16..25, AM-13..27, CL-08); 116 tests.

## 3.0.1 — 2026-07-10 · fail-closed

- `verify` never GREEN on broken/vacuous runs: exit taxonomy 0/1/2; missing targets, zero scenarios, spawn/signal/bailout, zero-TAP output, and non-zero exits unexplained by TAP all refuse to pass. SKIP/TODO count as nothing; duplicate scenario IDs force GAPS; fenced scenarios are documentation; `XX-01b` never binds to `XX-01`.
- `check` split into consumer mode (default) vs `--self` (the apriori repo's own handbook checks) — consumers are never failed by our self-checks.
- `archive`: change-name validation + path-containment guard; transactional temp→move→rename commit; content-bearing zero-op deltas error instead of silently merging nothing.
- Cross-platform test fixtures (`node -e`, no printf/echo). Credit: external review by GPT-5.6.

## 3.0.0 — 2026-07-10 · first stable release

- Seven commands: `init` (6-tool scaffolding) / `new` / `status` / `verify` / `archive` / `check` / `update`, with `--json` and `--version`.
- Executable specs: scenario IDs bind to TAP test runs; `apriori verify` GREEN is a deterministic STEP5 gate.
- Native delta-spec archive merge (ADDED/MODIFIED/REMOVED/RENAMED, idempotent reruns, conflict stop).
- The full protocol: Brainstorm stance (two entry doors) → STEP0–6 state machine → heterogeneous adversarial review (issue ledger, verdict discipline) → living spec store + knowledge base with source-commit stamps; guarantee-claim discipline.
- Validation: three brainstorm-phase comparisons and three full builds vs OpenSpec & Superpowers, one legacy-project run; 15 alpha iterations. Single-operator validation — see the tag message for honest limits.
