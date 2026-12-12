# Requirement playbook — running a whole requirement end to end on a local stack, with evidence for every step

> **Audience: AI agents.** The runbook sends you here (§4 Review & Deliver) only when the owner asks for a playbook; read this file in full before you write or run one. It is optional, owner-authorized work — never a default step, and no gate reads it.
> Source: generalized from the playbooks an owner wrote and ran on requirements that have since gone to test and to production (2026-11 to 2026-12) — the local-stack playbooks, their hand-walked twins, the editions run on a copy of the development database and on the development environment itself — and from what those requirements showed afterwards: which defects the playbooks caught, and one that a playbook step had walked straight past.

## 0. Entry — fill these in, then follow §1–§9

| Parameter | What to put | Default |
|---|---|---|
| `REQUIREMENT` | the requirement and its sources (PRD, design, change notices, the owner's recorded decisions), each with its version | — (required) |
| `SCOPE` | the changes this playbook covers and, for each repository, the commit it runs against | every change of the requirement, at the working tree's current commits |
| `STACK` | where it runs (§3): an isolated local stack — the services, the stand-ins for every external system, the names that keep it apart; or a local copy of a shared environment; or, for the owner's edition, the shared environment itself | — (required; if none exists, say so and stop at §2.6) |
| `OUT` | where the kept artifacts go — `playbook.md`, `evidence/<run>/<step>/`, and `kit/` (the scripts, the seed data, the cleanup) | a `playbook/` directory beside the requirement's sources; a path the owner names |
| `SCRATCH` | raw service logs, build output, browser traces no step cites — large and re-creatable, not committed | `apriori/tmp/playbook/<requirement>/` |
| `BOUNDS` | the time one full run may take, and how many full runs this delegation covers — set **before** running | 30 min a run · 3 runs |

A human can start one with a single sentence: *"Write and run a playbook for `<REQUIREMENT>` per `apriori/guides/playbook.md`, on `<STACK>`, covering `<SCOPE>`."*

## 1. What a playbook is, and what it is not

- It **is** one ordered run of the whole requirement through its real entry points — the interfaces the pages call, then the pages themselves — on an isolated local stack, where every step records four things: what was done, what the sources say should happen, what happened, and where the evidence is.
- It is written for **the owner and the tester**: they can read it without the code, rerun it with one command, and open the evidence of any step.
- It is organized around **the requirement**, not around one change: its chains cross the changes, in the order real data moves.
- It does **not** replace the scenario tests that `apriori verify` binds, and it does **not** replace the independent review: a green playbook says the steps it ran behaved as the sources say, on that stack, with those stand-ins — nothing about what it did not run.
- It is **not a gate**: `verify`, `gate` and `archive` do not read it, and a change is not held back for want of one.

Why it exists: each change's tests and review are organized around that change. On real requirements, the first full run across the changes surfaced defects every change had already passed its own review with — a migration script that stopped on a database shaped like the real one, a list column that came out wrong once data produced by several changes met in one page. And where a playbook missed, it missed for reasons this guide now writes down as rules: a step reopened a saved object on the very screen that was wrong, but its expected column listed only the part of the page the step was about (§4.2); a seeded world held only the tidy cases, while the test environment's own data had orders in a state the feature mishandled (§3).

## 2. Before you start

1. **Record the inputs.** The requirement's sources and versions, the scope with each repository's commit, the stack, the bounds. They open `playbook.md` (§8) and the registration line (§9).
2. **Read the sources first, then the contracts** (the spec store with the requirement's deltas), then the code only to find the entry points. What a step expects comes from a source line, a contract scenario or a recorded owner decision — never from what the code happens to do.
3. **List the bases in the order they win.** The owner's recorded decisions and the product's written answers first, then the requirement documents, then the contracts, then interface notes; `playbook.md` opens with that list, and where two disagree the step follows the higher one and says so.
4. **Write it for the whole requirement, once its changes exist.** A playbook written when only the first change was built covers that change: when the later ones land it is replaced, not patched — the superseded edition is moved aside with one line saying what replaced it and why. When the owner changes the requirement mid-way, the status line says what changed and which steps were rewritten.
5. **Draw the data line** (§4.1) before writing any step: without it the playbook becomes a list of interface calls.
6. **Check what you can actually run**: the stack up and isolated (§3), a stand-in for every external system the requirement touches, database access to the stack's own schema, a browser-automation tool (Playwright or an equivalent) for the page steps. Whatever is missing, say so now — the playbook then covers what is possible and lists the rest under "not covered" (§4.4); it never pretends a page step ran because the interface behind it did.

## 3. The stack — isolated, stated, and cleanable

Three stacks, in the order a requirement meets them; say which one an edition is for:
- **the local stack** — everything on the machine, every external system a stand-in; the agent runs all of it. This is the default and the rest of this section describes it.
- **a local copy of a shared environment** — that environment's database copied into local containers (only with the owner's authorization for that copy, scrubbed), its configuration taken as the blueprint, the code as it will be once merged there. It exists to rehearse what the local stack cannot: the release steps on a database shaped like the real one, and the data that is really there. The agent runs it.
- **the shared environment itself** (development, test) — the owner's edition (§3.1).

- **Nothing leaves the machine.** No development, test or production system is called, written to or read from; every external system (payment, messaging, object storage, a third-party platform, another team's service) is a local stand-in. A stand-in receives the real request at the real entry point and answers through the real return path — a payment callback is signed the way the real one is and posted to the same endpoint the real one hits.
- **Say what each stand-in fakes.** Whatever a stand-in does that the real system does not (a marker in the request that decides success or failure, a fixed reply) is written in `playbook.md`'s environment section, so nobody reads it as real behavior.
- **Keep the stack apart by name**: its own configuration namespace, database or schema prefix, cache index, message group and port range. Record them once; another session's stack on the same machine must not see this one's data.
- **Mark every run.** Each run creates its data under one run marker (a prefix or a tag carried by every row and file it creates); cleanup removes exactly what carries the marker, and a failed run can be told apart from the next.
- **Two kinds of data.** Business data that exists before the requirement starts (orders, users, products — what other systems would already have produced) may be written straight into the stack's database by the kit. **Everything the requirement itself delivers goes in through its real entry point** — the same interface the page calls — and is then opened in the page and checked.
- **Made-up data only**: no real customer, no real personal data, no real secret. A copy of a real database (to exercise migration scripts and real data shapes) is used only when the owner authorizes that copy, and it is scrubbed first.
- **Seed the shapes the real data has, not only the tidy ones.** Before writing the seed, learn what the target environment actually holds for the tables the requirement reads — the states (unpaid, cancelled, refunded, half-migrated), the legacy rows, the values outside the happy range — **without calling that environment**: from an authorized, scrubbed local copy of it, from the data-shape facts already recorded in the changes' Ground, or from a description the owner supplies. Every shape the feature's own selection can meet is seeded and gets a step. Where none of those sources exists, the seed holds what the sources describe and "not covered" says the real data's shapes were not examined.
- **Isolation and cleanup are observed, then reported as observed.** A run samples the stack's outgoing connections and reports what the sample covered (which processes, how long) and what it saw — a connection that left the machine fails the run; after cleanup it counts what still carries the run marker and reports that number, whatever it is. A run asked to keep its data reports "kept, not cleaned" instead of a count; a sample or a count that could not be taken is reported as not verified, never as clean.
- **Real side effects stay under the runbook's hard rule** (§1 External side effects): the playbook itself never needs one; a step that would cause one is not run and is listed under "not covered".

### 3.1 The owner's edition, for a shared environment
On a shared environment the playbook is a script the owner walks, and the agent prepares it: run it first on the local copy and keep that run's record beside it. The edition adds what the others do not need — a table of **who does what** (every write to the shared database, every deployment, every scheduler or configuration change names the person with the right to do it; the agent does none of them without that one-shot authorization); the data under one prefix with a cleanup script that removes exactly that prefix and nothing else; a rollback section; an external system with no test environment configured with an address that cannot deliver, and never its real one; and its own "cannot be verified here" list (what only the test environment's data, or production, can show).

## 4. Writing the playbook → `playbook.md`

### 4.1 The data line
**The first chain is the release itself**: the steps a deployment will take, in the order it will take them — configuration, the scripts that run before the new code, the code, the scripts that run after it (menus, permissions), the scheduled jobs, the migration of what the old version left behind — each one executed on the stack and checked. Then one picture or indented list of the chains through the requirement: what is configured, what a user then does, what results, what follows (refund, after-sale, export, report), with every branch the sources name (success, partial success, failure, cancel, retry, timeout, permission denied). Each branch end is a step or a "not covered" row. Where a number must reconcile across steps (a balance, a quota, a count), write the expected value after each step on the line itself.

### 4.2 The steps
One row per step:

| Field | Meaning |
|---|---|
| `step` | a stable id, grouped by chain (`C1`, `T3`, `U-07`); never reused for something else in a later edition |
| `do` | the action, at the level a tester could repeat by hand: which page or interface, which input |
| `expected` | what the sources say happens — the observable result, the stored state, the amounts — with the source line, scenario id or decision it comes from |
| `actual` | what the run observed; `as expected`, or the difference, verbatim |
| `result` | `passed` · `failed` · `observed only` (no independent expectation yet — see the first rule below) · `not run` |
| `evidence` | the path under `OUT/evidence/<run>/<step>/` |

Rules for the steps:
- **No independent expectation, no pass.** A step whose `expected` could only be read off the code is `observed only`: it is counted apart from passed and failed, it covers no requirement point in §4.3, and it stays so until a source line, a contract scenario or a recorded owner decision supplies the expectation — ask the owner where nothing does.
- A step asserts what the requirement is about, completely: the status **and** the amount **and** the stored row, not only that the call returned success.
- **A page step is a page step.** A list column, a label, an option, an export file is checked in the browser, with a screenshot kept; an interface call does not stand in for it. Where a prototype walk left a checklist, a page step cites the checklist ids it exercises.
- **A page step expects the whole page, not only its subject.** Whoever walks a step checks what `expected` lists and nothing else. So a step that opens a page lists the frame too — the header, the step bar or tabs and which one is active, the status badges, the buttons shown and hidden — beside the part the step is about.
- **Saved, left, reopened.** Every object the requirement lets a user save gets a step that leaves it and opens it again — from the list, in each state it can be saved in — and expects the reopened page as a whole. State that is correct in the page that just saved it and wrong when read back from storage is exactly what per-change tests miss.
- **Cross-change joins are the point.** Prefer steps where data produced by one change is consumed by another (configuration → use → settlement → record → export).
- **Existing behavior the requirement touches gets its own steps**: the old path still works, the old data still reads.
- **Scripts the delivery ships are run here**: every migration or data script of the requirement is executed on the stack in the order the release would run it, and a step checks its result.
- Negative steps state the refusal expected (the code, the message, that nothing was written).

### 4.3 Coverage map
A table from the requirement to the steps: every requirement point in the sources, every scope line of the covered changes, every recorded owner decision → the step ids that exercise it, or `not covered — <reason>`. A requirement point with no step and no reason is a gap in the playbook, not in the product — close it or list it.

### 4.4 Not covered
Its own section, never left empty by omission: what the stack cannot show (gateway authorization, a real third party's behavior, a client that is another team's), what was out of the agreed scope, what a bound cut off. For each: why, and where it can be verified instead.

## 5. The kit → `OUT/kit/`

- **One command runs everything in order** and can be rerun: stack check → back to the pre-release baseline → the release chain → build and migration check → seed → the interface steps → the page steps → cleanup (or keep) → the run record with its conclusion; an option keeps the data instead of cleaning, so the owner can browse the result.
- **The run starts from the state before the release.** The pre-release baseline is the stack as the old version left it: the old schema, the data the old version produced, the new code not yet deployed. The kit can put the stack back there — that is what makes the release chain (§4.1) rerunnable and what lets a migration script fail the way it would on its first real run; a stack that cannot be put back says so, and the release chain is then reported as run once, on such-and-such a date, not on every run.
- **Every step writes its own evidence** to `OUT/evidence/<run>/<step>/` (one folder per run, so a rerun never overwrites the evidence an earlier edition cites): one machine-readable record of each check the step made (expected, actual, pass or fail), plus the request and response, the stored rows read back, the screenshot, the exported file — whatever the step's `expected` names.
- **Every run writes its own record**, finished only after cleanup so that it states what was observed: one conclusion line (chains passed, checks failed, the outgoing-connection sample and its result, rows left after cleanup or "kept", time taken), the commit of each repository under test and that the running build is not older than it, the services and stand-ins with their addresses. `playbook.md` describes the playbook; the record says what one run of it found.
- **It has a hand-walkable twin where the owner or a tester will walk it**: the same steps under the same ids, written for a person at a browser; the automated run is the evidence that the twin can be walked. What the automated run checked only through an interface is marked in the twin as "look at this by eye".
- **The run's console output is one line per step and a final summary** (steps passed, failed and observed only, the run marker, the time taken). Details go to the evidence files and to `SCRATCH`. Read a step's evidence only when it failed or its result is in question — a run that prints every response into the conversation is paid for again on every later turn.
- **A precondition step comes before the functional steps** — after the release chain, which is what deploys the build and applies the scripts: the services answering, the running build newer than the sources it was built from, the migration scripts applied, no data left from an earlier run under the same marker. A playbook that ran against a stale build proves nothing.
- The kit states what it needs (interpreter, browser automation, database client) and never installs it silently; apriori-cli neither ships nor requires those tools.

## 6. Problems found — recorded first, classified after

Every mismatch is written down when it is seen — step, expected, actual, evidence — **before** deciding whose it is. Then each is classified: the script, the seed data, a stand-in, the configuration, the code, or the sources themselves (they disagree, or do not say).

- **Which side is right is judged by the contract, a recorded owner decision or the source — never by what the code does.** An expectation is not edited to match the code unless one of those three says the expectation was wrong, and the change to the step says which.
- **The playbook does not fix the product.** A code defect is disposed like a review finding (RUNBOOK §4 Review & Deliver): into the in-flight change it belongs to, or a new change once that one is archived, passing its own review; then the playbook is rerun.
- A question the sources do not settle goes to the owner as an `## Open` item of the change in flight, or is listed in `playbook.md` when no change is.
- `playbook.md` keeps a section "problems found while writing and running", each with its classification, its disposition and the run that confirmed it — including the ones that turned out to be the script's own (an expected value computed wrong, the wrong element read, a stale date baseline): a corrected assertion is listed with what it was and why it changed, never silently edited.
- Something a walk notices that no source settles — it looks wrong, nothing says it is — is recorded with its step, a screenshot and a judgment, and left for the owner; it is neither fixed nor dropped.

## 7. Hard constraints

1. **Expectations come from the sources.** Every `expected` names its source line, scenario id or decision. A step without one is `observed only` — never counted as passed, never as covering a requirement point (§4.2): what the code does is not evidence that it is right.
2. **Nothing is claimed that did not run.** A step skipped, blocked, or cut by a bound is reported as that; a page step replaced by an interface call is reported as not run. The summary never says "all passed" over a run that did not reach its last step.
3. **Isolation and scrubbing.** No call leaves the stack; no real personal data; evidence is scrubbed of keys, tokens, signatures' secrets, phone numbers and addresses before it is written — the response dumps and the screenshots both.
4. **Bounds are set before running and never become a claim.** Reaching the time bound or the run count ends the work with what was and was not covered; another round needs the owner's word.
5. **Tools are optional prerequisites, not new dependencies** (§5): without browser automation the page steps are listed as not run; without a stack there is no playbook to run, and the report says so.

## 8. The document and the final message

`playbook.md`, in this order: status line (date, the run it reports, steps passed, failed and observed only, the run marker, and what changed since the last edition); who it is for and how to read a step; scope and inputs (§0) with the bases in the order they win (§2.3); environment — the stack, each stand-in and what it fakes, the two kinds of data; the data line; the steps, by chain, the release chain first; summary table; the coverage map (§4.3); problems found (§6); not covered (§4.4); **how this stack differs from production** (what was shortened, simulated or run by hand: timeouts, schedules, a single instance, messages produced by a sender instead of the real pipeline); how to rerun (the command, what must be up, how to keep the data).
It is written in the language the owner works in, for someone who has not read the code: full names, no change-internal ids without a gloss.
The final message to the human is short: the requirement and scope, steps passed, failed and observed only, the problems found and where each went, what was not covered, where `playbook.md`, the evidence and the kit are.

## 9. Registering the result

When a change of the requirement is in flight, one line in its `## Reality Check`: `observed: <OUT>/playbook.md — requirement <name>, run <date> on <stack>; scope <changes and commits>; steps <n> (passed <a> / failed <b> / observed only <o>); not covered <k>; problems <p> (code <c>, of which fixed <f>)`. When none is in flight, the playbook stands in the requirement's document directory on its own; the next change of the requirement registers it in Ground like any other source material.
A later edition (after a fix, a scope change, a new requirement version) keeps the step ids, says which edition it continues, and reports the steps whose expectation changed and why. An archived change's registration line is never rewritten.
The playbook is evidence and operating material. It authorizes nothing — not a release, not a real side effect, not skipping the independent review — and a requirement-level independent check (the operator guide) may take it as one of its inputs without being replaced by it.
