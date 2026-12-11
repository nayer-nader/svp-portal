/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
'use strict';
/**
 * admin-cli.js  -  staff & password management (uses the Firebase Admin SDK)
 *   node admin-cli.js make-admin    <email> <password>     create/upgrade a staff account (can open admin.html)
 *   node admin-cli.js revoke-admin  <email>                remove staff rights
 *   node admin-cli.js list-admins
 *   node admin-cli.js reset-password <username> <newPassword>   e.g. a student who forgot a changed password
 */
const fs = require('fs'), path = require('path');
const KEY = path.join(__dirname, 'serviceAccountKey.json');
const DOMAIN = 'students.svp-abodordaa.app';
const [cmd, a, b] = process.argv.slice(2);

const die = (m) => { console.error('\n  ' + m + '\n'); process.exit(1); };
if (!cmd) die('Usage: node admin-cli.js <make-admin|revoke-admin|list-admins|reset-password> ...');
if (!fs.existsSync(KEY)) die('Missing tools/serviceAccountKey.json (Firebase Console > Project settings > Service accounts > Generate new private key).');
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(require(KEY)) });
const auth = admin.auth();

(async () => {
  if (cmd === 'make-admin') {
    if (!a || !a.includes('@') || !b || b.length < 8) die('Need a real e-mail and a password of 8+ characters.');
    let u; try { u = await auth.getUserByEmail(a); await auth.updateUser(u.uid, { password: b }); }
    catch (e) { if (e.code !== 'auth/user-not-found') throw e; u = await auth.createUser({ email: a, password: b, emailVerified: true, displayName: 'SVP Staff' }); }
    await auth.setCustomUserClaims(u.uid, { admin: true });
    console.log(`\n  OK - ${a} is now a staff account. Sign in on the website with that e-mail (it opens the school overview).\n`);
  } else if (cmd === 'revoke-admin') {
    if (!a) die('Need the e-mail.'); const u = await auth.getUserByEmail(a); await auth.setCustomUserClaims(u.uid, { admin: false });
    console.log(`\n  OK - ${a} is no longer staff (effective at their next sign-in).\n`);
  } else if (cmd === 'list-admins') {
    let n = 0, token; do { const r = await auth.listUsers(1000, token); r.users.filter((u) => u.customClaims?.admin).forEach((u) => { console.log('  ' + u.email); n++; }); token = r.pageToken; } while (token);
    console.log(`\n  ${n} staff account(s).\n`);
  } else if (cmd === 'reset-password') {
    if (!a || !b || b.length < 6) die('Need a user name and a new password of 6+ characters.');
    const u = await auth.getUserByEmail(`${a.trim().toLowerCase()}@${DOMAIN}`); await auth.updateUser(u.uid, { password: b });
    console.log(`\n  OK - password of ${a} was reset.\n`);
  } else die('Unknown command: ' + cmd);
})().catch((e) => die('Failed: ' + (e.code === 'auth/user-not-found' ? 'no such account.' : e.message)));
