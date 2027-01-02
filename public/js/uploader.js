/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Publishes parsed students to Firebase FROM THE BROWSER (staff only - enforced by firestore.rules).
   New accounts are created with a SECOND Firebase app instance, so the staff member stays signed in.
   Existing students keep the password they chose; only their marks are refreshed. Passwords are never stored in Firestore. */
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, setDoc, writeBatch, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { db } from "./firebase.js";
import { firebaseConfig, EMAIL_DOMAIN } from "./config.js";

export const emailFor = (u) => `${u.trim().toLowerCase()}@${EMAIL_DOMAIN}`;
const clean = (o) => JSON.parse(JSON.stringify(o));                    // Firestore rejects `undefined`
const STOP = new Set(["auth/too-many-requests", "auth/quota-exceeded", "auth/network-request-failed"]);

/**
 * @param {object[]} good   validated students (from mergeAndValidate)
 * @param {object} info     school info sheet
 * @param {(done:number,total:number,s:object)=>void} onProgress
 * @returns {{created:number, updated:number, failed:{username:string,code:string,message:string}[], stopped:boolean}}
 */
export async function publish(good, info, onProgress = () => {}) {
  const app2 = initializeApp(firebaseConfig, "uploader-" + Date.now());
  const auth2 = getAuth(app2);
  let created = 0, updated = 0, stopped = false; const failed = [];
  try {
    for (let i = 0; i < good.length; i++) {
      const s = good[i]; onProgress(i, good.length, s);
      if (stopped) { failed.push({ username: s.username, code: "skipped", message: "not attempted" }); continue; }
      try {
        const key = s.username.toLowerCase(); let uid, isNew = false;
        const known = await getDoc(doc(db, "usernames", key));
        if (known.exists()) uid = known.data().uid;
        else {
          try { uid = (await createUserWithEmailAndPassword(auth2, emailFor(s.username), s.password)).user.uid; isNew = true; }
          catch (e) {
            if (e.code !== "auth/email-already-in-use") throw e;       // account exists but has no username record -> sign in with the Excel password to learn its id
            uid = (await signInWithEmailAndPassword(auth2, emailFor(s.username), s.password)).user.uid;
          }
          await signOut(auth2);
        }
        const { password, ...profile } = s;
        const b = writeBatch(db);
        b.set(doc(db, "students", uid), { ...clean(profile), username: s.username, updatedAt: serverTimestamp() });
        b.set(doc(db, "usernames", key), { uid });
        await b.commit();
        isNew ? created++ : updated++;
      } catch (e) {
        failed.push({ username: s.username, code: e.code || "error", message: e.message || String(e) });
        if (STOP.has(e.code)) stopped = true;
      }
    }
    onProgress(good.length, good.length, null);
    if (good.length > failed.length) await setDoc(doc(db, "meta", "school"), { ...clean(info), updatedAt: serverTimestamp(), studentCount: good.length - failed.length });
  } finally { try { await signOut(auth2); await deleteApp(app2); } catch {} }
  return { created, updated, failed, stopped };
}
