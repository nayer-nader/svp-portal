<!-- Nayer Nader was coding here - SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader -->
# HANDOFF - continue this project in a new Claude chat

Paste this whole file into the new chat together with `svp-portal.zip` (upload it), then say:
"Continue from HANDOFF.md".

## Goal
Firebase-backed school website (Saint Vincent de Paul School, Abo El-Dardaa, Alexandria): student login -> marks dashboard.
Firebase project id `svpabodordaa` (config already in `public/js/config.js`). Owner is not a developer: wants .bat files and complete files.

## Architecture (all done and tested with a mocked Firebase SDK)
* Auth: Firebase Email/Password. Student user name -> `<username lower>@students.svp-abodordaa.app`.
* Firestore: `students/{uid}` = profile + `periods{month1..4,term1,term2}` -> `{subjects:[{key,label,fields}],totals,extras}`;
  `meta/school`; `usernames/{u}` (admin only). Rules: student can `get` only own doc.
* Import: `tools/import-data.js` (+ `lib/parseWorkbook.js`) reads `data/*.xlsx` generically (flattens merged multi-row headers). `--dry-run` verified on all 3 workbooks: 44 students, no errors.
* Front-end: static HTML/CSS/ES-modules, Firebase CDN v10.14.1. `i18n.js` EN/AR + RTL, theme toggle, `dashboard.js` (rings, subject cards, SVG trend, heat-map, confetti, idle logout 15 min, print CSS).

## Status
DONE: parser, importer, 3 .bat files, rules, hosting config, login page (pen-flourish animation, lockout after 5 fails),
dashboard, 404, README. UI verified in headless Chromium (EN dark/light, AR RTL, Prep 3 + Primary 4).
NOT DONE / not testable by me: a real run against live Firebase (no network in sandbox) - the user must follow README steps.

## Progress log
* v1.0: parser, importer, site, rules. User ran the import successfully (44 students; Auth + Firestore `students`, `usernames`, `meta` verified in console).
* v1.1: insights, radar, deltas, password change, PWA (manifest + sw.js), importer keeps changed passwords (`--reset-passwords` to force), tests (`npm test`, 6 pass).
* Pending for the user: publish `firestore.rules` (Console > Firestore > Rules > Publish, or deploy.bat); then test login on localhost:5000; then deploy.bat.
* SECURITY: the user pasted `serviceAccountKey.json` into a chat. Advise deleting that key in Firebase Console (Project settings > Service accounts > Manage service account permissions > Keys) and generating a new one only when importing again.

* v1.2 (by Nayer Nader): staff console (`admin.html`, custom claim `admin`, rules updated), `admin-cli.js` + `admin-tools.bat`, shared `marks.js`,
  print header/signature lines, author fingerprint in EVERY code file (`tools/stamp.js`; run `npm run stamp` after adding files; console banner via `brand.js`, `humans.txt`, meta author),
  7 tests pass, UI verified with mocked Firebase (student + admin + CSV + print).
* OWNER'S RULE: every code file must contain the line "Nayer Nader was coding here" - always run `node tools/stamp.js` before delivering a zip.

* v2.0: Smart Chart (`drawSmart()` in dashboard.js: lines + average + tooltip + chips + radar inset, keyboard + click-to-switch period), sparklines, sortable cards,
  level chip, count-up numbers, cursor spotlight (`fx.js`), Caps-Lock hint, admin distribution bar. Old trend/heatmap code removed.

* v2.1: dashboard order = stats -> subject cards (marks) -> smart insights -> Smart Chart. Certificates: `report.html` + `js/report.js` + `css/report.css`
  (A4, bilingual, stars from `public/assets/stars/*` extracted from the Access files, auto-fit `tight`/`tighter`, bulk class printing via ?stage=&grade=&cls=&kind=, single via ?uid=).
  Access files contain only the Egyptian report-card TABLES (dummy data, e.g. SitN, Secret_no, W/T marks, Eval_1..4, SuperSt_*, Abs_no_*) and 5 star images; the Access REPORT layouts cannot be read outside Access, so the certificate is a new design built from that content.
  Verified: 11 students -> 11-page PDF, no overflow on any grade/kind.

* v2.2: importer reads optional profile columns (EXTRA map in parseWorkbook.js: birthDate, gender, nationality, religion, seatNo, absences, teacherComment); certificate shows them;
  `tools/make-template.js` + `make-template.bat` (templates/ folder, never imported); report fit levels tight/tighter/tightest; 8 tests pass (incl. template round-trip).

* v3.0: trilingual UI (dict.en/fr/ar in i18n.js, 216 keys each, parity checked; `mountLangSwitch()`), website print button + dashboard print CSS removed (only report.html prints),
  certificate rewritten (`report.js`: card language en|fr (+Arabic) or ar-only via `?cl=` / `#cl` select, `tl(lang,key)` helper, stamp, ref code, pb bars, strict auto-fit tight/tighter/tightest),
  BUGFIX: the optional profile header `Religion` swallowed the real Religion SUBJECT column - profile header is now `Student religion`; regression test added (8 tests).
  OWNER NOTE: the report card is the only printable thing; do not re-add website printing.

* v3.1: GitHub Pages ready: relative paths (sw.js, manifest, 404), `.nojekyll`, `.github/workflows/pages.yml` (publishes public/ only) + `ci.yml` (tests + stamp check), stronger `.gitignore`, `deploy-rules.bat`, `docs/GITHUB.md`.
  Verified under a /svp-portal/ sub-path (sign-in, SW scope, manifest, report). Firebase Hosting + deploy.bat still work as an alternative.

* v3.2: root `index.html` (redirect to public/index.html) + root `.nojekyll` so GitHub Pages in "Deploy from a branch" mode opens the app instead of README.
  User's live address: https://nayer-nader.github.io/svp-portal (add nayer-nader.github.io to Firebase Authorized domains).

* v4.0: visual upgrade (CSS appended in style.css under "v4.0"): dark theme is now the default, dotted ambient grid, animated gradient border on the login card + feature chips (feat1-3 in all 3 languages),
  hero with concentric rings, subject icon badges (pi / Aa / Arabic letter / SVG icons in dashboard.js `subjIcon`), stat-card icons, staggered entrance animations, wider subject cards (minmax 290px). No logic changed.
  NOTE: the sandbox working folder was reset once; the project was restored from the delivered zip. The user's service-account key was uploaded to chat again - remind them to delete that key in Firebase Console.

* v5.0 (parent-friendly redesign, requested by the owner in Arabic): student page now opens on the CERTIFICATE (the paper report card, built by the new shared module `js/certificate.js`),
  periods are CHRONOLOGICAL everywhere (`ORDER` in marks.js: month1, month2, term1, month3, month4, term2; six big buttons, missing ones greyed out), each period has its own single-period card
  (`kind=month1..4|term1|term2`, plus `months` = all monthly tests). Three pages with icon+text buttons: Report card | Result analysis (plain-language insights, stats, subject cards) | Progress over the year
  (ONE simple bar chart: bars = average or a chosen subject, pass line at 50%, colour legend, tap a bar to open that exam's card). Old Smart Chart/radar/sparklines removed on purpose (too complex for parents).
  Card has a card-language select + "Print / Save PDF" (opens report.html?kind=..). Card auto-zooms to phone width.
  NEW: staff UPLOAD PAGE `upload.html` (+ `js/upload.js`, `js/uploader.js`): drag the Excel files -> check -> Publish, straight from the browser (no .bat / Node). Excel is parsed in the browser by
  `public/js/xlsx-parse.js`, the SAME code the CLI uses (`tools/lib/parseWorkbook.js` is now a thin Node wrapper; `mergeAndValidate()` is shared). New accounts are created through a SECOND Firebase app instance so the staff
  member stays signed in; existing students keep their password; `usernames/{u}` gives the uid. `firestore.rules` CHANGED: staff (admin claim) may now write students/usernames/meta -> the owner MUST re-publish the rules.
  Google limits sign-ups per hour per IP: the page stops cleanly and says "wait an hour and upload again" (already-done students are kept). 10 tests pass; mocked-Firebase browser tests for card/analysis/progress/mobile/upload/admin/bulk print all OK.
  The first staff account still needs `admin-tools.bat` option 1 ONCE (custom claims need the Admin SDK); after that everything is done from the website.
  Also fixed: empty toast pill peeking at the bottom edge. Not verified: never run against the live Firebase project.

## Open items for the next chat
1. Ask user for real max marks per subject/period -> update `MAX` in config.js.
2. Fix `Primary(1)` usernames starting with `3` in the Excel (see README).
3. Ideas not yet built: super-student awards from Access `SuperSt_*`, per-term absences, a web form for teachers to enter comments (needs Cloud Functions / admin write rules), bulk-printable class report cards, notifications when marks are updated, Cloud Function-free admin page, offline-friendly data cache. Also: admin page (teacher view per class), parent/sibling accounts, per-subject teacher comments, PDF report card matching the Access certificate layout (`SVP_Certificate_Report_*.accdb`, not parsed yet), password-change flow, App Check.
4. If user reports a live error, ask for the exact message from browser console (F12) or the .bat window.
