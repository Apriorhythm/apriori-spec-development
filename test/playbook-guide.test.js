'use strict';
// playbook-guide — PB-01 (init installs the playbook guide as a second managed file), PB-02 (update
// installs it once, then refreshes/protects/leaves it by ITS OWN manifest state, independently of the
// prototype-walk guide), PB-03 (doctor names a missing playbook guide the runbook relies on), PB-04
// (Review & Deliver sends the agent to the guide only when the owner asks; the header names both
// guides), PB-05 (the guide's entry, step fields and constraints; the operator paragraphs), PB-06
// (MIGRATING's first install and downgrade limit), PB-07 (a manifest that is a symlink, a non-file or
// hard-linked is refused as it stands), PB-08 (a guide's first install happens before anything is refreshed),
// PB-09 (init keeps each created file's digest for the run). Owner 2026-12-12 (R1212 maintenance item);
// PB-07…09 are the three protections review round 5 showed this delivery itself needs (CR-01…03).
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const BIN = path.join(ROOT, 'bin', 'apriori.js');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ');
const PLAYBOOK = 'apriori/guides/playbook.md';
const WALK = 'apriori/guides/prototype-walk.md';
const PKG_PLAYBOOK = read('guides/playbook.md');
const PKG_WALK = read('guides/prototype-walk.md');
const init = require('../lib/init');
const update = require('../lib/update');
const doctor = require('../lib/doctor');
const managed = require('../lib/managed');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'apriori-pb-'));
const manifestOf = (root) => JSON.parse(fs.readFileSync(path.join(root, 'apriori', 'managed.json'), 'utf8')).files;
const sha = (p) => 'sha256:' + crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const shaText = (t) => 'sha256:' + crypto.createHash('sha256').update(t).digest('hex');
const actionOf = (actions, file) => (actions.find((a) => a.file === file) || {}).action;
// update rewrites or adopts a guide in place only where it can locate an opened descriptor
// (/proc/self/fd); elsewhere it holds back (batch-recheck-fixes SST-R1) — the same platform fact PW-02 uses
const LOCATABLE = (() => {
  let fd;
  try { fd = fs.openSync(__filename, 'r'); return fs.readlinkSync(`/proc/self/fd/${fd}`).length > 0; }
  catch { return false; } finally { if (fd !== undefined) fs.closeSync(fd); }
})();
const HELD = /^not refreshed \(skipped — this platform cannot tell where an opened file really is/;
const SYMLINKS = process.platform !== 'win32';

test('PB-01 init installs the playbook guide byte-for-byte beside the prototype-walk guide and records it, and skips what is not its own', () => {
  const fresh = tmp();
  const r = init.scaffold(fresh, ['claude']);
  assert.strictEqual(actionOf(r.actions, PLAYBOOK), 'created');
  assert.strictEqual(actionOf(r.actions, WALK), 'created');
  assert.strictEqual(fs.readFileSync(path.join(fresh, PLAYBOOK), 'utf8'), PKG_PLAYBOOK);
  assert.strictEqual(fs.readFileSync(path.join(fresh, WALK), 'utf8'), PKG_WALK);
  assert.strictEqual(manifestOf(fresh)[PLAYBOOK], sha(path.join(fresh, PLAYBOOK)));
  assert.strictEqual(manifestOf(fresh)[WALK], sha(path.join(fresh, WALK)));
  // the package ships it
  assert.ok(JSON.parse(read('package.json')).files.includes('guides/'), 'guides/ is in the package files');
  // a user file already at the playbook path: untouched, no entry — and the other guide is still installed
  const userFile = tmp();
  fs.mkdirSync(path.join(userFile, 'apriori', 'guides'), { recursive: true });
  fs.writeFileSync(path.join(userFile, PLAYBOOK), 'my own playbook notes\n');
  const u = init.scaffold(userFile, ['claude']);
  assert.strictEqual(actionOf(u.actions, PLAYBOOK), 'skipped');
  assert.strictEqual(fs.readFileSync(path.join(userFile, PLAYBOOK), 'utf8'), 'my own playbook notes\n');
  assert.ok(!(PLAYBOOK in manifestOf(userFile)), 'an existing file must never be adopted by init');
  assert.strictEqual(actionOf(u.actions, WALK), 'created');
  assert.strictEqual(manifestOf(userFile)[WALK], sha(path.join(userFile, WALK)));
  // a directory sitting at the playbook path: skipped with a reason naming the path, nothing written through it
  const blocked = tmp();
  fs.mkdirSync(path.join(blocked, PLAYBOOK), { recursive: true });
  const b = init.scaffold(blocked, ['claude']);
  assert.match(actionOf(b.actions, PLAYBOOK), /not a regular file \(skipped — a directory or other non-file sits at apriori\/guides\/playbook\.md/);
  assert.ok(!(PLAYBOOK in manifestOf(blocked)));
  assert.strictEqual(actionOf(b.actions, WALK), 'created');
  // dry run writes nothing
  const dry = tmp();
  const d = init.scaffold(dry, ['claude'], { dryRun: true });
  assert.strictEqual(actionOf(d.actions, PLAYBOOK), 'created');
  assert.ok(!fs.existsSync(path.join(dry, PLAYBOOK)));
});

test('PB-02 the playbook guide is installed once, then refreshed, protected or left alone by its own manifest state', () => {
  // the live guide is a listed edition — the proof adoption rests on
  assert.ok(managed.PLAYBOOK_GENERATIONS.includes(shaText(fs.readFileSync(path.join(ROOT, 'guides', 'playbook.md')))),
    'guides/playbook.md changed: APPEND its sha256 to PLAYBOOK_GENERATIONS in lib/managed.js');
  assert.deepStrictEqual(managed.GUIDES.map((g) => g.rel), [WALK, PLAYBOOK]);
  // a project a CLI from before this change initialized: the prototype-walk guide is there and recorded, the playbook guide is not
  const aged = () => {
    const root = tmp();
    init.scaffold(root, ['claude']);
    fs.rmSync(path.join(root, PLAYBOOK));
    const files = manifestOf(root); delete files[PLAYBOOK];
    managed.writeManifest(root, files);
    return root;
  };
  const root = aged();
  const first = update.run(root);
  assert.strictEqual(actionOf(first.actions, PLAYBOOK), 'created (first install)');
  assert.strictEqual(actionOf(first.actions, WALK), 'up-to-date', 'the other guide is judged on its own state');
  assert.strictEqual(fs.readFileSync(path.join(root, PLAYBOOK), 'utf8'), PKG_PLAYBOOK);
  assert.strictEqual(manifestOf(root)[PLAYBOOK], sha(path.join(root, PLAYBOOK)));
  // through the CLI: the summary counts the first install as a refresh
  const cliRoot = aged();
  const out = spawnSync('node', [BIN, 'update'], { cwd: cliRoot, encoding: 'utf8' });
  assert.strictEqual(out.status, 0, out.stderr);
  assert.match(out.stdout, /✓ apriori\/guides\/playbook\.md {2}\(created \(first install\)\)/);
  assert.match(out.stdout, /· apriori\/guides\/prototype-walk\.md {2}\(up-to-date\)/);
  assert.doesNotMatch(out.stdout, /everything already matches/);
  assert.match(out.stdout, /\b1 file\(s\) refreshed/, out.stdout);
  // a dry run on such a project predicts the install and writes nothing
  const dryRoot = aged();
  assert.strictEqual(actionOf(update.run(dryRoot, { dryRun: true }).actions, PLAYBOOK), 'created (first install)');
  assert.ok(!fs.existsSync(path.join(dryRoot, PLAYBOOK)));
  assert.ok(!(PLAYBOOK in manifestOf(dryRoot)));
  // second run
  assert.strictEqual(actionOf(update.run(root).actions, PLAYBOOK), 'up-to-date');
  // the package's playbook guide changed → this guide is updated and re-hashed; the other is not touched
  const newer = path.join(tmp(), 'playbook.md');
  fs.writeFileSync(newer, PKG_PLAYBOOK + '\nA later edition.\n');
  const walkEntry = manifestOf(root)[WALK];
  const changed = update.run(root, { guideSrcs: { [PLAYBOOK]: newer } });
  if (LOCATABLE) {
    assert.strictEqual(actionOf(changed.actions, PLAYBOOK), 'updated');
    assert.strictEqual(manifestOf(root)[PLAYBOOK], sha(newer));
    assert.strictEqual(fs.readFileSync(path.join(root, PLAYBOOK), 'utf8'), fs.readFileSync(newer, 'utf8'));
  } else {
    assert.match(actionOf(changed.actions, PLAYBOOK), HELD);
    assert.strictEqual(fs.readFileSync(path.join(root, PLAYBOOK), 'utf8'), PKG_PLAYBOOK);
  }
  assert.strictEqual(actionOf(changed.actions, WALK), 'up-to-date');
  assert.strictEqual(manifestOf(root)[WALK], walkEntry);
  assert.strictEqual(fs.readFileSync(path.join(root, WALK), 'utf8'), PKG_WALK);
  // the first guide's test seam does not leak onto the second: opts.guideSrc replaces only the prototype-walk source
  const seam = tmp(); init.scaffold(seam, ['claude']);
  const seamRun = update.run(seam, { guideSrc: newer, dryRun: true });
  assert.strictEqual(actionOf(seamRun.actions, PLAYBOOK), 'up-to-date');
  // a locally edited, listed guide is reported and left alone
  const edited = tmp(); init.scaffold(edited, ['claude']);
  fs.appendFileSync(path.join(edited, PLAYBOOK), '\nmy local note\n');
  const e = update.run(edited);
  assert.match(actionOf(e.actions, PLAYBOOK), /^modified \(skipped — locally modified/);
  assert.ok(fs.readFileSync(path.join(edited, PLAYBOOK), 'utf8').endsWith('\nmy local note\n'));
  assert.strictEqual(actionOf(e.actions, WALK), 'up-to-date');
  // a listed guide the user deleted is reported, not recreated (recreating a listed file is init's job)
  const deleted = tmp(); init.scaffold(deleted, ['claude']);
  fs.rmSync(path.join(deleted, PLAYBOOK));
  assert.match(actionOf(update.run(deleted).actions, PLAYBOOK), /^missing \(skipped — recreating is init's job\)/);
  assert.ok(!fs.existsSync(path.join(deleted, PLAYBOOK)));
  // present but not listed, arbitrary bytes: the user's — unmanaged, untouched, no entry
  const own = aged();
  fs.writeFileSync(path.join(own, PLAYBOOK), 'a playbook guide of my own\n');
  assert.match(actionOf(update.run(own).actions, PLAYBOOK), /^unmanaged \(skipped — not created by this tool/);
  assert.strictEqual(fs.readFileSync(path.join(own, PLAYBOOK), 'utf8'), 'a playbook guide of my own\n');
  assert.ok(!(PLAYBOOK in manifestOf(own)));
  // present but not listed and NOT READABLE (review round 7): it proves nothing about itself, so it is unmanaged and left
  // alone — and the run goes on: an older listed runbook refreshed in the same run is recorded, not stranded
  const sealed = aged();
  const srb = path.join(sealed, 'apriori', 'runbook.md');
  fs.writeFileSync(srb, '> `runbook-version: 6.0`\n\nan older runbook the tool wrote\n');
  const sf = manifestOf(sealed); sf['apriori/runbook.md'] = sha(srb);
  managed.writeManifest(sealed, sf);
  const userPb = path.join(sealed, PLAYBOOK);
  fs.writeFileSync(userPb, 'a private playbook guide of my own\n');
  const realOpen = fs.openSync;
  fs.openSync = (target, ...rest) => {
    if (target === userPb) { const e = new Error('EACCES: permission denied, open'); e.code = 'EACCES'; throw e; }
    return realOpen(target, ...rest);
  };
  let un;
  try { un = update.run(sealed); } finally { fs.openSync = realOpen; }
  assert.match(actionOf(un.actions, PLAYBOOK), /^unmanaged \(skipped — not created by this tool/);
  assert.strictEqual(actionOf(un.actions, 'apriori/runbook.md'), 'updated');
  assert.strictEqual(manifestOf(sealed)['apriori/runbook.md'], sha(srb), 'the refreshed runbook is recorded in that same run');
  assert.ok(!(PLAYBOOK in manifestOf(sealed)));
  assert.strictEqual(fs.readFileSync(userPb, 'utf8'), 'a private playbook guide of my own\n');
  assert.strictEqual(actionOf(update.run(sealed).actions, 'apriori/runbook.md'), 'up-to-date', 'the retry finds the runbook the tool\'s own');
  // a LISTED guide that cannot be read still stops the run, as before
  const listedSealed = tmp(); init.scaffold(listedSealed, ['claude']);
  const lpb = path.join(listedSealed, PLAYBOOK);
  fs.openSync = (target, ...rest) => {
    if (target === lpb) { const e = new Error('EACCES: permission denied, open'); e.code = 'EACCES'; throw e; }
    return realOpen(target, ...rest);
  };
  try { assert.throws(() => update.run(listedSealed), /EACCES/); } finally { fs.openSync = realOpen; }
  // present but not listed, bytes exactly a shipped edition (an install that failed before its record): adopted on that proof
  const orphan = aged();
  fs.writeFileSync(path.join(orphan, PLAYBOOK), PKG_PLAYBOOK);
  const o = update.run(orphan);
  if (LOCATABLE) {
    assert.strictEqual(actionOf(o.actions, PLAYBOOK), 'adopted (its bytes are the shipped guide)');
    assert.strictEqual(manifestOf(orphan)[PLAYBOOK], shaText(PKG_PLAYBOOK));
  } else {
    assert.match(actionOf(o.actions, PLAYBOOK), HELD);
    assert.ok(!(PLAYBOOK in manifestOf(orphan)));
  }
  // an earlier shipped edition is adopted and brought up to date; the prototype-walk guide's editions prove nothing for this file
  const older = aged();
  const OLD = 'an earlier edition of the playbook guide\n';
  fs.writeFileSync(path.join(older, PLAYBOOK), OLD);
  const viaWalkTable = update.run(older, { guideGenerations: [shaText(OLD)], dryRun: true });
  assert.match(actionOf(viaWalkTable.actions, PLAYBOOK), /^unmanaged \(skipped/, 'an edition listed for the OTHER guide is not proof for this one');
  const ad = update.run(older, { guideGenerationsFor: { [PLAYBOOK]: [shaText(OLD)] } });
  if (LOCATABLE) {
    assert.strictEqual(actionOf(ad.actions, PLAYBOOK), 'adopted and updated (its bytes were an earlier shipped edition)');
    assert.strictEqual(fs.readFileSync(path.join(older, PLAYBOOK), 'utf8'), PKG_PLAYBOOK);
    assert.strictEqual(manifestOf(older)[PLAYBOOK], shaText(PKG_PLAYBOOK));
  } else assert.match(actionOf(ad.actions, PLAYBOOK), HELD);
  // an obstruction at this guide's path is reported for this guide only; the other guide is still judged and refreshed
  const blocked = aged();
  fs.mkdirSync(path.join(blocked, PLAYBOOK));
  const bl = update.run(blocked);
  assert.match(actionOf(bl.actions, PLAYBOOK), /^not a regular file \(skipped — a directory or other non-file sits at apriori\/guides\/playbook\.md/);
  assert.strictEqual(actionOf(bl.actions, WALK), 'up-to-date');
  assert.ok(!(PLAYBOOK in manifestOf(blocked)));
  // both are refresh targets: a manifest listing the playbook guide is accepted, and nothing else under guides/ is
  assert.ok(managed.allowedTargets({}).has(PLAYBOOK));
  assert.ok(!managed.allowedTargets({}).has('apriori/guides/other.md'));
});

test('PB-03 doctor reports a missing playbook guide the runbook names, and nothing otherwise', () => {
  const healthy = () => { const root = tmp(); init.scaffold(root, ['claude']); return root; };
  const TAP_OK = `node -e "console.log('TAP version 13\\n1..1\\nok 1 - fine')"`;
  const d2 = (r) => r.checks.filter((c) => c.id === 'D2' && c.status === 'finding');
  const about = (r, rel) => d2(r).filter((c) => c.detail.includes(rel));
  const ok = doctor.runDoctor({ cwd: healthy(), testCmd: TAP_OK });
  assert.strictEqual(d2(ok).length, 0, JSON.stringify(ok.checks));
  assert.strictEqual(ok.result, 'HEALTHY', JSON.stringify(ok.checks));
  assert.strictEqual(ok.code, 0);
  // deleted: exactly one finding, naming this guide and the fix — and none for the guide that is present
  const gone = healthy(); fs.rmSync(path.join(gone, PLAYBOOK));
  const g = doctor.runDoctor({ cwd: gone, testCmd: TAP_OK });
  assert.strictEqual(about(g, PLAYBOOK).length, 1, JSON.stringify(g.checks));
  assert.match(about(g, PLAYBOOK)[0].detail, /apriori\/guides\/playbook\.md missing — the runbook names it/);
  assert.match(about(g, PLAYBOOK)[0].fix, /apriori update/);
  assert.strictEqual(about(g, WALK).length, 0);
  // a directory in its place
  const dir = healthy(); fs.rmSync(path.join(dir, PLAYBOOK)); fs.mkdirSync(path.join(dir, PLAYBOOK));
  const dg = about(doctor.runDoctor({ cwd: dir, testCmd: TAP_OK }), PLAYBOOK);
  assert.strictEqual(dg.length, 1);
  assert.match(dg[0].detail, /is not a regular file/);
  // both missing: one finding each
  const both = healthy(); fs.rmSync(path.join(both, PLAYBOOK)); fs.rmSync(path.join(both, WALK));
  const bg = doctor.runDoctor({ cwd: both, testCmd: TAP_OK });
  assert.strictEqual(about(bg, PLAYBOOK).length, 1);
  assert.strictEqual(about(bg, WALK).length, 1);
  // a runbook that does not name the playbook guide (an older runbook copy): its absence is not a finding
  const old = healthy(); fs.rmSync(path.join(old, PLAYBOOK));
  const rb = path.join(old, 'apriori', 'runbook.md');
  fs.writeFileSync(rb, fs.readFileSync(rb, 'utf8').split('apriori/guides/playbook.md').join('apriori/guides/(a later guide)'));
  const og = doctor.runDoctor({ cwd: old, testCmd: TAP_OK });
  assert.strictEqual(about(og, PLAYBOOK).length, 0, JSON.stringify(d2(og)));
});

test('PB-04 Review & Deliver sends the agent to the playbook guide only when the owner asks, and the header names both guides', () => {
  const EN = read('RUNBOOK.md');
  const bullet = flat(EN.match(/^- \*\*A requirement playbook — only when the owner asks\.\*\*.*$/m)[0]);
  assert.match(bullet, /one end-to-end run of a whole requirement through its real entry points on an isolated local stack/);
  assert.match(bullet, /every step recording what was done, what the sources say should happen, what happened and where the evidence is/);
  assert.match(bullet, /organized around the requirement, not around one change/);
  assert.match(bullet, /It is not a default step and not a gate: `verify`, `gate` and `archive` do not read it, no change waits for one, and it replaces neither the scenario tests nor the independent review\./);
  assert.match(bullet, /When the owner asks for one — in the goal, or in so many words — \*\*read `apriori\/guides\/playbook\.md` in full before you write or run it, and follow it\.\*\*/);
  assert.match(bullet, /What a step expects comes from the sources, the contract or a recorded owner decision, never from what the code does/);
  assert.match(bullet, /a defect it finds is disposed like a review finding \(above\); real side effects stay under §1's hard rule\./);
  // it is the last bullet of Review & Deliver — after the archive rules, before ABANDONED
  const rd = EN.slice(EN.indexOf('### Review & Deliver'), EN.indexOf('### ABANDONED'));
  assert.ok(rd.includes('**A requirement playbook — only when the owner asks.**'));
  assert.ok(rd.indexOf('**A requirement playbook — only when the owner asks.**') > rd.indexOf('**An archive is not a release.**'));
  const rdBullets = rd.split('\n').filter((l) => l.startsWith('- **'));
  assert.ok(rdBullets[rdBullets.length - 1].startsWith('- **A requirement playbook — only when the owner asks.**'), 'it is the last bullet of Review & Deliver');
  // no offer is made anywhere: Ground does not mention the playbook
  const ground = EN.slice(EN.indexOf('### Ground'), EN.indexOf('### Specify'));
  assert.doesNotMatch(ground, /playbook/i);
  const header = flat(EN.slice(0, EN.search(/^## /m)));
  assert.match(header, /This file is self-contained but for two guides: .* except the prototype-walk procedure, which lives in `apriori\/guides\/prototype-walk\.md` \(installed beside this copy\) and is read only when a walk runs \(§4 Ground\), and the requirement-playbook procedure, which lives in `apriori\/guides\/playbook\.md` \(installed beside this copy\) and is read only when the owner asks for a playbook \(§4 Review & Deliver\)\./);
  // the prompts are untouched (P3 by hash, as PW-04 pins it)
  const p3 = EN.match(/### P3 [\s\S]*?(?=### P4 )/);
  assert.strictEqual(crypto.createHash('sha256').update(p3[0]).digest('hex').slice(0, 16), '97a85ca560d41c70');
  for (const p of ['P1', 'P2', 'P4', 'P5', 'P6']) {
    const block = EN.match(new RegExp(`### ${p} [\\s\\S]*?(?=### P\\d |$)`));
    assert.doesNotMatch(block[0], /playbook/i, `${p} does not mention the playbook`);
  }
});

test('PB-05 the playbook guide carries its entry, step fields and five constraints, and both operator editions tell the human how to ask', () => {
  const g = flat(PKG_PLAYBOOK);
  // audience and status
  assert.match(g, /\*\*Audience: AI agents\.\*\* The runbook sends you here \(§4 Review & Deliver\) only when the owner asks for a playbook; read this file in full before you write or run one\. It is optional, owner-authorized work — never a default step, and no gate reads it\./);
  // the entry: six parameters and the paste-able sentence
  for (const p of ['`REQUIREMENT`', '`SCOPE`', '`STACK`', '`OUT`', '`SCRATCH`', '`BOUNDS`']) assert.ok(PKG_PLAYBOOK.includes(`| ${p} |`), `${p} is an entry parameter`);
  assert.match(g, /\*"Write and run a playbook for `<REQUIREMENT>` per `apriori\/guides\/playbook\.md`, on `<STACK>`, covering `<SCOPE>`\."\*/);
  // what it is not
  assert.match(g, /It does \*\*not\*\* replace the scenario tests that `apriori verify` binds, and it does \*\*not\*\* replace the independent review/);
  assert.match(g, /It is \*\*not a gate\*\*: `verify`, `gate` and `archive` do not read it, and a change is not held back for want of one\./);
  // expectations come from the sources
  assert.match(g, /What a step expects comes from a source line, a contract scenario or a recorded owner decision — never from what the code happens to do\./);
  // the stack
  assert.match(g, /\*\*Nothing leaves the machine\.\*\*/);
  assert.match(g, /\*\*Say what each stand-in fakes\.\*\*/);
  assert.match(g, /\*\*Mark every run\.\*\* Each run creates its data under one run marker .*; cleanup removes exactly what carries the marker/);
  assert.match(g, /No development, test or production system is called, written to or read from; every external system .* is a local stand-in\./);
  assert.match(g, /\*\*Made-up data only\*\*: no real customer, no real personal data, no real secret\. A copy of a real database .* is used only when the owner authorizes that copy, and it is scrubbed first\./);
  assert.match(g, /\*\*Real side effects stay under the runbook's hard rule\*\* \(§1 External side effects\): the playbook itself never needs one; a step that would cause one is not run and is listed under "not covered"\./);
  assert.match(g, /\*\*Everything the requirement itself delivers goes in through its real entry point\*\*/);
  // the step row's six fields
  for (const f of ['`step`', '`do`', '`expected`', '`actual`', '`result`', '`evidence`']) assert.ok(PKG_PLAYBOOK.includes(`| ${f} |`), `${f} is a step field`);
  assert.match(g, /\| `result` \| `passed` · `failed` · `observed only` \(no independent expectation yet — see the first rule below\) · `not run` \|/);
  // CR-04: a step with no independent expectation never counts as passed and covers nothing
  assert.match(g, /\*\*No independent expectation, no pass\.\*\* A step whose `expected` could only be read off the code is `observed only`: it is counted apart from passed and failed, it covers no requirement point in §4\.3, and it stays so until a source line, a contract scenario or a recorded owner decision supplies the expectation — ask the owner where nothing does\./);
  assert.match(g, /A step asserts what the requirement is about, completely: the status \*\*and\*\* the amount \*\*and\*\* the stored row, not only that the call returned success\./);
  assert.match(g, /\*\*A page step is a page step\.\*\*.* an interface call does not stand in for it\./);
  assert.match(g, /\*\*Scripts the delivery ships are run here\*\*/);
  // what the finished requirements taught (owner 2026-12-12: derive it from the ones that went to test and production)
  assert.match(g, /\*\*List the bases in the order they win\.\*\* The owner's recorded decisions and the product's written answers first, then the requirement documents, then the contracts, then interface notes/);
  assert.match(g, /\*\*Write it for the whole requirement, once its changes exist\.\*\* A playbook written when only the first change was built covers that change: when the later ones land it is replaced, not patched/);
  assert.match(g, /Three stacks, in the order a requirement meets them; say which one an edition is for:/);
  assert.match(g, /\*\*a local copy of a shared environment\*\* — that environment's database copied into local containers \(only with the owner's authorization for that copy, scrubbed\)/);
  // CR-12: the real data's shapes are learned without calling the environment
  assert.match(g, /\*\*Seed the shapes the real data has, not only the tidy ones\.\*\* Before writing the seed, learn what the target environment actually holds .* — \*\*without calling that environment\*\*: from an authorized, scrubbed local copy of it, from the data-shape facts already recorded in the changes' Ground, or from a description the owner supplies\./);
  assert.match(g, /Where none of those sources exists, the seed holds what the sources describe and "not covered" says the real data's shapes were not examined\./);
  // CR-14: isolation and cleanup are reported as observed, never as a prescribed result
  assert.match(g, /\*\*Isolation and cleanup are observed, then reported as observed\.\*\* A run samples the stack's outgoing connections and reports what the sample covered \(which processes, how long\) and what it saw — a connection that left the machine fails the run; after cleanup it counts what still carries the run marker and reports that number, whatever it is\./);
  assert.match(g, /A run asked to keep its data reports "kept, not cleaned" instead of a count; a sample or a count that could not be taken is reported as not verified, never as clean\./);
  // CR-13: the run starts before the release, and the precondition check comes after the release chain
  assert.match(g, /stack check → back to the pre-release baseline → the release chain → build and migration check → seed → the interface steps → the page steps → cleanup \(or keep\) → the run record with its conclusion/);
  assert.match(g, /\*\*The run starts from the state before the release\.\*\* The pre-release baseline is the stack as the old version left it: the old schema, the data the old version produced, the new code not yet deployed\./);
  assert.match(g, /a stack that cannot be put back says so, and the release chain is then reported as run once, on such-and-such a date, not on every run\./);
  assert.match(g, /\*\*A precondition step comes before the functional steps\*\* — after the release chain, which is what deploys the build and applies the scripts/);
  // CR-15: the owner's edition keeps its safeguards — rehearsed locally first, cleanup scoped to its prefix, a rollback
  const ownerEd = flat(PKG_PLAYBOOK.slice(PKG_PLAYBOOK.indexOf('### 3.1 The owner\'s edition'), PKG_PLAYBOOK.indexOf('## 4. ')));
  assert.match(ownerEd, /the agent prepares it: run it first on the local copy and keep that run's record beside it\./);
  assert.match(ownerEd, /the data under one prefix with a cleanup script that removes exactly that prefix and nothing else; a rollback section;/);
  assert.match(ownerEd, /its own "cannot be verified here" list/);
  assert.match(g, /### 3\.1 The owner's edition, for a shared environment/);
  assert.match(g, /a table of \*\*who does what\*\* \(every write to the shared database, every deployment, every scheduler or configuration change names the person with the right to do it; the agent does none of them without that one-shot authorization\)/);
  assert.match(g, /an external system with no test environment configured with an address that cannot deliver, and never its real one/);
  assert.match(g, /\*\*The first chain is the release itself\*\*: the steps a deployment will take, in the order it will take them/);
  assert.match(g, /\*\*A page step expects the whole page, not only its subject\.\*\* Whoever walks a step checks what `expected` lists and nothing else\. So a step that opens a page lists the frame too — the header, the step bar or tabs and which one is active, the status badges, the buttons shown and hidden/);
  assert.match(g, /\*\*Saved, left, reopened\.\*\* Every object the requirement lets a user save gets a step that leaves it and opens it again — from the list, in each state it can be saved in — and expects the reopened page as a whole\./);
  assert.match(g, /\*\*Every run writes its own record\*\*, finished only after cleanup so that it states what was observed: one conclusion line \(chains passed, checks failed, the outgoing-connection sample and its result, rows left after cleanup or "kept", time taken\), the commit of each repository under test and that the running build is not older than it/);
  assert.match(g, /\*\*It has a hand-walkable twin where the owner or a tester will walk it\*\*: the same steps under the same ids/);
  assert.match(g, /a corrected assertion is listed with what it was and why it changed, never silently edited\./);
  assert.match(g, /Something a walk notices that no source settles .* is recorded with its step, a screenshot and a judgment, and left for the owner; it is neither fixed nor dropped\./);
  assert.match(g, /\*\*how this stack differs from production\*\* \(what was shortened, simulated or run by hand/);
  // coverage map and not-covered
  assert.match(g, /### 4\.3 Coverage map/);
  assert.match(g, /### 4\.4 Not covered Its own section, never left empty by omission/);
  // the kit: one command, per-step evidence, a quiet console
  assert.match(g, /\*\*One command runs everything in order\*\* and can be rerun/);
  assert.match(g, /\*\*Every step writes its own evidence\*\* to `OUT\/evidence\/<run>\/<step>\/` \(one folder per run, so a rerun never overwrites the evidence an earlier edition cites\): one machine-readable record of each check the step made \(expected, actual, pass or fail\), plus the request and response, the stored rows read back, the screenshot, the exported file/);
  assert.match(g, /Read a step's evidence only when it failed or its result is in question/);
  assert.match(g, /the services answering, the running build newer than the sources it was built from, the migration scripts applied, no data left from an earlier run under the same marker/);
  assert.match(g, /\*\*The run's console output is one line per step and a final summary\*\*/);
  // problems: recorded first, judged by contract / decision / source, never fixed by the playbook
  assert.match(g, /Every mismatch is written down when it is seen — step, expected, actual, evidence — \*\*before\*\* deciding whose it is\. Then each is classified: the script, the seed data, a stand-in, the configuration, the code, or the sources themselves/);
  assert.match(g, /\*\*Which side is right is judged by the contract, a recorded owner decision or the source — never by what the code does\.\*\* An expectation is not edited to match the code unless one of those three says the expectation was wrong, and the change to the step says which\./);
  assert.match(g, /\*\*The playbook does not fix the product\.\*\* A code defect is disposed like a review finding \(RUNBOOK §4 Review & Deliver\)/);
  // five hard constraints
  const hard = PKG_PLAYBOOK.slice(PKG_PLAYBOOK.indexOf('## 7. Hard constraints'), PKG_PLAYBOOK.indexOf('## 8. '));
  assert.strictEqual((hard.match(/^\d\. \*\*/gm) || []).length, 5, 'five hard constraints');
  for (const h of ['**Expectations come from the sources.**', '**Nothing is claimed that did not run.**', '**Isolation and scrubbing.**', '**Bounds are set before running and never become a claim.**', '**Tools are optional prerequisites, not new dependencies**'])
    assert.ok(hard.includes(h), h);
  // … and what each of them actually instructs (CR-05), not only its head
  const hardFlat = flat(hard);
  assert.match(hardFlat, /Every `expected` names its source line, scenario id or decision\. A step without one is `observed only` — never counted as passed, never as covering a requirement point \(§4\.2\): what the code does is not evidence that it is right\./);
  assert.match(hardFlat, /A step skipped, blocked, or cut by a bound is reported as that; a page step replaced by an interface call is reported as not run\. The summary never says "all passed" over a run that did not reach its last step\./);
  assert.match(hardFlat, /No call leaves the stack; no real personal data; evidence is scrubbed of keys, tokens, signatures' secrets, phone numbers and addresses before it is written — the response dumps and the screenshots both\./);
  assert.match(hardFlat, /Reaching the time bound or the run count ends the work with what was and was not covered; another round needs the owner's word\./);
  assert.match(hardFlat, /without browser automation the page steps are listed as not run; without a stack there is no playbook to run, and the report says so\./);
  // registration, and what it does not authorize
  assert.match(g, /`observed: <OUT>\/playbook\.md — requirement <name>, run <date> on <stack>; scope <changes and commits>; steps <n> \(passed <a> \/ failed <b> \/ observed only <o>\); not covered <k>; problems <p> \(code <c>, of which fixed <f>\)`/);
  assert.match(g, /It authorizes nothing — not a release, not a real side effect, not skipping the independent review/);
  // English only, like the runbook
  assert.doesNotMatch(PKG_PLAYBOOK, /[一-鿿]/);
  // the operator guide, both editions
  const op = flat(read('docs/operator.md'));
  assert.match(op, /\*\*Requirement playbook \(optional, before the requirement goes to test — only when you ask\):\*\*/);
  assert.match(op, /\*"Write and run a playbook for `<requirement>` per `apriori\/guides\/playbook\.md`, on `<stack>`, covering `<changes>`\."\*/);
  assert.match(op, /It is not a gate and no command reads it; it replaces neither the scenario tests nor the independent review/);
  const cn = flat(read('docs/operator_cn.md'));
  assert.match(cn, /\*\*需求剧本\(可选,在需求提测之前——只在你提出时做\):\*\*/);
  assert.match(cn, /按 `apriori\/guides\/playbook\.md`,在 `<本地栈>` 上给 `<需求>` 写并跑一份剧本,覆盖 `<changes>`。/);
  assert.match(cn, /它不是关卡,没有命令读它;它不替代场景测试,也不替代独立评审/);
  // both paragraphs sit right after the prototype-walk paragraph
  const rawOp = read('docs/operator.md'), rawCn = read('docs/operator_cn.md');
  assert.ok(rawOp.indexOf('**Requirement playbook (optional') > rawOp.indexOf('**Prototype walk (optional'));
  assert.ok(rawCn.indexOf('**需求剧本(可选') > rawCn.indexOf('**原型走查(可选'));
});

test('PB-06 MIGRATING names the playbook guide\'s first install and the downgrade limit', () => {
  const mig = read('MIGRATING.md');
  const i = mig.indexOf('## playbook-guide — a second guide beside the runbook');
  assert.ok(i >= 0, 'the playbook-guide section exists');
  const sec = flat(mig.slice(i, mig.indexOf('\n## ', i + 5)));
  assert.match(sec, /\*\*`apriori update` installs `apriori\/guides\/playbook\.md`\*\* on a project that never had it and records it in `apriori\/managed\.json`/);
  assert.match(sec, /A guide you edited locally is reported `modified \(skipped …\)` and left alone/);
  assert.match(sec, /a requirement playbook is written and run only when the owner asks for one/);
  assert.match(sec, /No gate reads a playbook/);
  assert.match(sec, /\*\*Downgrading is not supported\*\* once the guide is recorded: a CLI from before this change refuses a manifest that lists it \(`managed\.json: 'apriori\/guides\/playbook\.md' is not a refresh target`\)/);
  assert.doesNotMatch(mig, /\(Unreleased\)/);
});

test('PB-07 a manifest that is a symlink, not a regular file or hard-linked is refused as it stands, before anything is written', { skip: !SYMLINKS && 'link fixtures need POSIX' }, () => {
  const aged = () => {
    const root = tmp();
    init.scaffold(root, ['claude']);
    fs.rmSync(path.join(root, PLAYBOOK));
    const files = manifestOf(root); delete files[PLAYBOOK];
    managed.writeManifest(root, files);
    return root;
  };
  // the case this change itself makes reachable (review round 5): the prototype-walk guide is installed, the runbook is
  // locally edited (so nothing would be refreshed), and the manifest is a symlink to a VALID copy outside the project —
  // before this change the run wrote nothing; with a second guide to install it would write the manifest through the link
  const root = aged();
  fs.appendFileSync(path.join(root, 'apriori', 'runbook.md'), '\nlocal runbook note\n');
  const outside = path.join(tmp(), 'managed.json');
  const mf = path.join(root, 'apriori', 'managed.json');
  fs.copyFileSync(mf, outside);
  fs.rmSync(mf); fs.symlinkSync(outside, mf);
  const outsideBefore = fs.readFileSync(outside, 'utf8');
  assert.throws(() => update.run(root), /managed\.json: apriori\/managed\.json is a symlink — the manifest is never read or written through a link/);
  assert.strictEqual(fs.readFileSync(outside, 'utf8'), outsideBefore, 'nothing was written through the link');
  assert.ok(!fs.existsSync(path.join(root, PLAYBOOK)), 'the first install did not happen');
  assert.throws(() => init.scaffold(root, ['claude']), /managed\.json: apriori\/managed\.json is a symlink/);
  assert.strictEqual(fs.readFileSync(outside, 'utf8'), outsideBefore);
  const cli = spawnSync('node', [BIN, 'update'], { cwd: root, encoding: 'utf8' });
  assert.notStrictEqual(cli.status, 0);
  assert.match(cli.stderr, /managed\.json: apriori\/managed\.json is a symlink/);
  // a link to a file inside the project is a link all the same; a dangling one is not "no manifest"
  const inner = aged();
  const imf = path.join(inner, 'apriori', 'managed.json');
  fs.renameSync(imf, path.join(inner, 'apriori', 'managed.real.json'));
  fs.symlinkSync(path.join(inner, 'apriori', 'managed.real.json'), imf);
  assert.throws(() => update.run(inner), /is a symlink/);
  const dangling = aged();
  const dmf = path.join(dangling, 'apriori', 'managed.json');
  fs.rmSync(dmf); fs.symlinkSync(path.join(tmp(), 'nowhere.json'), dmf);
  assert.throws(() => update.run(dangling), /is a symlink/);
  assert.ok(!fs.existsSync(path.join(dangling, PLAYBOOK)));
  // a directory at the manifest path
  const dir = aged();
  fs.rmSync(path.join(dir, 'apriori', 'managed.json')); fs.mkdirSync(path.join(dir, 'apriori', 'managed.json'));
  assert.throws(() => update.run(dir), /managed\.json: apriori\/managed\.json is not a regular file/);
  // a manifest with another hard link outside the project: rewriting it in place would change that other name
  const linked = aged();
  const otherName = path.join(tmp(), 'other-name.json');
  fs.linkSync(path.join(linked, 'apriori', 'managed.json'), otherName);
  const linkedBefore = fs.readFileSync(otherName, 'utf8');
  assert.throws(() => update.run(linked), /managed\.json: apriori\/managed\.json has another hard link — rewriting it would change that other name too/);
  assert.strictEqual(fs.readFileSync(otherName, 'utf8'), linkedBefore);
  assert.ok(!fs.existsSync(path.join(linked, PLAYBOOK)));
  // and an ordinary manifest is read and written as before
  const plain = aged();
  assert.strictEqual(actionOf(update.run(plain).actions, PLAYBOOK), 'created (first install)');
  assert.ok(PLAYBOOK in manifestOf(plain));
});

test('PB-08 a guide\'s first install happens before anything is refreshed, so one that cannot happen leaves nothing refreshed but unrecorded', () => {
  // the state review round 6 named: an older, unmodified, LISTED prototype-walk guide, an older listed runbook,
  // and no playbook guide — the existing files are writable, the new one cannot be created
  const root = tmp();
  init.scaffold(root, ['claude']);
  fs.rmSync(path.join(root, PLAYBOOK));
  const rb = path.join(root, 'apriori', 'runbook.md'), walk = path.join(root, WALK);
  fs.writeFileSync(rb, '> `runbook-version: 6.0`\n\nan older runbook the tool wrote\n');
  fs.writeFileSync(walk, 'an older edition of the prototype-walk guide the tool wrote\n');
  const files = manifestOf(root); delete files[PLAYBOOK]; files['apriori/runbook.md'] = sha(rb); files[WALK] = sha(walk);
  managed.writeManifest(root, files);
  const before = { rb: fs.readFileSync(rb, 'utf8'), walk: fs.readFileSync(walk, 'utf8'), mf: fs.readFileSync(path.join(root, 'apriori', 'managed.json'), 'utf8') };
  // the run throws, as a failed create always has — before the listed guide or the runbook was rewritten
  assert.throws(() => update.run(root, { guideSrcs: { [PLAYBOOK]: path.join(tmp(), 'missing-package-copy.md') } }), /ENOENT/);
  assert.strictEqual(fs.readFileSync(walk, 'utf8'), before.walk, 'the listed guide was not refreshed by the failed run');
  assert.strictEqual(fs.readFileSync(rb, 'utf8'), before.rb, 'the runbook was not refreshed by the failed run');
  assert.strictEqual(fs.readFileSync(path.join(root, 'apriori', 'managed.json'), 'utf8'), before.mf);
  assert.strictEqual(manifestOf(root)[WALK], sha(walk), 'the guide\'s bytes still match its entry');
  assert.ok(!fs.existsSync(path.join(root, PLAYBOOK)));
  // the retry, once the cause is gone: every file is still the tool's own — refreshed, never "locally modified"
  const retry = update.run(root);
  assert.strictEqual(actionOf(retry.actions, 'apriori/runbook.md'), 'updated');
  if (LOCATABLE) {
    assert.strictEqual(actionOf(retry.actions, WALK), 'updated');
    assert.strictEqual(fs.readFileSync(walk, 'utf8'), PKG_WALK);
    assert.strictEqual(manifestOf(root)[WALK], shaText(PKG_WALK));
  } else assert.match(actionOf(retry.actions, WALK), HELD);
  assert.strictEqual(actionOf(retry.actions, PLAYBOOK), 'created (first install)');
  assert.strictEqual(manifestOf(root)[PLAYBOOK], shaText(PKG_PLAYBOOK));
  assert.strictEqual(manifestOf(root)['apriori/runbook.md'], sha(rb));
  assert.strictEqual(fs.readFileSync(rb, 'utf8'), read('RUNBOOK.md'));
  // the report keeps its order — the runbook, then the guides — whichever was done first
  const order = update.run(root).actions.map((a) => a.file);
  assert.deepStrictEqual(order.slice(0, 3), ['apriori/runbook.md', WALK, PLAYBOOK]);
  // a first install in a dry run still writes nothing and is reported in the same place
  const dry = tmp(); init.scaffold(dry, ['claude']); fs.rmSync(path.join(dry, PLAYBOOK));
  const df = manifestOf(dry); delete df[PLAYBOOK]; managed.writeManifest(dry, df);
  const dr = update.run(dry, { dryRun: true });
  assert.deepStrictEqual(dr.actions.map((a) => a.file).slice(0, 3), ['apriori/runbook.md', WALK, PLAYBOOK]);
  assert.strictEqual(actionOf(dr.actions, PLAYBOOK), 'created (first install)');
  assert.ok(!fs.existsSync(path.join(dry, PLAYBOOK)));
});

test('PB-09 init keeps each created file\'s digest for the run: recording the second guide never re-reads the first', () => {
  // an existing project whose two guides are gone and unlisted: init recreates both, one record pass each
  const root = tmp();
  init.scaffold(root, ['claude']);
  fs.rmSync(path.join(root, WALK)); fs.rmSync(path.join(root, PLAYBOOK));
  const files = manifestOf(root); delete files[WALK]; delete files[PLAYBOOK];
  managed.writeManifest(root, files);
  // the prototype-walk guide is edited right after ITS record, before the playbook guide is created and recorded
  const realWrite = managed.writeManifest;
  let tampered = false;
  managed.writeManifest = (r, f, o) => {
    realWrite(r, f, o);
    if (!tampered && f[WALK] && !f[PLAYBOOK]) { tampered = true; fs.appendFileSync(path.join(r, WALK), '\nedited while init was still running\n'); }
  };
  let res;
  try { res = init.scaffold(root, ['claude']); } finally { managed.writeManifest = realWrite; }
  assert.ok(tampered, 'the edit was injected between the two records');
  assert.strictEqual(actionOf(res.actions, WALK), 'created');
  assert.strictEqual(actionOf(res.actions, PLAYBOOK), 'created');
  assert.strictEqual(manifestOf(root)[WALK], shaText(PKG_WALK), 'the first guide\'s entry is still the digest read when it was recorded');
  assert.strictEqual(manifestOf(root)[PLAYBOOK], shaText(PKG_PLAYBOOK));
  // so update protects the edit as a local modification instead of overwriting it
  const after = update.run(root);
  assert.match(actionOf(after.actions, WALK), /^modified \(skipped — locally modified/);
  assert.ok(fs.readFileSync(path.join(root, WALK), 'utf8').endsWith('\nedited while init was still running\n'), 'the edit is never overwritten');
});
