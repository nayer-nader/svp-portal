<!-- Nayer Nader was coding here - SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader -->
# SVP Abo El-Dardaa - Student Marks Portal

Students sign in with the **user name + password from the school's Excel files** and see their marks
(monthly tests, Term 1, Term 2) in a bilingual (English / Arabic, RTL) dashboard with charts, heat-map,
dark/light mode and a printable report.

```
svp-portal/
|- public/            the website (this is what gets published)
|  |- index.html      login page         |- dashboard.html  marks page
|  |- js/config.js    <- settings (Firebase keys, max marks, idle time)
|- tools/             import tool (Node.js)   import-data.js + lib/parseWorkbook.js
|- data/              put the Excel files here (3 files are already included)
|- firestore.rules    security rules      firebase.json  hosting config
|- import-data.bat    double-click: Excel -> Firebase
|- start-site.bat     double-click: test the site on your PC (http://localhost:5000)
|- deploy.bat         double-click: publish site + rules online
```

## How it stays secure
* Passwords are stored by **Firebase Authentication** (hashed). They are never written to Firestore.
* Each student can read **only their own** document (`firestore.rules`). Nobody can list or edit data from the browser.
* The Excel files and `tools/serviceAccountKey.json` contain secrets: **never** put them inside `public/`, never share them.
  (`deploy.bat` only publishes `public/`.)
* The `apiKey` in `config.js` is not a secret in Firebase web apps; the rules + Authentication are what protect the data.

## One-time setup (about 10 minutes)
1. **Install Node.js LTS** from https://nodejs.org (next, next, finish).
2. **Enable login**: Firebase Console -> project *svpabodordaa* -> *Build > Authentication* -> *Get started* ->
   *Sign-in method* -> **Email/Password** -> Enable -> Save. (Do NOT enable "Email link".)
3. **Service-account key**: Console -> gear icon -> *Project settings* -> *Service accounts* ->
   *Generate new private key*. Save the file as **`tools/serviceAccountKey.json`**.
4. **Check the data**: double-click `import-data.bat` -> choose **1** (dry run). Read the warnings.
5. **Import**: run `import-data.bat` again -> choose **2**. It creates one account per student and uploads the marks.
   Run it again any time marks change - it updates existing students.
6. **Publish rules + website**: double-click `deploy.bat` (first time it opens a browser to sign in to Google).
   Site: **https://svpabodordaa.web.app**
7. **Test locally** (optional, before step 6): `start-site.bat` -> http://localhost:5000 -> sign in with e.g. `4Pr1A` / `4PrA2547`.

## Excel conventions the importer understands
* Sheet names: `Primary(4)_month(1..4)`, `Primary(4)_Term(1)`, `Primary(4)_Term(2)`, same for `Preparatory(n)`.
  New grades/sheets that follow the pattern are picked up automatically - no code change.
* First 6 columns: User name, Password, Class, Ser_no, Student name(ar), Student name(En/Fr).
* User names are case-insensitive and must be unique across the whole school; passwords need 6+ characters.

## Publishing the security rules WITHOUT the command line (fastest)
Firebase Console -> *Firestore Database* -> **Rules** tab -> delete everything -> paste the whole content of `firestore.rules` -> **Publish**.
(Until this is done the dashboard says "Access denied".) `deploy.bat` does the same and also publishes the website.

## Staff / teacher console (new in v1.2)
1. Republish `firestore.rules` (Firebase Console > Firestore > Rules > Publish) - it now lets staff read all students.
2. Put a fresh `serviceAccountKey.json` in `tools/`, run **`admin-tools.bat` -> 1** and give a staff e-mail + password (8+ chars).
3. Delete the key file again afterwards.
4. Staff open the normal login page and type their **e-mail** instead of a student user name -> they land on *School overview*:
   filter by stage / grade / class / period, search, sort, open any student's full dashboard, export CSV for Excel.
5. `admin-tools.bat` also resets a single student's password (4), lists staff (3) and removes staff rights (2).

## Passwords
* New students get the Excel password. **Existing students keep the password they chose** (they can change it with the key icon).
* To force every password back to the Excel value use `import-data.bat` -> **5**.
* If a student forgets a changed password: run option **5** (resets everybody) or reset that one user in Firebase Console -> Authentication.

## Report cards / certificates (v2.1)
* **Student:** the document icon in the top bar opens *their own* certificate (Monthly tests, Term 1 or Term 2 / final result).
* **Staff:** in *School overview* filter a stage / grade / class and press **Print class report cards** - one A4 page per student, in class order.
  Each row also has a **PDF** button for a single student.
* In the print window choose **Save as PDF**, paper **A4**, margins **None**. Arabic is shaped correctly because the browser makes the PDF.
* Design: double border, watermark logo, bilingual (English + Arabic) headings, the green / blue / yellow / red **star ratings from your Access files**,
  result seal, automatic bilingual remark, and signature lines (class teacher, principal, parent). Long subject lists shrink automatically to stay on one page.
* The certificate also shows *date of birth, gender, nationality, religion, seat no.* **when those fields exist** in the student's record.
  Your Excel files do not contain them yet - add the columns later and I will extend the importer.

## Free hosting on GitHub Pages (v3.1)
Full guide: **`docs/GITHUB.md`**. In short: put the folder in a public GitHub repository (GitHub Desktop), Settings > Pages > Source = *GitHub Actions*,
add `YOUR-USERNAME.github.io` to Firebase > Authentication > Authorized domains, and publish the rules with `deploy-rules.bat`.
`.github/workflows/pages.yml` publishes only `public/`; `.gitignore` keeps `data/*.xlsx` and the service-account key out of Git. All paths are relative, so the site works at `/svp-portal/`.

## Languages and the official report card (v3.0)
* The whole site (login, student dashboard, staff console, report cards) is available in **English, Français and العربية** (EN | FR | ع switcher; Arabic switches to right-to-left). The choice is remembered.
* The website itself can no longer be printed - **only the official report card** is printable (document icon; staff: *Print class report cards*).
* On the report page choose the card language: **English + Arabic**, **Français + Arabic**, or **Arabic only**. The card has: ornamental border, watermark, trilingual labels, subject names on one line (Latin left / Arabic right),
  star ratings from your Access files, progress bar under each key mark, summary boxes, automatic remark, teacher comment, school-stamp circle, three signature lines, issue date and reference code (e.g. SVP-2026-2027-1A-1-TERM2).
  Pages auto-fit (4 levels) so every student stays on exactly one A4 sheet.

## Excel template + optional certificate columns (v2.2)
* Double-click **`make-template.bat`**, type a stage and grade, and an Excel file in the exact importer format is created in `templates/`
  (months 1-4, Term 1, Term 2 with the right merged headers, one example row). Fill it, copy it into `data/`, run the import.
* Optional columns on any sheet (after the first 6 columns), recognised by header name:
  `Birth date`, `Gender`, `Nationality`, `Student religion`, `Seat no`, `Absences`, `Teacher comment`.
  (A plain `Religion` column is the school SUBJECT, not a profile field.)
  They are stored on the student and printed on the certificate automatically (a teacher comment gets its own box).
* Certificates adapt to the content: three automatic fit levels keep every student on exactly one A4 page.

## Uploading results from the website (v5.0) - no command line
1. Sign in as staff (the account made once with `admin-tools.bat`), press **Upload results (Excel)**.
2. Drop the school Excel files (all grades together is fine), read the check, press **Publish to the website**.
3. New students get the password written in Excel; existing students keep the password they chose.
Requires the updated `firestore.rules` to be published (Console > Firestore > Rules). Guide in English and Arabic: `docs/UPLOAD.md`.
The old `import-data.bat` still works and reads the same Excel files with the same code.

## Student page (v5.0)
Pick a month or term (in school-year order) -> the certificate opens like the paper one. Icon buttons open **Result analysis** (simple explanations) and **Progress over the year** (one bar chart).

## Smart Chart (v2.0, replaced in v5.0 by the simple bar chart)
One interactive graph replaces the old trend line, radar and heat-map: smooth lines for every subject plus a bold average line.
Hover (or use the arrow keys) to see a tooltip with every subject and its change; **click a period to switch the whole dashboard**;
tap a subject chip to hide/show it; hover a chip to highlight its line; the radar "snapshot" next to it follows the selected period.
Subject cards have sparklines and can be sorted (default / highest / lowest). Staff console shows a performance-distribution bar.

## Features (v1.1)
Staff console, printable report card with signature lines, smart bilingual insights, radar chart (this period vs previous), up/down arrows per subject, year trend line, heat-map,
confetti for high averages, change-password dialog, keyboard tab navigation (arrow keys), installable app (PWA - "Add to Home screen"),
printable report, auto sign-out after 15 min, dark/light themes, English/Arabic (RTL).
Automated tests: `cd tools && npm test`. Signature check for every code file: `npm run stamp:check` (and `npm run stamp` stamps new files).

## Things to check (please read)
1. **Maximum marks** are assumed (monthly = 15, term subject totals = 100, Prep 3 languages 25/20 and 50/40).
   Edit `MAX` in `public/js/config.js`. This only changes bars/percentages, never the marks themselves.
2. **`Primary(1)` user names start with `3`** (`3Pr1A` ...) - it looks like Primary 3's sheet was copied. When Primary 3 is added,
   its user names would collide. Rename them (e.g. `1Pr1A`) in all `Primary(1)` sheets before importing the real data.
3. The files contain only **sample data** (11 students per sheet). Preparatory 2, Primary 2/3/5/6 sheets don't exist yet.
4. The three `.accdb` (certificate report) files were **not** used by the website.
5. The CSP header in `firebase.json` is strict. If you later add Google Analytics or other external scripts, extend it there.

## Troubleshooting
| Message | Fix |
|---|---|
| "User name or password is not correct" | Run the import again; check Email/Password is enabled (step 2). |
| "Access denied ... database rules" | Run `deploy.bat` so `firestore.rules` is published. |
| `auth/operation-not-allowed` in console | Step 2 not done. |
| Import says key not found | Step 3. |
| Blank page when opening `index.html` by double-click | Use `start-site.bat` (ES modules need a server). |
