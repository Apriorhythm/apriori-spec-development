<p align="center">
  Languages:
  <a href="./README.md">English</a> ·
  <a href="./README_cn.md">中文</a>
</p>

# A Practical Handbook for Spec-Driven Development

## What is this & how to use it

**apriori** is a spec-driven workflow for AI coding, plus a zero-dependency CLI (`apriori-cli`) that makes your specs **executable**: a scenario with no bound test is reported, and `verify` refuses to go green until tests actually ran and nothing attributable fails — so a scenario with no test behind it is surfaced by a command rather than left to eyeballing a diff. What a green does and does not mean is set out [below](#what-it-checks-what-it-asks-for-and-what-is-not-shown). You drive an AI agent through a state machine — refine the spec, adversarial review by a *different* model, implement, archive — stopping at the human gates that matter.

Humans start with the Quickstart below; AI agents read the self-contained [RUNBOOK.md](./RUNBOOK.md) instead and never need this handbook. apriori answers in **whatever language you write in** (pin it with `apriori init --language 中文` if you prefer).

<p align="center">
  <img src="docs/demo.gif" alt="apriori CLI loop: verify reports GAPS in red, a test bound to the scenario turns it GREEN, gate PASS, archive merged" width="820">
  <br><sub><b>spec → red → green → gate → archive.</b> Here <code>verify</code> stays red until the test really runs and passes — a &ldquo;done&rdquo; with no test run behind it is caught by a command, not by eyeballing a diff. <i>(Recorded on the 4.x CLI: the gate rows differ in 6.0.0, the loop does not.)</i></sub>
</p>

## What it checks, what it asks for, and what is not shown

Three strengths of claim — read a green `verify`, a passed review and an archived change with them in mind.

- **Checked by the tool.** Mechanical checks, each made by its own command. `verify` requires real evidence that tests ran and that nothing attributable fails (the one exception: a change with no scenario in its scope, such as a pure removal, can be green with nothing executed), and reports scenarios with no bound test — a binding gap is a diagnostic and does not by itself block green. `gate` aggregates the mechanical checks for one change into one exit code; PASS is not a human decision. `archive` refuses a change that fails its preflight and, with `--write`, merges the change's delta into the spec store. `apriori note` stamps a process record with the CLI's clock. A command succeeding means its own checks passed — not that the scenarios say the right thing, that every scenario is implemented, or that the tests prove them.
- **Required by the workflow.** Rules the runbook asks the agent to follow, which no command can confirm were followed well: a runtime behavior no test executes is run once and what was observed is recorded; where no source authorizes losing it, the part of a stored structure the change does not edit keeps its content and meaning, or the edit is refused or made read-only explicitly; a review suggestion that would change a result the source states goes back to the source, and a conflict is left to the owner; one independent review happens before delivery. A rule being required is not a result being guaranteed. **An archived change that passed review can still contain defects** — in the maintainers' own use, reviews, walkthroughs and QA run after archive have found some.
- **Not shown.** There is no evidence so far that apriori gives higher overall correctness, that the same model is more correct or cheaper with it than without it, or that the independent review reliably finds every kind of implementation error. The few head-to-head comparisons run so far are small and showed no stable difference in delivered correctness. The evidence note under 6.1.0 in [CHANGELOG.md](./CHANGELOG.md) states what has been observed.

## Quickstart

apriori is built to be **driven by an AI agent** — you talk, it runs the loop, you approve at the gates. **Route A** is how you'll actually use it; **Route B** runs the same loop by hand once, so you can see (and trust) every command the agent issues. Requires Node ≥ 22 and a POSIX shell.

### Route A — the way you'll actually use it (Claude Code)

<p align="center">
  <img src="docs/onboard-goal-demo.gif" alt="Full Claude Code flow: install apriori, apriori init picks Claude Code, /apriori builds a CLI adder, /goal drives the whole apriori pipeline to archived, then the generated tool runs" width="880">
  <br><sub>Real, unedited run (waits cut; recorded on the 4.x CLI — the flow is unchanged in 6.0.0): <code>npm i</code> → <code>apriori init</code> → <code>/apriori</code> a tiny change → <code>/goal</code> drives spec → review → implement → verify → gate → archive on its own, stops at the one human gate for your OK, then you run the tool it built. You say what you want and nod once.</sub>
</p>

Install once (`npm i -g apriori-cli`), then in your project name the AI tools to wire up:

```text
apriori init --tools claude
```

(The known tools are `claude, codex, cursor, copilot, opencode, windsurf` — run `apriori init` bare and the message lists them, plus any it detects in your project.)

It previews what it'll write, asks `Proceed? (Y/n)`, then scaffolds `apriori/` and gives Claude Code its pointers: a `CLAUDE.md` rule and the `/apriori` and `/apriori-discuss` slash commands. Now launch Claude Code (`claude`) and drive it in plain language:

`/apriori` routes by intent:

- **Discuss first** → call it with no arguments, or say `/apriori discuss foo without starting development`. Free text that does not identify a change to work on also enters discussion. Mentioning an existing change while discussing it **does not authorize development**, and nothing durable is written during discussion without approval to save or develop.
- **Start the work** → work starts or resumes only when you identify a change to work on and have not limited the request to discussion — `/apriori implement add-reopen`. The agent reads the runbook, runs `apriori new` / `verify` / `gate` / `archive` in the background, pulls a *different* model for the adversarial review, and **stops at each human gate** to report and wait for your nod.

Two surfaces, one protocol — the CLI runs the checks, the chat entry delegates to the agent:

| In the terminal | In the AI chat box |
|---|---|
| `apriori status --change foo` | `/apriori-discuss foo` — discuss first, nothing durable without approval |
| `apriori gate --change foo` | `/apriori implement foo` — work the change |
| the CLI runs a specific check or state operation | the entry delegates to the agent, which works to the protocol |

You do two things: **say what you want, and approve at the gates** — you never hand-write a spec or a state file.

**Client support.** `init --tools <tool>` writes each tool its own pointer, but **a file in a directory is not support** — an entry counts as supported only where discovery, invocation and argument passing were actually exercised:

| Client | Entry paths | Status |
|---|---|---|
| Claude Code | `.claude/commands/apriori.md`, `apriori-discuss.md` | verified on the 6 line (Claude Code 2.1.278, claude-opus-5) |
| Codex CLI | `.codex/prompts/apriori.md`, `apriori-discuss.md` | **not yet supported** — the entry is installed but has not been exercised from the Codex CLI |
| OpenCode | `.opencode/command/…` | **not yet supported** — the singular `command/` path is unverified |
| Windsurf | `.windsurf/workflows/…` | **not yet supported** — unverified |
| Cursor · GitHub Copilot | rule-level only, no command entry | **not yet supported** — cannot be driven from here |

Until each of those paths is exercised, the entry is not claimed for that client.

### Route B — see the engine (run the loop by hand once)

Route A's agent runs exactly the commands below. Doing them yourself once — ten minutes, empty directory to a spec-bound green — is the fastest way to trust what the agent does, and it's the deterministic path, so every output is checkable.

```shell
npm i -g apriori-cli
mkdir hello-apriori && cd hello-apriori
apriori init --tools claude --test-cmd "node --test --test-reporter=tap" --yes
apriori doctor --no-run
```

`init` here adds `--yes` to skip the confirmation prompt (handy for scripts and CI); `doctor` confirms the seam is healthy (expect `DOCTOR: HEALTHY`; exit 0).

```shell
apriori new hello
cat > apriori/changes/hello/flow-state.md <<'EOF'
change: hello
phase: review

## Open

gates:
  - 2026-01-01T00:00 note: quickstart demo
EOF
mkdir -p apriori/changes/hello/specs/hello
cat > apriori/changes/hello/specs/hello/spec.md <<'EOF'
## ADDED Requirements

### Requirement: greeting
The module SHALL greet by name.

#### Scenario: HL-01 greets by name
- WHEN greet('World') is called
- THEN it returns 'Hello, World'
EOF
apriori verify --change hello
```

Every change carries a tiny state file (`flow-state.md` — its `phase:` line is the change's identity; an agent normally maintains it for you) and its delta specs. `verify --change` binds scenarios against the **projected** store (the store as it will look after this change merges). One scenario, no test run → `RESULT: GAPS`, exit 1. Fail-closed is the point. Now make it green:

```shell
mkdir -p test
cat > hello.js <<'EOF'
module.exports = { greet: (name) => `Hello, ${name}` };
EOF
cat > test/hello.test.js <<'EOF'
const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('../hello');
test('HL-01 greets by name', () => assert.strictEqual(greet('World'), 'Hello, World'));
EOF
apriori verify --change hello
```

The test name carries the scenario ID, so `verify` can bind it — naming it this way is a convenience, never a requirement. Expect `RESULT: GREEN — spec is the test suite`, exit 0.

```shell
mkdir -p apriori/changes/hello/review
cat > apriori/changes/hello/review/step5-review-v1.md <<'EOF'
# step5 review, round 1

VERDICT: no major issues
EOF
cat > apriori/changes/hello/review/step5-review-v1-raw.txt <<'EOF'
<!-- provenance: provider=example model=example session=example date=2026-01-01 -->
the reviewer's own output, landed verbatim
EOF
apriori gate --change hello --json
apriori archive --change hello --write
apriori verify --specs apriori/specs
apriori check
```

The two review files are the one thing no change may drop: **the single independent review** — `gate` and `archive` refuse a change that has none (the owner's `archive --unreviewed` closeout is the one exit, and it declares the review absent). Here they are hand-written because this is a demo; in a real change the `.md` carries the reviewer's verdict and the `-raw.*` file its output verbatim, from a *different* model (runbook R2). Note what is NOT in this bundle: no requirement doc, no proposal, no design doc, no gap report, no task list — 6.0 asks for none of them. `gate` aggregates the mechanical checks into one exit code (its PASS never replaces a human decision). `archive --change` merges the delta into the living store `apriori/specs/` and files the change away — it **refuses a change that is not finished**, which is why the flow-state above already says `phase: review` (the delivering phase); then it declares three states and freezes the bundle. Plain `verify` now proves the merged store, and `check` is your CI guard. That's the loop Route A automates for you: **ground → spec → red → green → review → gate → archive**.

## Where everything else lives

| doc | what's in it |
|---|---|
| [docs/concepts.md](./docs/concepts.md) | why it works this way: core concepts, the AI toolbox, the four-phase workflow, the mini-kv worked example, the prompt library |
| [docs/legacy.md](./docs/legacy.md) | existing codebases: the knowledge-base loop, doctor-first onboarding |
| [docs/ci.md](./docs/ci.md) | ready-to-paste CI snippets for `check` / `verify` / `gate`, exit-code table |
| [docs/cli.md](./docs/cli.md) | all ten subcommands: exact synopses, flags, exit codes, configuration reference |
| [docs/troubleshooting.md](./docs/troubleshooting.md) | every doctor finding and the classic traps, each with its fix |
| [RUNBOOK.md](./RUNBOOK.md) | the agent-facing executable protocol (canonical where they disagree) |

### Command Cheat Sheet

| `apriori` command | When | Purpose |
|---|---|---|
| `apriori init` | once per project | scaffold `apriori/` + per-tool pointers |
| `apriori doctor` | onboarding / anytime | diagnose the project↔apriori seam; findings name their fixer |
| `apriori new <name>` | change kickoff | scaffold `apriori/changes/<name>/` + a flow-state skeleton |
| `apriori status` | anytime | where each change is: phase, reality check, evidence, next actions (`--json`; `--escalation` exits 3) |
| `apriori verify` | Build & Test exit gate | confirms tests actually ran and nothing attributable is failing; scenario-ID binding gaps are reported as diagnostics, not gates; `--change <name>` = the projected, mid-change form |
| `apriori stamp <store-file>` | delta authoring | print the CAS base-stamp line — verify/archive refuse if the store diverged since |
| `apriori gate --change <name>` | Build & Test / Review, CI | one exit code over the mechanical checks (PASS ≠ a human decision); `--review-ready` is the transient admission view |
| `apriori archive` | Review & Deliver | merge delta specs into the living store; `--change <name>` = whole-change, failure-atomic (up to the commit point); `--unreviewed` = the owner's closeout of a delivered change with no converged review, declared as such |
| `apriori check` | CI / pre-commit | structural consistency (scenario IDs bindable) |
| `apriori update` | after a CLI upgrade | refresh the runbook copy + command pointers (never your files — one exception, stated: a pre-manifest `apriori/runbook.md`, written by a CLI older than `managed.json`, is adopted and overwritten once, then protected like any managed file; an old tool-written pointer paragraph in a rules file is upgraded in place, the rest of the file untouched) |

## Acknowledgments

The artifact interface this workflow is built on — delta specs (`ADDED` / `MODIFIED` / `REMOVED`), Requirement/Scenario blocks with stable IDs, the archive-merge semantics, and the multi-tool `init` scaffolding pattern — is directly inspired by **[OpenSpec](https://github.com/Fission-AI/OpenSpec/)**, which earlier lines of this project used directly; since 3.x the CLI reimplements that interface natively as the zero-dependency `apriori` CLI rather than depending on it — but the shape of the interface is OpenSpec's, and the debt is gladly acknowledged.
