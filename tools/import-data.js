/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
'use strict';
/**
 * import-data.js  -  Excel  ->  Firebase (Authentication + Firestore)
 *
 *   node import-data.js [--dry-run] [--data <folder>] [--key <serviceAccount.json>] [--prune] [--reset-passwords] [--yes]
 *
 * What it does for every student found in the workbooks:
 *   1. Creates / updates a Firebase Auth user   (email = <username>@students.svp-abodordaa.app, password = Excel password)
 *   2. Writes   students/{uid}   -> profile + all marks (months, term 1, term 2)
 *   3. Writes   usernames/{username} -> {uid}   (not readable by clients; for admin tooling)
 *   4. Writes   meta/school      -> school info (publicly readable)
 * Passwords are hashed by Firebase Auth. They are NEVER stored in Firestore.
 * Existing students keep their current password (they can change it on the site); new students get the Excel password.
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { parseWorkbook } = require('./lib/parseWorkbook');

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i > -1 && args[i + 1] ? args[i + 1] : d; };

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.resolve(opt('data', path.join(ROOT, 'data')));
const KEY_FILE = path.resolve(opt('key', path.join(__dirname, 'serviceAccountKey.json')));
const EMAIL_DOMAIN = 'students.svp-abodordaa.app';           // must match public/js/config.js
const DRY = flag('dry-run');

const c = { g: (s) => `\x1b[32m${s}\x1b[0m`, r: (s) => `\x1b[31m${s}\x1b[0m`, y: (s) => `\x1b[33m${s}\x1b[0m`, b: (s) => `\x1b[36m${s}\x1b[0m`, d: (s) => `\x1b[2m${s}\x1b[0m` };
const emailFor = (u) => `${u.trim().toLowerCase()}@${EMAIL_DOMAIN}`;
const ask = (q) => new Promise((res) => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); res(a.trim()); }); });

async function pool(items, size, fn) {
  let i = 0, done = 0;
  const workers = Array.from({ length: size }, async () => {
    while (i < items.length) { const idx = i++; await fn(items[idx], idx); done++; }
  });
  await Promise.all(workers);
  return done;
}

(async () => {
  console.log(c.b('\n=== SVP Abo El-Dardaa - Marks import ===\n'));
  if (!fs.existsSync(DATA_DIR)) { console.error(c.r(`Data folder not found: ${DATA_DIR}`)); process.exit(1); }
  const files = fs.readdirSync(DATA_DIR).filter((f) => /\.xlsx$/i.test(f) && !f.startsWith('~$'));
  if (!files.length) { console.error(c.r('No .xlsx files in ' + DATA_DIR)); process.exit(1); }

  // ---------- 1. parse ----------
  const students = new Map(); let info = {}; const warnings = [];
  for (const f of files) {
    process.stdout.write(`Reading ${f} ... `);
    const r = await parseWorkbook(path.join(DATA_DIR, f));
    console.log(c.g(`${r.students.size} students`));
    warnings.push(...r.warnings);
    if (Object.keys(r.info).length) info = r.info;
    for (const [u, rec] of r.students) {
      if (students.has(u)) {
        const prev = students.get(u);
        if (prev.stage !== rec.stage || prev.grade !== rec.grade) { warnings.push(`DUPLICATE username "${u}" in different grades/files - second one skipped`); continue; }
        Object.assign(prev.periods, rec.periods);
      } else students.set(u, rec);
    }
  }

  // ---------- 2. validate ----------
  const errors = [];
  const emails = new Map();
  for (const s of students.values()) {
    if (!s.password || s.password.length < 6) errors.push(`${s.username}: password missing or shorter than 6 characters (Firebase minimum)`);
    if (!/^[A-Za-z0-9._-]+$/.test(s.username)) errors.push(`${s.username}: username may only contain letters, digits, dot, dash, underscore`);
    if (!Object.keys(s.periods).length) errors.push(`${s.username}: no marks found`);
    const em = emailFor(s.username);
    if (emails.has(em)) errors.push(`${s.username}: collides with ${emails.get(em)} (usernames are case-insensitive)`);
    emails.set(em, s.username);
  }
  const bad = new Set(errors.map((e) => e.split(':')[0]));

  const by = {};
  for (const s of students.values()) { const k = `${s.stage} ${s.grade}`; by[k] = (by[k] || 0) + 1; }
  console.log('\n' + c.b('Summary'));
  Object.entries(by).forEach(([k, n]) => console.log(`  ${k.padEnd(16)} ${n} students`));
  console.log(`  ${'TOTAL'.padEnd(16)} ${students.size} students`);
  if (warnings.length) { console.log('\n' + c.y(`Warnings (${warnings.length})`)); [...new Set(warnings)].forEach((w) => console.log('  ! ' + w)); }
  if (errors.length) { console.log('\n' + c.r(`Errors (${errors.length}) - these students will be skipped`)); errors.forEach((e) => console.log('  x ' + e)); }

  const good = [...students.values()].filter((s) => !bad.has(s.username));

  if (DRY) {
    const outDir = path.join(__dirname, 'output'); fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'preview.json'), JSON.stringify({ info, students: good.map(({ password, ...r }) => r) }, null, 2));
    console.log('\n' + c.g(`Dry run OK - preview written to tools/output/preview.json (nothing was sent to Firebase).`));
    return;
  }

  // ---------- 3. connect ----------
  if (!fs.existsSync(KEY_FILE)) {
    console.error(c.r(`\nService-account key not found:\n  ${KEY_FILE}\n`) +
      'Firebase Console > Project settings > Service accounts > "Generate new private key"\nSave the file as tools/serviceAccountKey.json');
    process.exit(1);
  }
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.cert(require(KEY_FILE)) });
  const auth = admin.auth(); const db = admin.firestore();
  const projectId = require(KEY_FILE).project_id;

  if (!flag('yes')) {
    const a = await ask(`\nImport ${good.length} students into project "${projectId}"? Existing students are updated. (y/N) `);
    if (!/^y/i.test(a)) { console.log('Cancelled.'); return; }
  }

  // ---------- 4. write ----------
  const t0 = Date.now(); let created = 0, updated = 0, failed = 0; const uidByUser = new Map();
  console.log('\nCreating accounts + writing marks ...');
  await pool(good, 8, async (s, i) => {
    const email = emailFor(s.username);
    try {
      let user;
      try {
        user = await auth.getUserByEmail(email);
        // Existing accounts keep the password the student may have changed. Use --reset-passwords to force the Excel value.
        user = await auth.updateUser(user.uid, { displayName: s.nameEn || s.username, disabled: false, ...(flag('reset-passwords') ? { password: s.password } : {}) });
        updated++;
      } catch (e) {
        if (e.code !== 'auth/user-not-found') throw e;
        user = await auth.createUser({ email, password: s.password, displayName: s.nameEn || s.username, emailVerified: true });
        created++;
      }
      uidByUser.set(s.username, user.uid);
      const { password, ...profile } = s;                       // never store the password in Firestore
      await db.collection('students').doc(user.uid).set({
        ...profile, username: s.username, updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await db.collection('usernames').doc(s.username.toLowerCase()).set({ uid: user.uid });
    } catch (e) {
      failed++; console.error(c.r(`  x ${s.username}: ${e.message}`));
    }
    if ((i + 1) % 10 === 0 || i + 1 === good.length) process.stdout.write(`\r  ${i + 1}/${good.length}`);
  });
  console.log('');
  await db.collection('meta').doc('school').set({ ...info, updatedAt: admin.firestore.FieldValue.serverTimestamp(), studentCount: good.length });

  // ---------- 5. optional prune ----------
  if (flag('prune')) {
    const keep = new Set(uidByUser.values()); let removed = 0;
    const snap = await db.collection('students').get();
    for (const d of snap.docs) if (!keep.has(d.id)) { await d.ref.delete(); await auth.deleteUser(d.id).catch(() => {}); removed++; }
    console.log(c.y(`Pruned ${removed} students not present in the Excel files.`));
  }

  console.log('\n' + c.g(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s  -  created ${created}, updated ${updated}, failed ${failed}`));
  process.exit(failed ? 2 : 0);
})().catch((e) => { console.error(c.r('\nFatal: ' + (e.stack || e.message))); process.exit(1); });
