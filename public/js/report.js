/* Nayer Nader was coding here.
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
   report.js - official A4 report cards (certificate style): one student, or a whole class in bulk.
   Card language: English or Français (always with Arabic alongside), or Arabic only. */
import "./brand.js";
import { auth, onAuthStateChanged, isAdmin, loadStudent, loadSchool, loadAllStudents } from "./firebase.js";
import { applyI18n, mountLangSwitch, initTheme, t, tl, num, getLang } from "./i18n.js";
import { ORDER, mainOf, pctOf, avgOf, statusOf, rowsOf } from "./marks.js";

initTheme();
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const P = new URLSearchParams(location.search);
const get = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const nm = (v) => (typeof v === "number" ? num(v) : esc(v));

/* ---- card language: primary text + Arabic secondary line ---- */
const CKEY = "svp.cardlang";
let explicitCL = !!(P.get("cl") || localStorage.getItem(CKEY));
let CL = P.get("cl") || localStorage.getItem(CKEY) || (["en", "fr"].includes(getLang()) ? getLang() : "en");
const prim = (k) => tl(CL, k), sec = (k) => (CL === "ar" ? null : tl("ar", k));
const ar = (x) => `<span class="ar" dir="rtl">${x}</span>`;
const two = (k) => `<span class="p">${esc(prim(k))}</span>${sec(k) ? ar(esc(sec(k))) : ""}`;      // stacked label
const inl = (k) => `${esc(prim(k))}${sec(k) ? ` <i class="ar" dir="rtl">${esc(sec(k))}</i>` : ""}`; // inline label

const LEVELS = [[85, "excellent"], [75, "verygood"], [65, "good"], [50, "accepted"], [0, "weak"]];
const levelOf = (p) => (p == null ? null : LEVELS.find(([m]) => p >= m)[1]);
const STAR = { excellent: "green", verygood: "blue", good: "yellow", accepted: "yellow", weak: "red" };
const evKey = (v) => String(v || "").toLowerCase().replace(/[^a-z]/g, "");
const COLS = {
  term1: [["score", "c_mark"], ["act", "f_act"], ["finalExam", "f_finalExam"], ["total", "f_total"]],
  term2: [["term1", "f_term1"], ["semester1", "f_semester1"], ["semester2", "f_semester2"], ["term2.act", "f_term2_act"], ["term2.finalExam", "f_term2_finalExam"], ["term2.total", "f_term2"], ["total", "f_total"], ["score", "f_score_year"]],
};
const PERIOD = { months: "c_p_months", term1: "c_p_term1", term2: "c_p_term2" };
const subjName = (key, label, l) => { const k = "s_" + key; return tl(l, k) !== k ? tl(l, k) : label; };

/* ---- one student + report kind -> table data ---- */
function build(st, kind) {
  if (kind === "months") {
    const ms = ORDER.filter((k) => k.startsWith("month") && st.periods?.[k]); if (!ms.length) return null;
    const keys = new Map(); ms.forEach((m) => rowsOf(st, m).forEach((r) => keys.has(r.s.key) || keys.set(r.s.key, r.s.label)));
    const rows = [...keys].map(([key, label]) => {
      const cells = ms.map((m) => rowsOf(st, m).find((r) => r.s.key === key)?.m.v ?? null);
      const ps = ms.map((m) => rowsOf(st, m).find((r) => r.s.key === key)?.pct).filter((x) => x != null), avg = ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : null;
      return { key, label, cells, hi: -1, ev: levelOf(avg), pct: avg };
    });
    const avgs = ms.map((m) => avgOf(st, m)).filter((x) => x != null);
    return { cols: ms.map((m) => ({ k: m, sub: "/ 15" })), rows, totals: {}, status: null, avg: avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null, kind };
  }
  const Pd = st.periods?.[kind]; if (!Pd) return null;
  const cols = COLS[kind].filter(([path]) => Pd.subjects.some((s) => get(s.fields, path) != null));
  const rows = Pd.subjects.map((s) => {
    const m = mainOf(st, kind, s), pct = pctOf(m), e = evKey(s.fields.evaluation);
    return { key: s.key, label: s.label, cells: cols.map(([path]) => get(s.fields, path) ?? null), hi: cols.findIndex(([path]) => path === m.path), ev: STAR[e] ? e : levelOf(pct), pct };
  });
  return { cols: cols.map(([, k]) => ({ k })), rows, totals: Pd.totals || {}, status: statusOf(st, kind), avg: avgOf(st, kind), kind };
}

const field = (k, v, cls = "") => (v == null || v === "" ? "" : `<div class="f ${cls}"><span>${inl(k)}</span><b>${v}</b></div>`);

function sheetHTML(st, d, school) {
  const lvl = levelOf(d.avg), year = school?.academicYear?.en || "", yr = String(year).replace(/\s/g, "").replace("/", "-");
  const pass = d.status && /pass|ناجح|admis/i.test(d.status), tl_ = d.totals.total, tL = d.totals.totalL;
  const stageV = `${esc(prim(st.stage))}${sec(st.stage) ? ` <i class="ar" dir="rtl">${esc(sec(st.stage))}</i>` : ""}`;
  const boxes = [
    ["c_avg", d.avg == null ? "-" : num(d.avg) + "%"],
    ["c_level", lvl ? `<span class="p">${esc(prim("e_" + lvl))}</span>${sec("e_" + lvl) ? ar(esc(sec("e_" + lvl))) : ""}` : "-"],
    tl_ != null ? ["c_total", num(tl_)] : ["c_nsub", d.rows.length],
    ...(tL != null ? [["c_totalL", num(tL)]] : []),
    ...(d.status ? [["c_result", pass ? `<span class="p">${esc(prim("c_pass"))}</span>${sec("c_pass") ? ar(esc(sec("c_pass"))) : ""}` : esc(d.status), "res" + (pass ? "" : " fail")]] : []),
  ];
  const extra = [["c_birth", st.birthDate], ["c_gender", st.gender], ["c_nat", st.nationality], ["c_rel", st.religion], ["c_seat", st.seatNo], ["c_abs", st.absences]];
  const head = d.cols.map((c) => `<th>${two(c.k)}${c.sub ? `<small>${c.sub}</small>` : ""}</th>`).join("");
  const body = d.rows.map((r) => {
    const a = esc(subjName(r.key, r.label, CL)), b = CL === "ar" ? "" : esc(subjName(r.key, r.label, "ar"));
    return `<tr><td class="sub"><div class="sj"><span class="p">${a}</span>${b ? ar(b) : ""}</div></td>
    ${r.cells.map((v, i) => `<td class="${i === r.hi ? "hi" : ""}">${v == null ? "-" : nm(v)}${i === r.hi && r.pct != null ? `<i class="pb"><b style="width:${Math.min(100, r.pct).toFixed(0)}%"></b></i>` : ""}</td>`).join("")}
    <td class="ev">${r.ev ? `<img src="assets/stars/${STAR[r.ev]}.png" alt="" ${r.ev === "accepted" ? 'class="dim"' : ""}><span class="et"><b>${esc(prim("e_" + r.ev))}</b>${sec("e_" + r.ev) ? ar(esc(sec("e_" + r.ev))) : ""}</span>` : ""}</td></tr>`; }).join("");
  const comment = st.teacherComment ? `<div class="remark tc"><p><b>${inl("c_tcomment")}</b></p><p>${esc(st.teacherComment)}</p></div>` : "";
  const rem = lvl ? `<div class="remark"><p>${esc(prim("c_rem_" + lvl))}</p>${sec("c_rem_" + lvl) ? `<p class="ar" dir="rtl">${esc(sec("c_rem_" + lvl))}</p>` : ""}</div>` : "";
  const schoolLine = CL === "fr" ? "Abou El-Dardaa, Alexandrie" : CL === "ar" ? "أبي الدرداء، الإسكندرية" : "Abo El-Dardaa, Alexandria";
  const L1 = CL === "fr" ? "École Saint Vincent de Paul" : CL === "ar" ? "مدرسة سان فنسان دي بول" : "Saint Vincent de Paul School";
  return `<section class="sheet ${CL === "ar" ? "rtl" : ""}"><div class="frame"></div><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i>
  <img class="wm" src="assets/logo.jpg" alt="">
  <header class="rh"><img src="assets/logo.jpg" alt="Saint Vincent de Paul"><div class="mid"><h1 ${CL === "ar" ? 'class="ar" dir="rtl"' : ""}>${L1}</h1>${CL === "ar" ? "" : '<h1 class="ar" dir="rtl">مدرسة سان فنسان دي بول</h1>'}
    <p>${schoolLine}${CL === "ar" ? "" : ` &nbsp;&middot;&nbsp; ${ar("أبي الدرداء، الإسكندرية")}`}</p></div>
    <div class="yr">${two("c_year")}<b dir="ltr">${esc(year)}</b></div></header>
  <div class="banner"><div class="t"><span>${esc(prim("c_report"))}</span>${sec("c_report") ? `<span class="ar" dir="rtl">${esc(sec("c_report"))}</span>` : ""}</div>
    <small>${esc(prim(PERIOD[d.kind]))}${sec(PERIOD[d.kind]) ? ` &nbsp;&middot;&nbsp; ${ar(esc(sec(PERIOD[d.kind])))}` : ""}</small></div>
  <div class="idgrid">
    ${CL === "ar" ? field("c_studentName", ar(esc(st.nameAr || st.nameEn)), "wide nm") : field("c_studentName", esc(st.nameEn || st.nameAr), "wide nm")}${CL !== "ar" && st.nameAr && st.nameEn ? field("c_arName", ar(esc(st.nameAr)), "wide nm") : ""}
    ${field("c_stage", stageV)}${field("c_grade", st.grade)}${field("c_class", esc(st.classLetter))}
    ${field("c_studentNo", esc(st.serNo))}${field("c_user", `<span dir="ltr">${esc(st.username)}</span>`)}${extra.map(([k, v]) => field(k, esc(v))).join("")}
  </div>
  <table class="mk"><thead><tr><th class="sub"><div class="sj">${two("c_subject")}</div></th>${head}<th>${two("c_eval")}</th></tr></thead><tbody>${body}</tbody></table>
  <div class="sumrow" style="grid-template-columns:repeat(${boxes.length},1fr)">${boxes.map(([k, v, c]) => `<div class="sb ${c || ""}"><small>${inl(k)}</small><b>${v}</b></div>`).join("")}</div>
  ${comment}${rem}
  <div class="legend2">${["excellent", "verygood", "good", "weak"].map((k) => `<span><img src="assets/stars/${STAR[k]}.png" alt="">${esc(prim("e_" + k))}${sec("e_" + k) ? ` &middot; ${ar(esc(sec("e_" + k)))}` : ""}</span>`).join("")}</div>
  <div class="sig"><div><span class="p">${esc(prim("c_teacher"))}</span>${sec("c_teacher") ? ar(esc(sec("c_teacher"))) : ""}</div>
    <div class="stampcol"><i class="stamp"><b>${esc(prim("c_stamp"))}</b>${sec("c_stamp") ? `<em class="ar" dir="rtl">${esc(sec("c_stamp"))}</em>` : ""}</i><div><span class="p">${esc(prim("c_principal"))}</span>${sec("c_principal") ? ar(esc(sec("c_principal"))) : ""}</div></div>
    <div><span class="p">${esc(prim("c_parent"))}</span>${sec("c_parent") ? ar(esc(sec("c_parent"))) : ""}</div></div>
  <div class="foot2"><span>${esc(prim("c_issued"))}: ${new Date().toLocaleDateString(CL === "fr" ? "fr-FR" : CL === "ar" ? "ar-EG-u-nu-latn" : "en-GB")} &middot; ${esc(prim("c_ref"))} SVP-${esc(yr)}-${st.grade}${esc(st.classLetter)}-${esc(st.serNo)}-${d.kind.toUpperCase()}</span><span>SVP Marks Portal &middot; Nayer Nader</span></div></section>`;
}

/* ---- page logic ---- */
let students = [], school = null;
const kindsAvail = () => ["months", "term1", "term2"].filter((k) => students.some((s) => (k === "months" ? ORDER.some((m) => m.startsWith("month") && s.periods?.[m]) : s.periods?.[k])));
function paint() {
  const kind = $("#kind").value, wrap = $("#sheets");
  const done = students.map((s) => [s, build(s, kind)]).filter(([, d]) => d);
  wrap.innerHTML = done.length ? done.map(([s, d]) => sheetHTML(s, d, school)).join("") : `<div class="card empty" style="max-width:30rem">${t("noMatch")}</div>`;
  document.querySelectorAll(".sheet").forEach((sh) => {            // auto-fit: footer must end at least 9 mm above the paper edge
    const fits = () => { const b = sh.getBoundingClientRect(), f = sh.querySelector(".foot2").getBoundingClientRect(), k = b.height / 1118.7; return f.bottom <= b.bottom - 9 * 3.7795 * k && sh.scrollHeight <= sh.clientHeight + 1; };
    for (const c of ["tight", "tighter", "tightest"]) { if (fits()) break; sh.classList.add(c); }
  });
  $("#count").textContent = t("cardsCount", { n: done.length });
  $("#note").textContent = students.length > done.length ? t("skipped", { n: students.length - done.length }) : "";
  document.title = students.length === 1 ? `Report card - ${students[0].nameEn || students[0].username}` : `Report cards - ${kind} - ${P.get("grade") || "all"}${P.get("cls") || ""}`;
}
function fillKinds(keep) {
  const kinds = kindsAvail(), want = keep || P.get("kind") || (kinds.includes("term2") ? "term2" : kinds.includes("term1") ? "term1" : "months");
  $("#kind").innerHTML = kinds.map((k) => `<option value="${k}" ${k === want ? "selected" : ""}>${t("kind_" + k)}</option>`).join("");
}
function fillCL() {
  $("#cl").innerHTML = [["en", "English \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["fr", "Fran\u00E7ais \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"]]
    .map(([v, l]) => `<option value="${v}" ${v === CL ? "selected" : ""}>${l}</option>`).join("");
}
const onUiLang = () => { if (!explicitCL && ["en", "fr"].includes(getLang())) CL = getLang(); fillCL(); fillKinds($("#kind").value); paint(); };
applyI18n(); mountLangSwitch($("#lang"), onUiLang); fillCL();
$("#kind").onchange = paint; $("#cl").onchange = () => { CL = $("#cl").value; explicitCL = true; localStorage.setItem(CKEY, CL); paint(); };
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
