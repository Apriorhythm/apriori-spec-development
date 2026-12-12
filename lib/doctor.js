'use strict';
/*
 * apriori doctor — diagnose the project↔apriori seam. Seven checks, one exit code:
 * 0 = HEALTHY · 1 = FINDINGS · 2 = UNUSABLE (Node floor, uninitialized, usage error).
 * Doctor never repairs and never writes; its ONLY side effect is D5 running the
 * project's test command once (--no-run removes even that). Findings name their fixer.
 */
const fs = require('fs');
const path = require('path');
const { TOOLS, detectTools } = require('./init');
const { checkRunbookFreshness } = require('./check');
const { collectScenarios, parseTap, zeroTapParsed, runTestCommand, configTestCmd, looksLikeTap, makeIdMatcher, matcherFailureMsg } = require('./spec-runner');
const { resolveIdPattern, boundedSource } = require('./config');
const { activeChanges, parseFlowState } = require('./status');
const { containsFuturePath } = require('./archive-merge');
const { withStrict, recover } = require('./args');
const { legacyRoots } = require('./resolve');

const NODE_FLOOR = 22;

// A 5.x bundle can have recorded its own closure in 5.x vocabulary — `current-step:` at
// DONE / SUPERSEDED / ABANDONED, or a `next-action:` naming SUPERSEDED — and be kept in place
// as precedent material. Such a bundle is frozen history, the same reading an archived bundle's
// escalations get (`historical`): a frozen record is reported, never turned into a debt somebody
// is asked to pay, so its old identity keys are a D7 note, not a finding. A 5.x bundle whose
// state still says it is in flight keeps the migration finding (MD-12).
// -> a short disposition label, or null when the bundle is not closed
function legacyDisposition(flowText) {
  const scalars = require('./flow').structure(flowText).scalars;
  const val = (k) => { const occ = (scalars.get(k) || []).find((o) => o.value !== ''); return occ ? occ.value : ''; };
  const step = val('current-step');
  if (/^(DONE|SUPERSEDED|ABANDONED)\b/i.test(step)) return `closed at current-step: ${step.split(/\s/)[0]}`;
  if (/\bSUPERSEDED\b/i.test(val('next-action'))) return 'superseded per next-action';
  return null;
}

// type-honest probes: doctor's whole job is malformed scaffolds — a file impersonating a
// directory (or vice versa) must become a FINDING, never a false pass or a crash
function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }
function isFile(p) { try { return fs.statSync(p).isFile(); } catch { return false; } }
function readIfFile(p) { try { return fs.statSync(p).isFile() ? fs.readFileSync(p, 'utf8') : null; } catch { return null; } }

// D5 judges TAP PLUMBING, not scenario identity, so it keeps its OWN frozen ID shape rather than
// borrowing the project's vocabulary. Sharing the project constant made a widening of it able
// to reclassify a healthy stream: a tagged SKIP/TODO contributes nothing to the parsed count, so
// newly-recognised skips would turn `ok` into `truncated or malformed`. Deliberately not exported.
const D5_TAP_ID = '[A-Z]+-\\d+';

// D5's classifier over a runTestCommand result — exported for the Windows-safe signal test (DR-06)
function classifyProbe(run) {
  // run = runTestCommand's shape: { out, status, signal, error }
  const { out } = run;
  if (run.error) return { id: 'D5', status: 'finding', detail: `test command failed to spawn: ${run.error}`, fix: 'fix the test command' };
  if (run.signal) return { id: 'D5', status: 'finding', detail: `test command was killed by signal ${run.signal}`, fix: 'fix the test command' };
  const idRe = new RegExp(D5_TAP_ID);
  const { results, untagged, untaggedFails, unattributedFailures, bailout, tapProblems } = parseTap(out, idRe);
  if (bailout) return { id: 'D5', status: 'finding', detail: `test run aborted: ${bailout}`, fix: 'fix the test command' };
  // the lexer's protocol problems (unsupported version, YAML, plan placement) are seam findings (DR-14)
  if (tapProblems && tapProblems.length)
    return { id: 'D5', status: 'finding', detail: `TAP protocol: ${tapProblems[0]}`, fix: 'emit supported TAP (12/13/14 or no version line) from the test command' };
  // TAP on stderr with a silent stdout: the channel is misrouted, not missing (DR-14)
  if (!out.trim() && looksLikeTap(run.stderr))
    return { id: 'D5', status: 'finding', detail: 'TAP arrives on stderr while stdout is silent — verify reads stdout only', fix: 'append 2>&1 to the test command' };
  if (!out.trim()) return { id: 'D5', status: 'finding', detail: 'test command produced no output', fix: 'fix the test command' };
  if (zeroTapParsed(out, results, untagged, unattributedFailures))
    return { id: 'D5', status: 'finding', detail: 'output is not TAP — node test runner needs --test-reporter=tap', fix: 'emit TAP from the test command' };
  const parsed = [...results.values()].reduce((s, r) => s + r.pass + r.fail, 0) + untagged.length + unattributedFailures.length;
  const failCount = [...results.values()].reduce((s, r) => s + r.fail, 0) + untaggedFails;
  // an unexplained non-zero exit is classified BEFORE any ok branch — a non-zero `1..0` run lands here
  if (run.status !== null && run.status !== 0 && failCount === 0)
    return { id: 'D5', status: 'finding', detail: `test command exited ${run.status} unexplained by TAP — truncated?`, fix: 'fix the test command' };
  if (parsed === 0) {
    if (/^1\.\.0\b/m.test(out)) return { id: 'D5', status: 'ok', detail: 'TAP plumbing OK (empty suite, 1..0)' };
    return { id: 'D5', status: 'finding', detail: 'TAP stream truncated or malformed (version/plan but zero result lines)', fix: 'fix the test command' };
  }
  const pass = parsed - failCount;
  return { id: 'D5', status: 'ok', detail: `TAP plumbing OK (${pass}p/${failCount}f — test failures are verify's business, not doctor's)` };
}

// The whole diagnosis. → { code, result, findings, checks, errors }
function runDoctor(opts = {}) {
  const cwd = opts.cwd || process.cwd();
  const checks = [], errors = [];
  const finish = (code) => {
    const findings = checks.filter((c) => c.status === 'finding').length;
    const result = code === 2 ? 'UNUSABLE' : (findings ? 'FINDINGS' : 'HEALTHY');
    return { code: code !== undefined ? code : (findings ? 1 : 0), result, findings, checks, errors };
  };
  // an EMPTY test command is an operator error, never a config fallback — the same rule
  // verify and gate apply (JC-06)
  if (typeof opts.testCmd === 'string' && opts.testCmd.trim() === '') {
    errors.push('empty --test-cmd — pass a command or omit the flag');
    return finish(2);
  }

  // D1 — Node floor (version injectable for tests, DR-12)
  const major = parseInt((opts.nodeVersion || process.versions.node), 10);
  if (major < NODE_FLOOR) {
    checks.push({ id: 'D1', status: 'finding', detail: `Node ${opts.nodeVersion || process.versions.node} is below the supported floor (>= ${NODE_FLOOR})`, fix: 'upgrade Node' });
    errors.push(`Node below the supported floor (>= ${NODE_FLOOR})`);
    return finish(2);
  }
  checks.push({ id: 'D1', status: 'ok', detail: `Node ${opts.nodeVersion || process.versions.node} >= ${NODE_FLOOR}` });

  // D2 — init scaffold
  const ap = path.join(cwd, 'apriori');
  if (!isDir(ap)) {
    checks.push({ id: 'D2', status: 'finding', detail: `no apriori/ here — not an apriori project yet`, fix: `run 'apriori init'` });
    errors.push(`no apriori/ directory — run 'apriori init'`);
    return finish(2);
  }
  const gaps = [];
  if (!isFile(path.join(ap, 'runbook.md'))) gaps.push([`apriori/runbook.md ${fs.existsSync(path.join(ap, 'runbook.md')) ? 'is not a regular file' : 'missing'}`, `apriori init`]);
  if (!isDir(path.join(ap, 'specs'))) gaps.push([`apriori/specs/ ${fs.existsSync(path.join(ap, 'specs')) ? 'is not a directory' : 'missing (half-initialized scaffold)'}`, `apriori init`]);
  const giText = readIfFile(path.join(ap, '.gitignore'));
  if (giText === null || !/^tmp\/$/m.test(giText)) gaps.push(['apriori/.gitignore missing, unreadable, or missing its tmp/ line', `apriori update`]);
  if (!isDir(path.join(ap, 'tmp'))) gaps.push([`apriori/tmp/ ${fs.existsSync(path.join(ap, 'tmp')) ? 'is not a directory' : 'dir missing'}`, `apriori update / mkdir`]);
  // each guide the installed runbook names (prototype walk, requirement playbook): judged only when the runbook names it
  const rbText = readIfFile(path.join(ap, 'runbook.md'));
  // judged the way update judges it (lstat — managed.guideBlock): what update refuses to hash or write
  // through is a finding here too, a symlink to a perfectly good file included
  const { GUIDES, guideBlock } = require('./managed');
  for (const { rel: GUIDE_REL } of GUIDES) {
    if (rbText === null || !rbText.includes(GUIDE_REL)) continue;
    const cure = `apriori update (it installs a guide never installed; if it reports the guide missing, apriori init --tools <t> recreates it)`;
    const b = guideBlock(cwd, GUIDE_REL);
    if (b) gaps.push([`${GUIDE_REL} ${b.head === 'not a regular file' ? 'is not a regular file' : b.head} (${b.why}) — the runbook names it`,
      b.cure ? `move it aside, then ${cure}` : `make the guide's path resolve inside the project, then ${cure}`]);
    else if (!fs.existsSync(path.join(cwd, GUIDE_REL))) gaps.push([`${GUIDE_REL} missing — the runbook names it`, cure]);
  }
  if (gaps.length) for (const [detail, fix] of gaps) checks.push({ id: 'D2', status: 'finding', detail, fix });
  else checks.push({ id: 'D2', status: 'ok', detail: 'scaffold complete' + (fs.existsSync(path.join(ap, 'process-config.md')) ? '' : ' (no process-config.md — optional, defaults apply)') });

  // D3 — runbook freshness (absence OR wrong type is D2's finding; D3 must never contradict or crash)
  if (!isFile(path.join(ap, 'runbook.md')))
    checks.push({ id: 'D3', status: 'n/a', detail: 'runbook missing or not a regular file — see D2; freshness not checkable' });
  else {
    const warn = checkRunbookFreshness(cwd);
    checks.push(warn.length
      ? { id: 'D3', status: 'finding', detail: warn[0], fix: 'apriori update' }
      : { id: 'D3', status: 'ok', detail: 'runbook copy matches the installed CLI' });
  }

  // D4 — tool pointers for DETECTED tools only
  const detected = detectTools(cwd);
  if (!detected.length) checks.push({ id: 'D4', status: 'n/a', detail: 'no known AI-tool markers detected' });
  else {
    let broken = 0;
    for (const key of detected) {
      const t = (opts.tools || TOOLS)[key];      // test-only injection (K=2)
      const rules = path.join(cwd, t.rules);
      const rulesText = readIfFile(rules);
      if (rulesText === null || !rulesText.includes('apriori/runbook.md')) {
        checks.push({ id: 'D4', status: 'finding', detail: `${t.name}: ${t.rules} ${rulesText !== null ? 'lost its runbook pointer' : (fs.existsSync(rules) ? 'is not a regular readable file' : 'is missing')}`, fix: `apriori init --tools ${key}` });
        broken++;
      }
      for (const rel of Object.values(t.commands || {})) {
        if (isFile(path.join(cwd, rel))) continue;
        checks.push({ id: 'D4', status: 'finding', detail: `${t.name}: command file ${rel} is missing`, fix: `apriori init --tools ${key}` });
        broken++;
      }
    }
    if (!broken) checks.push({ id: 'D4', status: 'ok', detail: `pointers intact for: ${detected.join(', ')}` });
  }

  // D6 is COMPUTED before the D5 probe (the id-pattern must be validated — and its store
  // scan survived — before any test command runs; display order stays D5 then D6): an
  // uncompilable or terminated config pattern skips the probe entirely.
  const specsDir = path.join(ap, 'specs');
  const d6Entries = [];
  let idPatternBroken = false;
  const idp = resolveIdPattern(cwd, null);
  if (idp.error) {
    idPatternBroken = true;
    d6Entries.push({ id: 'D6', status: 'finding', detail: idp.error, fix: 'fix the id-pattern row in apriori/process-config.md' });
  } else if (!fs.existsSync(specsDir)) d6Entries.push({ id: 'D6', status: 'n/a', detail: 'no store dir — see D2' });
  else {
    const collected = collectScenarios([specsDir], new RegExp(idp.source), makeIdMatcher(idp));
    if (collected.failure) {
      idPatternBroken = true;
      d6Entries.push({ id: 'D6', status: 'finding', detail: matcherFailureMsg(collected.failure), fix: 'fix the id-pattern row in apriori/process-config.md' });
    } else {
      const { byId, unidentified, files, duplicates } = collected;
      const src = ` (id-pattern: ${idp.origin})`;
      if (!files.length || (byId.size === 0 && unidentified.length === 0))
        d6Entries.push({ id: 'D6', status: 'n/a', detail: 'empty store — normal for a new project' });
      else {
        let bad = 0;
        // Split by WHY the title is unbindable. A well-formed ID that merely misses the
        // effective pattern must not send a human off to rewrite fifty IDs — the repair is
        // one config row. A title with no ID-shaped token at all is the other repair.
        const shaped = [], plain = [];
        for (const u of unidentified) {
          const tok = String(u[1]).trim().split(/\s+/)[0] || '';
          (/\d/.test(tok) && /[-_]/.test(tok) ? shaped : plain).push(u);
        }
        const samples = (list) => list.slice(0, 3).map(([, t]) => t.slice(0, 40)).join(' · ');
        if (shaped.length) {
          d6Entries.push({ id: 'D6', status: 'finding',
            detail: `scenario ID(s) look well-formed but do not match the effective ${boundedSource(idp.source)}${src}: ${samples(shaped)}`,
            fix: 'widen the id-pattern row in apriori/process-config.md (the IDs themselves look fine)' });
          bad++;
        }
        if (plain.length) { d6Entries.push({ id: 'D6', status: 'finding', detail: `scenario(s) without a bindable ${boundedSource(idp.source)} ID${src}: ${samples(plain)}`, fix: 'add leading IDs' }); bad++; }
        if (duplicates.length) { d6Entries.push({ id: 'D6', status: 'finding', detail: `duplicate scenario IDs: ${duplicates.map((d) => d.id).join(', ')}`, fix: 'deduplicate IDs' }); bad++; }
        if (!bad) d6Entries.push({ id: 'D6', status: 'ok', detail: `${byId.size} scenario(s), all bindable, no duplicates${src}` });
      }
    }
  }

  // D5 — TAP probe (the one declared side effect; --no-run and a broken id-pattern skip)
  const cfgCmd = opts.testCmd ? null : configTestCmd(cwd);
  const testCmd = opts.testCmd || (cfgCmd && cfgCmd.error ? null : cfgCmd);
  if (idPatternBroken) checks.push({ id: 'D5', status: 'n/a', detail: 'probe skipped (invalid id-pattern config)' });
  else if (cfgCmd && cfgCmd.error) checks.push({ id: 'D5', status: 'finding', detail: `config: ${cfgCmd.error}`, fix: 'keep one live test-cmd row' });
  // --no-run is judged BEFORE the missing command: an explicit human skip is never a finding,
  // and the missing-command branch below is one.
  else if (opts.noRun) checks.push({ id: 'D5', status: 'n/a', detail: 'probe skipped (--no-run)' });
  // A missing test command is not a neutral absence: it takes `apriori gate` with it. Reporting
  // n/a here is what let a project run a whole change with a gate that never once ran.
  else if (!testCmd) checks.push({ id: 'D5', status: 'finding',
    detail: 'no test command configured — `apriori gate` cannot run C1 (the binding check) at all',
    fix: 'add a test-cmd row to apriori/process-config.md (or pass --test-cmd)' });
  else checks.push(classifyProbe(runTestCommand(testCmd, cwd)));

  // D6 — store health (computed above, displayed here)
  checks.push(...d6Entries);

  // D7 — changes overview
  const actives = activeChanges(cwd);
  const notes = [];
  let d7bad = 0;
  const changesRoot = path.join(cwd, 'apriori', 'changes');
  for (const c of actives) {
    const fp = path.join(changesRoot, c, 'flow-state.md');
    if (!fs.existsSync(fp)) { checks.push({ id: 'D7', status: 'finding', detail: `${c}: no flow-state.md`, fix: 'apriori new / restore the file' }); d7bad++; continue; }
    // per-file containment: a symlinked flow-state pointing outside the changes tree is
    // diagnosed, never read (doctor must not leak outside content into its report)
    if (!containsFuturePath(changesRoot, fp)) { checks.push({ id: 'D7', status: 'finding', detail: `${c}: flow-state.md escapes apriori/changes/ (symlink?) — not read`, fix: 'fix the file' }); d7bad++; continue; }
    let st;
    try { st = parseFlowState(fs.readFileSync(fp, 'utf8')); }
    catch (e) { checks.push({ id: 'D7', status: 'finding', detail: `${c}: flow-state unreadable (${e.message})`, fix: 'fix the file' }); d7bad++; continue; }
    const flowText = fs.readFileSync(fp, 'utf8');
    const legacy = require('./readiness').legacyIdentity(flowText);
    if (legacy.length) {
      const disposition = legacyDisposition(flowText);
      if (disposition) {
        // frozen precedent kept in place: recorded, not re-judged — never migration debt
        notes.push(`${c}: 5.x bundle ${disposition} — frozen precedent (recorded, not re-judged)`);
        continue;
      }
      // a finding, not a stop: the remaining per-change checks below still run, and so do
      // D8 and the rest — doctor diagnoses, it never gates (MD-12)
      checks.push({ id: 'D7', status: 'finding', detail: `${c}: 5.x identity key(s) present: ${legacy.join(', ')} — this bundle predates the mode/phase identity`, fix: 'replace them with phase: ground | specify | build | review — see MIGRATING.md (mode: is optional and inert since 6.0)' });
      d7bad++;
    }
    if (!st.change) { checks.push({ id: 'D7', status: 'finding', detail: `${c}: flow-state has no 'change:' key`, fix: 'fix the file' }); d7bad++; }
    else if (st.change !== c) { checks.push({ id: 'D7', status: 'finding', detail: `${c}: flow-state says 'change: ${st.change}' — mismatches the dir`, fix: 'fix the file' }); d7bad++; }
    else notes.push(`${c} @ ${st.phase || '?'}`);
  }
  const archRoot = path.join(cwd, 'apriori', 'changes', 'archive');
  if (fs.existsSync(archRoot)) {
    for (const b of fs.readdirSync(archRoot).sort()) {
      if (!/^\d{4}-\d{2}-\d{2}T\d{4}-/.test(b)) continue;
      const dir = path.join(archRoot, b);
      let isDir = false;
      try { isDir = fs.statSync(dir).isDirectory(); } catch { continue; }
      if (!isDir) continue;
      if (!containsFuturePath(archRoot, dir)) { notes.push(`${b}: skipped (escapes archive/ — symlink?)`); continue; }
      const fp = path.join(dir, 'flow-state.md');
      if (!fs.existsSync(fp)) continue;
      if (!containsFuturePath(archRoot, fp)) { notes.push(`${b}: flow-state escapes archive/ (symlink?) — not read`); continue; }
      const st = parseFlowState(fs.readFileSync(fp, 'utf8'));
      // a normal archive moves the bundle at `phase: review` and freezes it there — that is the
      // frozen state, not a closeout still owed; only an archive taken BEFORE review is worth a note
      const phase = st.phase;
      if (phase && !['review', 'done', 'abandoned'].includes(phase)) notes.push(`archived ${b} @ ${phase} — archived before review; frozen as is`);
    }
  }
  if (!d7bad) checks.push(actives.length || notes.length
    ? { id: 'D7', status: 'ok', detail: notes.join('; ') || `${actives.length} active change(s), flow-states valid` }
    : { id: 'D7', status: 'n/a', detail: 'no changes yet' });
  else if (notes.length) checks.push({ id: 'D7', status: 'ok', detail: notes.join('; ') });

  // D8 — legacy 3.x layout roots (existence-level, never followed or read through)
  const legacy = legacyRoots(cwd);
  checks.push(legacy.length
    ? { id: 'D8', status: 'finding', detail: `legacy 3.x layout root(s) present: ${legacy.join(', ')}`, fix: 'migrate the artifacts into their change bundles — see MIGRATING.md (4.0): https://github.com/Apriorhythm/apriori-spec-development/blob/main/MIGRATING.md' }
    : { id: 'D8', status: 'ok', detail: 'no legacy 3.x layout roots' });

  return finish();
}

function toJson(res) {
  return { result: res.result, findings: res.findings, checks: res.checks, errors: res.errors };
}

const USAGE = 'usage: apriori doctor [--test-cmd "<cmd>"] [--no-run] [--cwd <dir>] [--json]';
const SPEC = { sub: 'doctor', usage: USAGE, positionals: 0, flags: { '--test-cmd': 'value', '--no-run': 'flag', '--cwd': 'value', '--json': 'flag' } };
// the one error form of the doctor view — strict parser and bin seam alike (F5); null when
// --json was not actually a flag (recovered with the parser's own consumption rules)
const jsonError = (m, argv) => (recover(argv, SPEC)['--json']
  ? JSON.stringify({ result: 'UNUSABLE', findings: 0, checks: [], errors: [m] }, null, 2) : null);

function cli(argv) {
  return withStrict(argv, { ...SPEC, jsonError }, (f) => {
    const a = { testCmd: ('--test-cmd' in f) ? f['--test-cmd'] : null,   // PRESENCE, not truthiness (JC-06)
      noRun: !!f['--no-run'], cwd: f['--cwd'] || process.cwd(), json: !!f['--json'] };
    const res = runDoctor(a);
    if (a.json) { console.log(JSON.stringify(toJson(res), null, 2)); return res.code; }
    for (const e of res.errors) console.error('doctor: ' + e);
    const mark = { ok: '✓', finding: '✗', 'n/a': '–' };
    for (const c of res.checks) console.log(`${mark[c.status]} ${c.id} ${c.detail}${c.fix ? `  → ${c.fix}` : ''}`);
    console.log(res.code === 2 ? '\nDOCTOR: UNUSABLE (see errors)'
      : res.findings ? `\nDOCTOR: ${res.findings} finding(s)` : '\nDOCTOR: HEALTHY');
    return res.code;
  });
}

module.exports = { runDoctor, classifyProbe, jsonError, cli };
