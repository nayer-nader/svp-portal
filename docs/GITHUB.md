<!-- Nayer Nader was coding here - SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader -->
# Publishing on GitHub (free) - step by step

The website lives in `public/`. GitHub Pages hosts it for free at `https://YOUR-USERNAME.github.io/svp-portal/`.
Student data is NOT on GitHub - it stays in Firebase, protected by the rules.

## 0. What must never be uploaded
`data/*.xlsx` (contains plain-text passwords), `tools/serviceAccountKey.json` (full admin key), `tools/node_modules`.
The included `.gitignore` blocks them **when you use GitHub Desktop or git**. The browser "Upload files" button ignores `.gitignore` - do not use it for this project.

## 1. Create the repository (easiest way: GitHub Desktop)
1. Create a free account at https://github.com and install **GitHub Desktop** (https://desktop.github.com), then sign in.
2. Unzip `svp-portal.zip` somewhere permanent (e.g. `D:\Work\Baba\svp-portal`).
3. GitHub Desktop -> **File > Add local repository** -> choose the folder -> click "create a repository" -> name it `svp-portal` -> **Create repository**.
4. Look at the changed-files list: you must **not** see any `.xlsx` or `serviceAccountKey.json`. (If you do, stop and ask.)
5. Type a summary (e.g. "First version") -> **Commit to main** -> **Publish repository**.
   Untick "Keep this code private" (GitHub Pages is free only for public repositories; the code contains no secrets).

### Same thing with the command line
```
cd svp-portal
git init -b main
git add .
git status            # check: no .xlsx, no serviceAccountKey.json
git commit -m "SVP marks portal"
git remote add origin https://github.com/YOUR-USERNAME/svp-portal.git
git push -u origin main
```

## 2. Turn on the free website
Repository on github.com -> **Settings > Pages** -> *Build and deployment* -> Source: **GitHub Actions**.
Open the **Actions** tab: "Publish website to GitHub Pages" runs by itself (about 1 minute).
When it is green, your site is at **https://YOUR-USERNAME.github.io/svp-portal/**.

### If your address shows the README instead of the website
That means *Settings > Pages* is on **"Deploy from a branch"** (it publishes the whole repository). Two ways to fix it - pick one:
* **A. Branch mode (works with the files already in the repo):** the root `index.html` redirects visitors to `public/index.html`, so
  `https://YOUR-USERNAME.github.io/svp-portal/` opens the sign-in page, and `https://YOUR-USERNAME.github.io/svp-portal/public/index.html` works too.
  Commit and push `index.html` and `.nojekyll` (they are in the project root), wait 1-2 minutes, refresh with Ctrl+F5.
* **B. Actions mode (cleaner, recommended):** Settings > Pages > Source = **GitHub Actions**. Then only `public/` is published and the address is just
  `https://YOUR-USERNAME.github.io/svp-portal/` (no `/public/` in it).

## 3. Allow the new address in Firebase (important)
* Firebase Console -> Authentication -> **Settings > Authorized domains** -> *Add domain* -> `YOUR-USERNAME.github.io`.
* Recommended: Google Cloud Console -> APIs & Services -> Credentials -> your *Browser key* -> **Website restrictions** -> add
  `https://YOUR-USERNAME.github.io/*` and `http://localhost:5000/*`. This stops other websites from using your key.
* Publish the security rules once (and after any change): double-click **`deploy-rules.bat`** (or paste `firestore.rules` into Firebase Console > Firestore > Rules > Publish).

## 4. Updating the site later
Change files -> GitHub Desktop -> Commit -> **Push origin**. The Actions workflow republishes automatically.
Importing marks (`import-data.bat`) does not touch GitHub at all - marks go straight to Firebase.

## 5. Optional
* Your own domain (e.g. marks.school.edu.eg): Settings > Pages > Custom domain.
* Every push also runs the automatic checks (tests + the author-signature check) - see the Actions tab.
