/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* ------------------------------------------------------------------
   config.js  -  the only file you normally need to edit.
   ------------------------------------------------------------------ */

export const firebaseConfig = {
  apiKey: "AIzaSyCWOsqOvwpc6955tspVBcj9L7rAj2DYrxo",
  authDomain: "svpabodordaa.firebaseapp.com",
  projectId: "svpabodordaa",
  storageBucket: "svpabodordaa.firebasestorage.app",
  messagingSenderId: "237131191643",
  appId: "1:237131191643:web:b8c437fd8a30c396c6367e",
  measurementId: "G-DBKNJCWSXC"
};

/* Must be identical to EMAIL_DOMAIN in tools/import-data.js.
   Students type only their user name (e.g. 4Pr1A); the site turns it into
   4pr1a@students.svp-abodordaa.app behind the scenes. */
export const EMAIL_DOMAIN = "students.svp-abodordaa.app";

/* Automatic sign-out after this many minutes without activity. */
export const IDLE_MINUTES = 15;

/* Failed attempts before the login button is paused for LOCK_SECONDS. */
export const MAX_ATTEMPTS = 5;
export const LOCK_SECONDS = 30;

/* ---------------- Maximum marks (used for the % bars and charts) ----------------
   >>> Please check these against the school's marking scheme. <<<
   They only affect bars/percentages - the real marks are always shown as stored. */
export const MAX = {
  month: 15,                 // monthly test mark, per subject
  termTotal: 100,            // Term 1 "Total" and Term 2 "Term 2 / Total", per subject
  /* per-grade overrides, key = "<stage><grade>.<period>.<subjectKey>"
     Preparatory 3 only has two language subjects with their own scales. */
  custom: {
    "preparatory3.term1.foreignLangHighLevel": 25,
    "preparatory3.term1.foreignLang2": 20,
    "preparatory3.term2.foreignLangHighLevel": 50,
    "preparatory3.term2.foreignLang2": 40
  }
};

/* Marks below this percentage are flagged as "needs attention". */
export const ATTENTION_BELOW = 50;
/* Overall average at/above which the celebration animation plays. */
export const CELEBRATE_AT = 85;
