'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('node:child_process');
const doctor = require('../lib/doctor');

const BIN = path.join(__dirname, '..', 'bin', 'apriori.js');
const PKG_RUNBOOK = fs.readFileSync(path.join(__dirname, '..', 'RUNBOOK.md'), 'utf8');
const PKG_GUIDE = fs.readFileSync(path.join(__dirname, '..', 'guides', 'prototype-walk.md'), 'utf8');
const PKG_PLAYBOOK = fs.readFileSync(path.join(__dirname, '..', 'guides', 'playbook.md'), 'utf8');
function run(args, cwd) { return spawnSync('node', [BIN, ...args], { encoding: 'utf8', cwd }); }
function tapCmd(...lines) {
  return `node -e "${lines.map((l) => `console.log('${l}')`).join(';')}"`;
}

function mkProject(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'apriori-dr-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    if (content === null) fs.mkdirSync(p, { recursive: true });
    else fs.writeFileSync(p, content);
  }
  return root;
}

// a fully healthy consumer project
function healthy() {
  return mkProject({
    'apriori/runbook.md': PKG_RUNBOOK,
    'apriori/guides/prototype-walk.md': PKG_GUIDE,   // prototype-walk-guide: the guide the runbook names
    'apriori/guides/playbook.md': PKG_PLAYBOOK,      // playbook-guide: the second guide the runbook names
    'apriori/.gitignore': 'tmp/\n',
    'apriori/tmp': null,
    'apriori/specs': null,
    'apriori/changes': null,
    'apriori/process-config.md': '| language | auto |\n',
    'CLAUDE.md': 'Development follows `apriori/runbook.md`.\n',
    '.claude/commands/apriori.md': 'cmd\n',
    // S2 P3 (卡 P3 ④): shipped config is K=2 — a healthy project carries both entries
    '.claude/commands/apriori-discuss.md': 'discuss cmd\n',
  });
}
const TAP_OK = tapCmd('TAP version 13', '1..1', 'ok 1 - fine');

function byId(res, id) { return res.checks.filter((c) => c.id === id); }

test('DR-01 a healthy initialized project reports HEALTHY (exit 0)', () => {
  const r = doctor.runDoctor({ cwd: healthy(), testCmd: TAP_OK });
  assert.strictEqual(r.code, 0, JSON.stringify(r.checks));
  assert.strictEqual(r.result, 'HEALTHY');
  assert.strictEqual(r.findings, 0);
  assert.ok(r.checks.every((c) => c.status !== 'finding'));
});

test('DR-02 an uninitialized project is unusable, with guidance', () => {
  const root = mkProject({ 'readme.txt': 'x' });
  const r = run(['doctor', '--json'], root);
  assert.strictEqual(r.status, 2);
  const j = JSON.parse(r.stdout);
  assert.strictEqual(j.result, 'UNUSABLE');
  assert.ok(JSON.stringify(j).includes('apriori init'));
  assert.ok(j.checks.some((c) => c.id === 'D1'));   // already-run checks listed
});

test('DR-03 init-scaffold gaps are findings with their fixer (one entry per gap)', () => {
  const root = healthy();
  fs.rmSync(path.join(root, 'apriori/runbook.md'));
  fs.rmSync(path.join(root, 'apriori/.gitignore'));
  fs.rmdirSync(path.join(root, 'apriori/tmp'));
  fs.rmdirSync(path.join(root, 'apriori/specs'));
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d2 = byId(r, 'D2').filter((c) => c.status === 'finding');
  assert.strictEqual(d2.length, 4, JSON.stringify(d2));          // one per gap
  assert.strictEqual(r.findings, r.checks.filter((c) => c.status === 'finding').length);
  assert.ok(d2.every((c) => /init|update/.test(c.fix || '')));
  // file-vs-dir swaps are findings too, never false passes or crashes (DIMPL-1)
  const swapped = healthy();
  fs.rmdirSync(path.join(swapped, 'apriori/specs'));
  fs.writeFileSync(path.join(swapped, 'apriori/specs'), 'a file impersonating the store dir');
  fs.rmdirSync(path.join(swapped, 'apriori/tmp'));
  fs.writeFileSync(path.join(swapped, 'apriori/tmp'), 'file');
  fs.rmSync(path.join(swapped, 'apriori/.gitignore'));
  fs.mkdirSync(path.join(swapped, 'apriori/.gitignore'));
  const rs = doctor.runDoctor({ cwd: swapped, testCmd: TAP_OK });
  assert.ok(byId(rs, 'D2').filter((c) => c.status === 'finding').length >= 3, JSON.stringify(byId(rs, 'D2')));
  // missing process-config is NOT a finding
  const root2 = healthy();
  fs.rmSync(path.join(root2, 'apriori/process-config.md'));
  const r2 = doctor.runDoctor({ cwd: root2, testCmd: TAP_OK });
  assert.ok(byId(r2, 'D2').every((c) => c.status !== 'finding'));
});

test('DR-04 runbook freshness points at update, and never contradicts D2', () => {
  const stale = healthy();
  fs.appendFileSync(path.join(stale, 'apriori/runbook.md'), 'local edit\n');
  const r = doctor.runDoctor({ cwd: stale, testCmd: TAP_OK });
  const d3 = byId(r, 'D3')[0];
  assert.strictEqual(d3.status, 'finding');
  assert.match(d3.fix || d3.detail, /apriori update/);
  const absent = healthy();
  fs.rmSync(path.join(absent, 'apriori/runbook.md'));
  const r2 = doctor.runDoctor({ cwd: absent, testCmd: TAP_OK });
  assert.strictEqual(byId(r2, 'D3')[0].status, 'n/a');           // D2 owns the absence
  // runbook.md as a DIRECTORY: D2 finding + D3 n/a — never a crash (DIMPL-1 r2)
  const dirRb = healthy();
  fs.rmSync(path.join(dirRb, 'apriori/runbook.md'));
  fs.mkdirSync(path.join(dirRb, 'apriori/runbook.md'));
  const r3 = doctor.runDoctor({ cwd: dirRb, testCmd: TAP_OK });
  assert.ok(byId(r3, 'D2').some((c) => c.status === 'finding' && /runbook/.test(c.detail)));
  assert.strictEqual(byId(r3, 'D3')[0].status, 'n/a');
});

test('DR-05 detected tools must keep their pointers', () => {
  const root = healthy();
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), 'no pointer anymore\n');   // pointer lost
  fs.rmSync(path.join(root, '.claude/commands/apriori.md'));                 // command file gone
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d4 = byId(r, 'D4').filter((c) => c.status === 'finding');
  assert.ok(d4.length >= 1);
  assert.ok(d4.some((c) => /CLAUDE\.md|apriori\.md/.test(c.detail)));
  // a rules path that is a DIRECTORY is a finding, not a crash (DIMPL-1)
  const dirRules = healthy();
  fs.rmSync(path.join(dirRules, 'CLAUDE.md'));
  fs.mkdirSync(path.join(dirRules, 'CLAUDE.md'));
  const rd = doctor.runDoctor({ cwd: dirRules, testCmd: TAP_OK });
  assert.ok(byId(rd, 'D4').some((c) => c.status === 'finding' && /CLAUDE\.md/.test(c.detail)));
  // no tool markers at all → n/a
  const bare = mkProject({
    'apriori/runbook.md': PKG_RUNBOOK, 'apriori/.gitignore': 'tmp/\n',
    'apriori/tmp': null, 'apriori/specs': null, 'apriori/changes': null,
  });
  assert.strictEqual(byId(doctor.runDoctor({ cwd: bare, testCmd: TAP_OK }), 'D4')[0].status, 'n/a');
});

test('DR-05b the D4 fix string runs as printed and actually repairs the pointer', () => {
  const root = healthy();
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), 'no pointer anymore\n');
  const finding = byId(doctor.runDoctor({ cwd: root, testCmd: TAP_OK }), 'D4')
    .find((c) => c.status === 'finding');
  assert.ok(finding, 'a broken pointer must be a D4 finding');
  const argv = finding.fix.trim().split(/\s+/);
  assert.strictEqual(argv[0], 'apriori');
  const r = run(argv.slice(1), root);          // copy-paste the printed fix, verbatim
  assert.strictEqual(r.status, 0, `fix exited ${r.status}: ${r.stderr}`);
  assert.strictEqual(byId(doctor.runDoctor({ cwd: root, testCmd: TAP_OK }), 'D4')[0].status, 'ok');
});

test('DR-06 the TAP probe classifies every plumbing edge', () => {
  const root = healthy();
  const probe = (testCmd) => byId(doctor.runDoctor({ cwd: root, testCmd }), 'D5')[0];
  // spawn failure
  assert.strictEqual(probe('no-such-binary-zzz --x').status, 'finding');
  // signal kill — unit-level via the classifier (Windows-safe)
  const sig = doctor.classifyProbe({ out: '', status: null, signal: 'SIGKILL', error: null });
  assert.strictEqual(sig.status, 'finding');
  assert.match(sig.detail, /SIGKILL/);
  // bailout
  assert.strictEqual(probe(tapCmd('TAP version 13', 'Bail out! oom')).status, 'finding');
  // empty output
  assert.strictEqual(probe('node -e "0"').status, 'finding');
  // non-TAP output
  const nontap = probe('node -e "console.log(\'hello world\')"');
  assert.strictEqual(nontap.status, 'finding');
  assert.match(nontap.detail, /--test-reporter=tap/);
  // exit 7 with all-green TAP → unexplained
  const unexplained = probe(`node -e "console.log('ok 1 - a fine');process.exit(7)"`);
  assert.strictEqual(unexplained.status, 'finding');
  assert.match(unexplained.detail, /unexplained/);
  // failing TAP with matching non-zero exit → ok (failures are NOT findings)
  const failing = probe(`node -e "console.log('not ok 1 - b bad');process.exit(1)"`);
  assert.strictEqual(failing.status, 'ok', failing.detail);
  // 1..0 with exit 0 → ok; 1..0 with non-zero exit → finding (unexplained, classified first)
  assert.strictEqual(probe(tapCmd('TAP version 13', '1..0')).status, 'ok');
  assert.strictEqual(probe(`node -e "console.log('1..0');process.exit(3)"`).status, 'finding');
  // TAP version with zero result lines → truncated/malformed
  const trunc = probe(tapCmd('TAP version 13'));
  assert.strictEqual(trunc.status, 'finding');
  assert.match(trunc.detail, /truncated|malformed/);
  const planOnly = probe(tapCmd('1..3'));
  assert.strictEqual(planOnly.status, 'finding');
});

test('DR-07 an explicit skip is not-applicable', () => {
  const root = healthy();   // healthy() has no test-cmd row in its config
  const skipped = byId(doctor.runDoctor({ cwd: root, testCmd: TAP_OK, noRun: true }), 'D5')[0];
  assert.strictEqual(skipped.status, 'n/a');
  assert.match(skipped.detail, /skipped/);
  // the combination that used to be swallowed by the missing-command branch: NO command
  // configured anywhere AND an explicit --no-run. An explicit human skip is never a finding.
  const both = byId(doctor.runDoctor({ cwd: root, noRun: true }), 'D5')[0];
  assert.strictEqual(both.status, 'n/a', `--no-run outranks the missing command: ${both.detail}`);
  assert.match(both.detail, /--no-run/);
});

test('DR-07 a missing test command is a finding that names its consequence', () => {
  const root = healthy();
  const r = doctor.runDoctor({ cwd: root });
  const none = byId(r, 'D5')[0];
  assert.strictEqual(none.status, 'finding');
  assert.match(none.detail, /gate/i, 'the detail names the consequence');
  assert.match(none.detail, /C1|binding/i);
  assert.match(none.fix, /process-config\.md|test-cmd/);
  assert.strictEqual(r.result, 'FINDINGS');
  assert.strictEqual(r.code, 1, 'a dead gate is not a healthy seam');

  // a BROKEN config stays the pre-existing config finding, with a distinguishable detail
  const conflict = healthy();
  fs.writeFileSync(path.join(conflict, 'apriori/process-config.md'),
    '| Field | Value |\n|---|---|\n| test-cmd | a |\n| test-cmd | b |\n');
  const bad = byId(doctor.runDoctor({ cwd: conflict }), 'D5')[0];
  assert.strictEqual(bad.status, 'finding');
  assert.match(bad.detail, /config:/);
  assert.notStrictEqual(bad.detail, none.detail, 'broken and absent read differently');

  // an uncompilable id-pattern still outranks everything: the probe is n/a, not a finding
  const idbad = healthy();
  fs.writeFileSync(path.join(idbad, 'apriori/process-config.md'),
    '| Field | Value |\n|---|---|\n| id-pattern | [ |\n');
  const skipped = byId(doctor.runDoctor({ cwd: idbad }), 'D5')[0];
  assert.strictEqual(skipped.status, 'n/a');
  assert.match(skipped.detail, /id-pattern/);
});

test('DR-08 store health flags unbindable and ambiguous scenarios', () => {
  const root = healthy();
  fs.mkdirSync(path.join(root, 'apriori/specs/m'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/specs/m/spec.md'),
    '### Requirement: R\n\n#### Scenario: no id here\n- t\n\n#### Scenario: XD-01 a\n- t\n\n#### Scenario: XD-01 b\n- t\n');
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d6 = byId(r, 'D6').filter((c) => c.status === 'finding');
  assert.ok(d6.length >= 1);
  const all = d6.map((c) => c.detail).join(' ');
  assert.match(all, /no id here/);
  assert.match(all, /XD-01/);
  // empty store → n/a
  assert.strictEqual(byId(doctor.runDoctor({ cwd: healthy(), testCmd: TAP_OK }), 'D6')[0].status, 'n/a');
});

test('DR-09 changes overview validates flow-states and surfaces pending gates', () => {
  const root = healthy();
  fs.mkdirSync(path.join(root, 'apriori/changes/no-flow'), { recursive: true });                        // missing file
  fs.mkdirSync(path.join(root, 'apriori/changes/no-key'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/no-key/flow-state.md'), 'mode: standard\n');        // no change:
  fs.mkdirSync(path.join(root, 'apriori/changes/wrong'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/wrong/flow-state.md'), 'change: other\n');          // mismatch
  fs.mkdirSync(path.join(root, 'apriori/changes/good'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/good/flow-state.md'), 'change: good\nphase: build\n');
  // an archive frozen at `phase: review` is the normal state (silent); one archived BEFORE
  // review is surfaced as info (6.2 A-7, BD-10)
  fs.mkdirSync(path.join(root, 'apriori/changes/archive/2026-07-10T1100-frozen'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/archive/2026-07-10T1100-frozen/flow-state.md'), 'change: frozen\nphase: review\n');
  fs.mkdirSync(path.join(root, 'apriori/changes/archive/2026-07-10T1200-old'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/archive/2026-07-10T1200-old/flow-state.md'), 'change: old\nphase: build\n');
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const findings = byId(r, 'D7').filter((c) => c.status === 'finding');
  const details = findings.map((c) => c.detail).join(' ');
  assert.match(details, /no-flow/);
  assert.match(details, /no-key/);
  assert.match(details, /wrong/);
  assert.doesNotMatch(details, /\bgood\b/);
  const info = byId(r, 'D7').map((c) => c.detail).join(' ');
  assert.match(info, /old @ build — archived before review; frozen as is/);   // archived before review: info
  assert.doesNotMatch(info, /frozen @|closeout pending/);                    // frozen at review: silent
  // symlinked archived entry escaping archive/ is skipped, never read (where symlinks work)
  let canSymlink = true;
  const outside = path.join(root, 'elsewhere');
  fs.mkdirSync(outside, { recursive: true });
  fs.writeFileSync(path.join(outside, 'flow-state.md'), 'change: evil\nphase: ground\n');
  try { fs.symlinkSync(outside, path.join(root, 'apriori/changes/archive/2026-07-10T1300-evil')); }
  catch { canSymlink = false; }
  if (canSymlink) {
    const r2 = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
    const t = byId(r2, 'D7').map((c) => c.detail).join(' ');
    assert.doesNotMatch(t, /change: evil/);        // never read
    assert.match(t, /skipped|escape/);             // and the skip is surfaced as info
    // per-FILE containment: an active change whose flow-state.md symlinks outside is diagnosed, never read
    const secret = path.join(outside, 'secret-flow.md');
    fs.writeFileSync(secret, 'change: leak-me\nphase: ground\n');
    fs.mkdirSync(path.join(root, 'apriori/changes/linked'), { recursive: true });
    fs.symlinkSync(secret, path.join(root, 'apriori/changes/linked/flow-state.md'));
    const r3 = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
    const t3 = byId(r3, 'D7').map((c) => c.detail).join(' ');
    assert.doesNotMatch(t3, /leak-me/);
    assert.match(t3, /linked.*escape|escape.*linked/);
  }
});

test('DR-10 output is machine-consumable in every class', () => {
  const healthyRoot = healthy();
  for (const [args, cwd, code, result] of [
    [['doctor', '--test-cmd', TAP_OK, '--json'], healthyRoot, 0, 'HEALTHY'],
    [['doctor', '--json', '--no-run'], mkProject({ 'apriori/specs': null, 'apriori/changes': null }), 1, 'FINDINGS'],
    [['doctor', '--json'], mkProject({ 'x.txt': 'x' }), 2, 'UNUSABLE'],
    [['doctor', 'stray-arg', '--json'], healthyRoot, 2, 'UNUSABLE'],
  ]) {
    const r = run(args, cwd);
    assert.strictEqual(r.status, code, args.join(' ') + r.stdout + r.stderr);
    const j = JSON.parse(r.stdout);
    assert.strictEqual(j.result, result);
    assert.ok(Array.isArray(j.checks) && Array.isArray(j.errors) && typeof j.findings === 'number');
  }
});

test('DR-11 doctor is read-only and rejects stray arguments', () => {
  const root = healthy();
  const snap = () => {
    const out = [];
    (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { const st = fs.statSync(p); out.push(p + ':' + st.size + ':' + st.mtimeMs); } } })(root);
    return out.sort().join('\n');
  };
  const before = snap();
  doctor.runDoctor({ cwd: root, noRun: true });
  assert.strictEqual(snap(), before);
  const stray = run(['doctor', 'oops'], root);
  assert.strictEqual(stray.status, 2);
  assert.match(stray.stderr, /usage/i);
});

test('DR-12 the Node floor is enforced testably', () => {
  const root = healthy();
  const low = doctor.runDoctor({ cwd: root, testCmd: TAP_OK, nodeVersion: '20.11.0' });
  assert.strictEqual(low.code, 2);
  assert.strictEqual(low.result, 'UNUSABLE');
  assert.strictEqual(byId(low, 'D1')[0].status, 'finding');
  const ok = doctor.runDoctor({ cwd: root, testCmd: TAP_OK, nodeVersion: '22.0.0' });
  assert.strictEqual(byId(ok, 'D1')[0].status, 'ok');
});

test('DR-13 mixed 3.x layouts are named, clean ones pass', () => {
  const root = healthy();
  fs.mkdirSync(path.join(root, 'apriori', 'review'), { recursive: true });
  fs.mkdirSync(path.join(root, 'apriori', 'design'), { recursive: true });
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d8 = r.checks.filter((c) => c.id === 'D8');
  assert.strictEqual(d8.length, 1);
  assert.strictEqual(d8[0].status, 'finding');
  assert.match(d8[0].detail, /apriori[\/\\]review/);
  assert.match(d8[0].detail, /apriori[\/\\]design/);
  assert.doesNotMatch(d8[0].detail, /explore/);
  assert.match(d8[0].fix, /MIGRATING/i);
  // clean project: D8 ok
  const clean = healthy();
  const r2 = doctor.runDoctor({ cwd: clean, testCmd: TAP_OK });
  assert.strictEqual(r2.checks.find((c) => c.id === 'D8').status, 'ok');
});

test('DR-21 generic top-level dir names are NOT 3.x legacy (D8 false-positive guard)', () => {
  // A user's own `requirement/` or `spike/` — common names in any project — must not be
  // flagged as apriori 3.x leftovers. D8 only recognises apriori-owned 3.x paths.
  // Real-world report 2026-09-10: a trial workspace's own requirement/ (product notes)
  // was told to "migrate the artifacts into their change bundles".
  const root = healthy();
  fs.mkdirSync(path.join(root, 'requirement'), { recursive: true });
  fs.mkdirSync(path.join(root, 'spike'), { recursive: true });
  fs.writeFileSync(path.join(root, 'requirement', 'product-notes.md'), 'my own notes');
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d8 = r.checks.find((c) => c.id === 'D8');
  assert.strictEqual(d8.status, 'ok', 'user-owned requirement//spike/ must not trigger D8');
  assert.doesNotMatch(d8.detail, /requirement|spike/);
});

test('DR-14 the D5 matrix follows the lexer', () => {
  const failProbe = `node -e "console.log('not ok 1 - broken')"`;
  const r1 = doctor.runDoctor({ cwd: healthy(), testCmd: failProbe });
  const d5a = r1.checks.find((c) => c.id === 'D5');
  assert.strictEqual(d5a.status, 'ok', d5a.detail);
  assert.match(d5a.detail, /verify/i);
  const r2 = doctor.runDoctor({ cwd: healthy(), testCmd: `node -e "console.log('TAP version 99');console.log('ok 1 - x')"` });
  const d5b = r2.checks.find((c) => c.id === 'D5');
  assert.strictEqual(d5b.status, 'finding');
  assert.match(d5b.detail, /99/);
  const r3 = doctor.runDoctor({ cwd: healthy(), testCmd: `node -e "process.stderr.write('ok 1 - x\\n1..1\\n')"` });
  const d5c = r3.checks.find((c) => c.id === 'D5');
  assert.strictEqual(d5c.status, 'finding');
  assert.match((d5c.fix || '') + d5c.detail, /2>&1/);
  const r4 = doctor.runDoctor({ cwd: healthy(), testCmd: `node -e "console.log('TAP version 13');console.log('ok 1 - x');console.log('1..1')"` });
  assert.strictEqual(r4.checks.find((c) => c.id === 'D5').status, 'ok');
  // a stderr-only bail-out is misrouted TAP, not "no output" (TCIMPL-1)
  const r5 = doctor.classifyProbe({ out: '', stderr: 'bAiL OuT! env lost\n', status: 0, signal: null, error: null });
  assert.strictEqual(r5.status, 'finding');
  assert.match((r5.fix || '') + r5.detail, /2>&1/);
});

test('DR-15 doctor refuses to probe on conflicted config', () => {
  const root = healthy();
  fs.writeFileSync(path.join(root, 'apriori', 'process-config.md'), '| test-cmd | node -e "1" |\n| test-cmd | node -e "2" |\n');
  const r = doctor.runDoctor({ cwd: root });
  const d5 = r.checks.find((c) => c.id === 'D5');
  assert.strictEqual(d5.status, 'finding', d5.detail);
  assert.match(d5.detail, /conflict/i);
});

test('DR-16 a 5.x bundle that recorded its own closure is frozen precedent — a note, never a D7 finding; one still in flight keeps the finding', () => {
  const root = healthy();
  // closed in place via current-step (the archive-preflight shape)
  fs.mkdirSync(path.join(root, 'apriori/changes/frozen-step'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/frozen-step/flow-state.md'),
    'change: frozen-step\ntier: large\ntrack: harden\nround: 4\ncurrent-step: SUPERSEDED\nnext-action: kept in place as precedent material\n');
  // closed in place via next-action while current-step still says a step (the hotfix-channel shape)
  fs.mkdirSync(path.join(root, 'apriori/changes/frozen-next'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/frozen-next/flow-state.md'),
    'change: frozen-next\ntier: large\nround: 13\ncurrent-step: STEP1\nnext-action: **SUPERSEDED by another-change** — bundle kept as is\n');
  // a 5.x bundle nobody closed: still migration debt (MD-12 unchanged)
  fs.mkdirSync(path.join(root, 'apriori/changes/in-flight'), { recursive: true });
  fs.writeFileSync(path.join(root, 'apriori/changes/in-flight/flow-state.md'),
    'change: in-flight\ntier: medium\nround: 2\ncurrent-step: STEP3\nnext-action: continue STEP3\n');
  const r = doctor.runDoctor({ cwd: root, testCmd: TAP_OK });
  const d7 = byId(r, 'D7');
  const findings = d7.filter((c) => c.status === 'finding');
  const details = findings.map((c) => c.detail).join(' ');
  assert.doesNotMatch(details, /frozen-step|frozen-next/, `frozen 5.x bundles must not be findings: ${details}`);
  assert.match(details, /in-flight: 5\.x identity/, 'an in-flight 5.x bundle keeps the migration finding');
  const info = d7.filter((c) => c.status === 'ok').map((c) => c.detail).join(' ');
  assert.match(info, /frozen-step/, 'the frozen bundle is still reported, as history');
  assert.match(info, /frozen-next/);
  assert.match(info, /frozen precedent|not re-judged/i, 'and named for what it is');
});
