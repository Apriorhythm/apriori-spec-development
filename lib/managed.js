'use strict';
/*
 * managed.json — the record of which scaffolded files the tool owns, and the exact
 * bytes it last wrote there (sha256). init records what it CREATES; update refreshes
 * only what the manifest proves is tool-owned AND unmodified. Zero deps.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { containsFuturePath } = require('./archive-merge');

const MANIFEST_REL = 'apriori/managed.json';

// The guides the runbook names (§4 Ground: read prototype-walk.md before a prototype walk; §4 Review &
// Deliver: read playbook.md before a requirement playbook). Each is tool-owned like the runbook — one
// exact file, never the directory around it (prototype-walk-guide, playbook-guide). GUIDE_REL /
// GUIDE_SRC / GUIDE_GENERATIONS stay the prototype-walk guide's, the first entry of GUIDES.
const GUIDE_REL = 'apriori/guides/prototype-walk.md';
const GUIDE_SRC = path.join(__dirname, '..', 'guides', 'prototype-walk.md');
const PLAYBOOK_REL = 'apriori/guides/playbook.md';
const PLAYBOOK_SRC = path.join(__dirname, '..', 'guides', 'playbook.md');

// sha256 of every shipped generation, **indexed by template id**, newest first.
// APPEND when a template changes — UP-11 hashes each live template and asserts membership
// in ITS OWN table. Cross-template content must never be adopted (MC-04).
const TEMPLATE_GENERATIONS = {
  // S2 P3: the discuss shell ships its own table — a body that is a legal generation of a
  // DIFFERENT template stays unmanaged in either direction (MC-04).
  discuss: [
    'sha256:2f6680fb48beab9a9384c9f9f1cad26e15024ce15d44767397ca9d76e33313a5',   // S2 P3: /apriori-discuss thin shell, first generation
    'sha256:5187d8853422d78e2120578e3c5b573abf748db508390ddd328f6305e8d8eb75',   // S2 A≥1 fix: a scope stated in the request is an approval already held
    'sha256:ee004fb3179df3c5ea75e622342c43f54e32854b638a58a81691e591cb48589d',   // discuss-save-fidelity: a save is a faithful record of the discussion, nothing more
    'sha256:81de0ca483c5c5fd103c479027eea6d1d431379fdce3d010353745d800c8d317',   // discuss-save-inference: only as far as they said it; silence is not a decision; write once settled
    'sha256:bc5b641e632097b7ae50449e6bd6f273a45800eda630a390e4b1b3c60505b38d',   // source-intake: the shell points at saving from a document discussed elsewhere
  ],
  apriori: [
    'sha256:b4c8398b0f75fa8c954fc3df06775f9ad5152e400c68d9c9bc37b1e94cb2c3d2',   // S2 P0: R1's five, stalled-review class restored
    'sha256:b3306395331a075448d0715f8904354436cec2f91af393a1ea0da0e2bc43423d',   // 6.2 intent-first routing
    'sha256:26a0aa9eef6681288c8ddda55d5261761591d3627af1f58216ce82ac556be406',   // 6.2 open-item stop
    'sha256:26ede9b6f095e03b58b88e83bff1ec706aa5d1ca362ead1dec8bb336518fe04f',   // 6.0 status-first JIT
    'sha256:ce21ebe7635eccf468614b2e0dfe6196bc390383f76322a46ad4554dcf12b9a2',   // 6.0 minimal-context
    'sha256:f4555198e6a1f3d5054f8b976fd317293e20d6bed519f6737b5cea4aea8b704d',   // 6.0 four-decisions
    'sha256:4ada03a2b8a9d6b86fd610e0f4363c31dcea2ba2460d6e96e1231004e4a9c8a0',   // 3.0 front-door
    'sha256:1dfa5eece0f3c109aae765aa52ffb89f59c0f0f3b494f9430148ac6baeeab046',   // pre-front-door
    'sha256:d4cbe8f2366643ba3df930d7b09cf14b75a57007a4698b2e0fd7b0504c8b8fae',   // S2 G: delegation routing and triggered reading
    'sha256:ae5d6b8b9c320a218b96bf0b2ab9a1ad1d855e7aa0445ff0f3bb19ef10e946bf',   // review-round-limit: the R1 stop class names the limit, not round 2
    'sha256:97e1b5ae5856027d07c503e6cf1cfc87159c9658c2d38e5fbf8b16334e42b641',   // source-intake: a design concluded elsewhere identifies the work
    'sha256:4652f44145b10265b9a455173793f89b5c383eddc00501dea16e3fe6f2faeaa1',   // limit-ruling: R1's third stop is a family past its one automatic re-review
  ],
};

// exact bytes, never line-ending-normalized — we hash what we wrote
function hashBytes(buf) { return 'sha256:' + crypto.createHash('sha256').update(buf).digest('hex'); }
function hashFile(p) { return hashBytes(fs.readFileSync(p)); }

// the only paths update may ever refresh: the runbook + each tool's command file
function allowedTargets(tools) {
  const set = new Set(['apriori/runbook.md', GUIDE_REL, PLAYBOOK_REL]);
  for (const k of Object.keys(tools)) for (const rel of Object.values(tools[k].commands || {})) set.add(rel);
  return set;
}

const HASH_RE = /^sha256:[0-9a-f]{64}$/;

// → { files } | null (absent). Throws 'managed.json: <defect>' on anything untrustworthy —
// hygiene runs on READ, so init and update both fail closed before touching any target.
// The manifest's own path, judged as it stands before it is read or written (playbook-guide review
// CR-01): a symlink there — dangling or not, wherever it points — is not followed, a non-file is not
// read as one, a file with another hard link is not rewritten in place, and the path must resolve
// inside the project. lstat, so a dangling link is not "absent". What this is NOT: a guard against the
// path being swapped while the command runs — that belongs to the install-safety follow-up.
function manifestFile(root) {
  const p = path.join(root, MANIFEST_REL);
  let st = null;
  try { st = fs.lstatSync(p); }
  catch (e) { if (e.code !== 'ENOENT' && e.code !== 'ENOTDIR') throw new Error(`managed.json: ${MANIFEST_REL} cannot be examined (${e.code || e.message})`); }
  if (st && st.isSymbolicLink()) throw new Error(`managed.json: ${MANIFEST_REL} is a symlink — the manifest is never read or written through a link (remove it and rerun)`);
  if (st && !st.isFile()) throw new Error(`managed.json: ${MANIFEST_REL} is not a regular file`);
  if (st && st.nlink > 1) throw new Error(`managed.json: ${MANIFEST_REL} has another hard link — rewriting it would change that other name too (make it a file of its own and rerun)`);
  if (!containsFuturePath(root, p)) throw new Error(`managed.json: ${MANIFEST_REL} escapes the project root`);
  return { p, present: !!st };
}

function readManifest(root, tools) {
  const { p, present } = manifestFile(root);
  if (!present) return null;
  let raw;
  try { raw = fs.readFileSync(p, 'utf8'); }
  catch (e) { throw new Error(`managed.json: unreadable (${e.message})`); }
  let doc;
  try { doc = JSON.parse(raw); }
  catch (e) { throw new Error(`managed.json: invalid JSON (${e.message})`); }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('managed.json: not an object');
  if (doc.version !== 1) throw new Error(`managed.json: unsupported version ${JSON.stringify(doc.version)} (expected 1)`);
  if (!doc.files || typeof doc.files !== 'object' || Array.isArray(doc.files)) throw new Error('managed.json: missing files object');
  const allowed = allowedTargets(tools);
  for (const [rel, hash] of Object.entries(doc.files)) {
    if (rel.includes('\\')) throw new Error(`managed.json: non-canonical key '${rel}' (keys use forward slashes)`);
    if (path.isAbsolute(rel) || /^[a-zA-Z]:/.test(rel)) throw new Error(`managed.json: absolute path entry '${rel}'`);
    if (rel.split('/').includes('..')) throw new Error(`managed.json: path escape in entry '${rel}'`);
    if (!allowed.has(rel)) throw new Error(`managed.json: '${rel}' is not a refresh target`);
    if (typeof hash !== 'string' || !HASH_RE.test(hash)) throw new Error(`managed.json: malformed hash for '${rel}'`);
  }
  // `adoptPending: true` — the project is mid-migration from before managed.json: update still owes
  // it the one adoption pass on proof (init-premanifest-adoption). Absent = false; anything else is
  // untrustworthy like every other defect here.
  if (Object.prototype.hasOwnProperty.call(doc, 'adoptPending') && typeof doc.adoptPending !== 'boolean')
    throw new Error(`managed.json: adoptPending must be true or false, not ${JSON.stringify(doc.adoptPending)}`);
  return { files: { ...doc.files }, adoptPending: doc.adoptPending === true };
}

// opts.adoptPending keeps the mid-migration mark; every writer that is not the adoption pass
// itself must pass it through, or the pass the project is owed is silently lost
function writeManifest(root, files, opts = {}) {
  const sorted = {};
  for (const k of Object.keys(files).sort()) sorted[k] = files[k];
  const { p } = manifestFile(root);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const doc = { version: 1, files: sorted };
  if (opts.adoptPending) doc.adoptPending = true;
  fs.writeFileSync(p, JSON.stringify(doc, null, 2) + '\n');
}

// containment before ANY read or hash: an existing target must realpath-resolve inside
// the project; a missing one is judged by its nearest existing ancestor (containsFuturePath).
// An escaping path is a hygiene error, never classified modified/up-to-date.
function assertContained(root, rel) {
  const abs = path.join(root, rel);
  if (!containsFuturePath(root, abs)) throw new Error(`managed.json: '${rel}' escapes the project root`);
}

// First install of the guide (init, and update on a project that never had it). Never overwrites,
// never follows a path out of the project, never writes through something that is not a plain
// directory/file → 'created' | 'skipped' | '<reason> (skipped — …)'. The caller records 'created'.
// What sits at the guide's path or at apriori/guides that the tool must not hash or write through:
// an escape, a symlink (dangling or not), a directory or another non-file at the path, or anything
// but a plain directory at apriori/guides → { head, why, cure }; null when the path is clear or a
// plain file. lstat throughout — a symlink is never followed. doctor reads the same judgment.
function guideBlock(root, rel = GUIDE_REL) {
  const abs = path.join(root, rel);
  if (!containsFuturePath(root, abs)) return { head: 'escapes the project root', why: `${rel} must resolve inside the project`, cure: null };
  let dir = null;
  try { dir = fs.lstatSync(path.dirname(abs)); } catch { /* absent */ }
  if (dir && !dir.isDirectory()) return { head: 'not a regular file', why: 'something other than a plain directory sits at apriori/guides', cure: 'move it and rerun' };
  let st = null;
  try { st = fs.lstatSync(abs); } catch { /* absent */ }
  if (st && !st.isFile()) return { head: 'not a regular file', why: `${st.isSymbolicLink() ? 'a symlink' : 'a directory or other non-file'} sits at ${rel}`, cure: 'move it and rerun' };
  return null;
}

function guideObstruction(root, rel = GUIDE_REL) {
  const b = guideBlock(root, rel);
  return b && `${b.head} (skipped — ${b.why}${b.cure ? '; ' + b.cure : ''})`;
}

// Every shipped edition of the guide, newest first — the proof update adopts an unlisted guide on
// (an install that failed before its record). APPEND when guides/prototype-walk.md changes; PW-02
// asserts the live guide is listed.
const GUIDE_GENERATIONS = [
  'sha256:b17597d3c381b8aba89a2eff4c28b0c269ac32392755be896fccbb3a24e17fc0',   // check-recipe-revision: the requirement-level successor before test, carrying ids and naming its version
  'sha256:e2794aa421cd2fc6d1ffe536c32556995be7f13b4205949265e5f4227f078e51',   // batch-review-fixes: owner decisions first; a walk before any change
  'sha256:3d4e6dce8590ddb1207099e9a6ba1f70f61e28d46a10ec027773c59038f2b968',   // requirement-check-recipe: the requirement-directory successor
  'sha256:551c6686be36479d352ca3b364bd05dcdbda00b8ae40966bd50367f7c38255a7',   // prototype-walk-guide: first edition
];

// Every shipped edition of the playbook guide, newest first — same role as GUIDE_GENERATIONS. APPEND
// when guides/playbook.md changes; PB-02 asserts the live guide is listed.
const PLAYBOOK_GENERATIONS = [
  'sha256:c9c3fa5b37136b7d38ccc1514a5703382b7dfb8e5fc40d41866cdf47efa44905',   // playbook-guide: first edition
];

// Every guide the tool installs and manages, in the order init and update report them.
const GUIDES = [
  { rel: GUIDE_REL, src: GUIDE_SRC, generations: GUIDE_GENERATIONS },
  { rel: PLAYBOOK_REL, src: PLAYBOOK_SRC, generations: PLAYBOOK_GENERATIONS },
];

// One look at a regular file that never follows a symlink at its last component: { bytes, st }, or
// null when what is there now is a symlink, a directory or another non-file, nothing, or a file outside
// the project. The guide's ownership judgment (hash, edition) and its rewrite both use what THIS look saw.
const NOFOLLOW = fs.constants.O_NOFOLLOW || 0;
// O_NOFOLLOW guards the last component only: a parent directory swapped for a symlink after the
// obstruction check would still lead the open outside. So containment is judged on the opened
// descriptor itself: where it really is (/proc/self/fd) → that real path, or null when the platform
// cannot say (no /proc: macOS, Windows, a container without it).
function fdLocation(fd) {
  try { return fs.readlinkSync(`/proc/self/fd/${fd}`); } catch { return null; }
}
function inside(root, real) {
  let realRoot;
  try { realRoot = fs.realpathSync(root); } catch { return false; }
  return real !== realRoot && (real + path.sep).startsWith(realRoot + path.sep);
}

// Reading only JUDGES (hash, edition) and never writes, so where the descriptor cannot be located it
// falls back to the path's realpath right after the open and says so (`located: false`); every write
// goes through writePlain, and adoption — which records ownership on what was read — wants it located.
function readPlain(root, abs) {
  let fd;
  try { fd = fs.openSync(abs, fs.constants.O_RDONLY | NOFOLLOW); }
  catch (e) { if (['ELOOP', 'ENOENT', 'EISDIR', 'ENOTDIR'].includes(e.code)) return null; throw e; }
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) return null;
    let real = fdLocation(fd);
    const located = real !== null;                // whether a rewrite here could be confirmed (writePlain)
    if (!located) { try { real = fs.realpathSync(abs); } catch { return null; } }
    return inside(root, real) ? { bytes: fs.readFileSync(fd), st, located } : null;
  } finally { fs.closeSync(fd); }
}

// Rewrite the file readPlain saw, in place, only when all of it holds: opened without following a
// symlink at the last component; the same device and inode; no other hard link (one would carry the
// rewrite to a name elsewhere); and inside the project judged on the descriptor itself. Where the
// descriptor cannot be located it fails CLOSED — a pathname check cannot bind to the opened file —
// and nothing is written. → 'written' | 'changed' (replaced or redirected) | 'linked' | 'unconfirmed'.
function writePlain(root, abs, buf, seen) {
  let fd;
  try { fd = fs.openSync(abs, fs.constants.O_WRONLY | NOFOLLOW); }
  catch (e) { if (['ELOOP', 'ENOENT', 'EISDIR', 'ENOTDIR'].includes(e.code)) return 'changed'; throw e; }
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.dev !== seen.st.dev || st.ino !== seen.st.ino) return 'changed';
    if (st.nlink !== 1) return 'linked';
    const real = fdLocation(fd);
    if (real === null) return 'unconfirmed';
    if (!inside(root, real)) return 'changed';
    fs.ftruncateSync(fd, 0);
    for (let off = 0; off < buf.length;) off += fs.writeSync(fd, buf, off, buf.length - off, off);
    return 'written';
  } finally { fs.closeSync(fd); }
}

function installGuide(root, dryRun, guide = GUIDES[0]) {
  const ob = guideObstruction(root, guide.rel);
  if (ob) return ob;
  const abs = path.join(root, guide.rel);
  if (fs.existsSync(abs)) return 'skipped';
  if (dryRun) return 'created';
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  // exclusive create: whatever appeared at the path after the checks above — a file, a symlink,
  // dangling or not — makes this fail with EEXIST; it is never followed and never overwritten.
  // Residual, stated: apriori/guides itself swapped for a symlink out of the project between the
  // checks and this call can still receive a NEW file there (never an overwrite) — Node has no
  // openat, and whoever can swap directories inside the project already controls its tree.
  try { fs.writeFileSync(abs, fs.readFileSync(guide.src), { flag: 'wx' }); }
  catch (e) {
    if (e.code === 'EEXIST') return `changed during install (skipped — something appeared at ${guide.rel} after the checks; left alone, rerun to judge it)`;
    throw e;
  }
  return 'created';
}

module.exports = { TEMPLATE_GENERATIONS, allowedTargets, hashBytes, hashFile,
  readManifest, writeManifest, assertContained, GUIDE_REL, GUIDE_SRC, GUIDE_GENERATIONS, PLAYBOOK_REL, PLAYBOOK_SRC, PLAYBOOK_GENERATIONS, GUIDES, guideBlock, guideObstruction, installGuide, readPlain, writePlain };
