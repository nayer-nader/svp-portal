/* Nayer Nader was coding here.
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
   report.js - official A4 report cards (certificate style): one student, or a whole class in bulk.
   Card language: English or Français (always with Arabic alongside), or Arabic only. */
import "./brand.js";
import { auth, onAuthStateChanged, isAdmin, loadStudent, loadSchool, loadAllStudents } from "./firebase.js";
import { applyI18n, mountLangSwitch, initTheme, t, getLang } from "./i18n.js";
import { ORDER } from "./marks.js";
import { build, sheetHTML, fitSheets, getCL, setCL, followUiLang, CARD_KINDS } from "./certificate.js";

initTheme();
const $ = (s) => document.querySelector(s);
const P = new URLSearchParams(location.search);

/* ---- page logic ---- */
let students = [], school = null;
const kindsAvail = () => ["months", ...CARD_KINDS].filter((k) => students.some((s) => (k === "months" ? ORDER.some((m) => m.startsWith("month") && s.periods?.[m]) : s.periods?.[k])));
const kindLabel = (k) => (/^month\d$/.test(k) ? t(k) : t("kind_" + k));
function paint() {
  const kind = $("#kind").value, wrap = $("#sheets");
  const done = students.map((s) => [s, build(s, kind)]).filter(([, d]) => d);
  wrap.innerHTML = done.length ? done.map(([s, d]) => sheetHTML(s, d, school)).join("") : `<div class="card empty" style="max-width:30rem">${t("noMatch")}</div>`;
  fitSheets();
  $("#count").textContent = t("cardsCount", { n: done.length });
  $("#note").textContent = students.length > done.length ? t("skipped", { n: students.length - done.length }) : "";
  document.title = students.length === 1 ? `Report card - ${students[0].nameEn || students[0].username}` : `Report cards - ${kind} - ${P.get("grade") || "all"}${P.get("cls") || ""}`;
}
function fillKinds(keep) {
  const kinds = kindsAvail(), want = keep || P.get("kind") || (kinds.includes("term2") ? "term2" : kinds.includes("term1") ? "term1" : "months");
  $("#kind").innerHTML = kinds.map((k) => `<option value="${k}" ${k === want ? "selected" : ""}>${kindLabel(k)}</option>`).join("");
}
function fillCL() {
  $("#cl").innerHTML = [["en", "English \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["fr", "Fran\u00E7ais \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"]]
    .map(([v, l]) => `<option value="${v}" ${v === getCL() ? "selected" : ""}>${l}</option>`).join("");
}
const onUiLang = () => { followUiLang(); fillCL(); fillKinds($("#kind").value); paint(); };
applyI18n(); mountLangSwitch($("#lang"), onUiLang); fillCL();
$("#kind").onchange = paint; $("#cl").onchange = () => { setCL($("#cl").value); paint(); };
$("#print").onclick = () => print();
document.fonts?.ready.then(() => document.querySelector(".sheet") && paint());

onAuthStateChanged(auth, async (user) => {
  if (!user) return location.replace("index.html");
  const admin = await isAdmin(user);
  try {
    school = await loadSchool();
    if (admin) {
      $("#back").href = "admin.html";
      if (P.get("uid")) students = [{ uid: P.get("uid"), ...(await loadStudent(P.get("uid"))) }];
      else students = (await loadAllStudents()).filter((s) => (!P.get("stage") || s.stage === P.get("stage")) && (!P.get("grade") || String(s.grade) === P.get("grade")) && (!P.get("cls") || s.classLetter === P.get("cls")))
        .sort((a, b) => (a.stage + a.grade + a.classLetter).localeCompare(b.stage + b.grade + b.classLetter) || (+a.serNo || 0) - (+b.serNo || 0));
    } else { const me = await loadStudent(user.uid); students = me ? [{ uid: user.uid, ...me }] : []; }
    fillKinds(); paint();
  } catch (e) { console.error(e); $("#sheets").innerHTML = `<div class="card empty">${e.code === "permission-denied" ? t("errRules") : t("errNet")}</div>`; }
});
