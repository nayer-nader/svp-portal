/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence, browserSessionPersistence,
         signInWithEmailAndPassword, signOut, onAuthStateChanged,
         EmailAuthProvider, reauthenticateWithCredential, updatePassword, getIdTokenResult }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, collection, getDocs }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, EMAIL_DOMAIN } from "./config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/* Students type a user name (4Pr1A); staff type their real e-mail address. */
export const toEmail = (u) => (u.includes("@") ? u.trim().toLowerCase() : `${u.trim().toLowerCase()}@${EMAIL_DOMAIN}`);

export async function login(username, password, remember) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth, toEmail(username), password);
}
export const logout = () => signOut(auth);
export { onAuthStateChanged };

export async function loadStudent(uid) {
  const snap = await getDoc(doc(db, "students", uid));
  return snap.exists() ? snap.data() : null;
}
export async function loadSchool() {
  try { const s = await getDoc(doc(db, "meta", "school")); return s.exists() ? s.data() : null; }
  catch { return null; }
}

/** Re-authenticates with the current password, then sets the new one. */
export async function changePassword(current, next) {
  const u = auth.currentUser;
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, current));
  await updatePassword(u, next);
}

/** True when the signed-in account carries the `admin` custom claim (set with admin-tools.bat). */
export async function isAdmin(user) {
  try { return !!(await getIdTokenResult(user)).claims.admin; } catch { return false; }
}
/** Admin only (enforced by firestore.rules): every student document. */
export async function loadAllStudents() {
  const snap = await getDocs(collection(db, "students"));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}
