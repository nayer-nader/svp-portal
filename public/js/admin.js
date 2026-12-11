/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
import "./brand.js";
import "./fx.js";
import { auth, onAuthStateChanged, logout, isAdmin, loadAllStudents } from "./firebase.js";
import { applyI18n, mountLangSwitch, initTheme, toggleTheme, t, getLang, num } from "./i18n.js";
import { ATTENTION_BELOW } from "./config.js";
import { ORDER, avgOf, periodsOf, statusOf } from "./marks.js";

initTheme();
const $ = (s) => document.querySelector(s), app = $("#app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const st = { all: [], stage: "", grade: "", cls: "", q: "", period: "", sort: "avg", dir: -1 };

const nameOf = (s) => (getLang() === "ar" ? s.nameAr || s.nameEn : s.nameEn || s.nameAr) || s.username;
const tone = (p) => (p == null ? "--indigo" : p >= 85 ? "--ok" : p >= 75 ? "--vg" : p >= 65 ? "--good" : p >= 50 ? "--acc" : "--bad");
const stageGrade = (s) => `${t(s.stage)} ${s.grade}`;

function view() {
  let list = st.all.filter((s) => (!st.stage || s.stage === st.stage) && (!st.grade || String(s.grade) === st.grade) && (!st.cls || s.classLetter === st.cls)
    && (!st.q || (s.nameEn + " " + s.nameAr + " " + s.username).toLowerCase().includes(st.q.toLowerCase())));
  list = list.map((s) => ({ s, avg: st.period ? avgOf(s, st.period) : null }));
  const key = { avg: (r) => r.avg ?? -1, name: (r) => nameOf(r.s).toLowerCase(), grade: (r) => r.s.stage + r.s.grade, cls: (r) => r.s.classLetter, no: (r) => +r.s.serNo || 0 }[st.sort];
  list.sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * st.dir);
  return list;
}

function render() {
  const stages = [...new Set(st.all.map((s) => s.stage))], grades = [...new Set(st.all.filter((s) => !st.stage || s.stage === st.stage).map((s) => s.grade))].sort();
  const classes = [...new Set(st.all.map((s) => s.classLetter))].sort();
  const periods = ORDER.filter((k) => st.all.some((s) => s.periods?.[k]));
  if (!st.period || !periods.includes(st.period)) st.period = periods[periods.length - 1] || "";
  const opt = (v, l, sel) => `<option value="${esc(v)}" ${sel ? "selected" : ""}>${esc(l)}</option>`;
  const list = view(), withAvg = list.filter((r) => r.avg != null);
  const mean = withAvg.length ? withAvg.reduce((a, r) => a + r.avg, 0) / withAvg.length : null;
  const top = withAvg.length ? withAvg.reduce((a, r) => (r.avg > a.avg ? r : a)) : null;
  const low = withAvg.filter((r) => r.avg < ATTENTION_BELOW).length;
  const th = (k, l) => `<th data-k="${k}" ${st.sort === k ? `data-dir="${st.dir < 0 ? "\u25BC" : "\u25B2"}"` : ""}>${t(l)}</th>`;

  app.innerHTML = `
  <section class="card hero" style="grid-template-columns:1fr"><div><h1 style="margin-top:0">${t("adminTitle")}</h1><div class="hi">${t("adminSub")}</div></div></section>
  <div class="stats" style="margin-top:1rem">
    <div class="card stat"><div class="k">${t("students")}</div><div class="v">${list.length}</div><div class="s">${t("showing", { a: list.length, b: st.all.length })}</div></div>
    <div class="card stat"><div class="k">${t("selAvg")}</div><div class="v">${mean == null ? "-" : num(mean) + "%"}</div><div class="s">${st.period ? t(st.period) : ""}</div></div>
    <div class="card stat"><div class="k">${t("topStudent")}</div><div class="v" style="font-size:1.2rem">${top ? esc(nameOf(top.s)) : "-"}</div><div class="s">${top ? num(top.avg) + "%" : ""}</div></div>
    <div class="card stat"><div class="k">${t("belowN", { n: ATTENTION_BELOW })}</div><div class="v ${low ? "down" : "up"}">${low}</div></div>
  </div>
  ${withAvg.length ? distHTML(withAvg) : ""}
  <div class="filters">
    <select id="fStage" aria-label="${t("stage")}">${opt("", t("stage") + ": " + t("all"))}${stages.map((x) => opt(x, t(x), st.stage === x)).join("")}</select>
    <select id="fGrade" aria-label="${t("grade")}">${opt("", t("grade") + ": " + t("all"))}${grades.map((x) => opt(x, t("gradeN", { n: x }), st.grade === String(x))).join("")}</select>
    <select id="fClass" aria-label="${t("class")}">${opt("", t("class") + ": " + t("all"))}${classes.map((x) => opt(x, x, st.cls === x)).join("")}</select>
    <select id="fPeriod" aria-label="${t("period")}">${periods.map((x) => opt(x, t(x), st.period === x)).join("")}</select>
    <input id="fQ" type="search" placeholder="${t("search")}" value="${esc(st.q)}" aria-label="${t("search")}">
    <button class="btn" id="csv" type="button">${t("exportCsv")}</button>
    <button class="btn primary" id="bulk" type="button">${t("printCards")}</button>
  </div>
  <div class="card panel"><div class="tbl-wrap">${list.length ? `<table class="tbl"><thead><tr><th>${t("rank")}</th>${th("name", "sName")}${th("grade", "sGrade")}${th("cls", "sClass")}${th("avg", "sAvg")}<th>${t("sStatus")}</th><th></th></tr></thead><tbody>
    ${list.map((r, i) => { const stt = statusOf(r.s, st.period), ok = stt && /pass|ناجح/i.test(stt);
      return `<tr style="animation-delay:${Math.min(i, 20) * 0.025}s"><td>${i + 1}</td><td class="nm"><b>${esc(nameOf(r.s))}</b><small dir="ltr">${esc(r.s.username)}</small></td><td>${esc(stageGrade(r.s))}</td><td>${esc(r.s.classLetter)} &middot; ${esc(r.s.serNo)}</td>
      <td>${r.avg == null ? `<span style="color:var(--muted)">${t("noMarks")}</span>` : `<div class="mini" style="--c:var(${tone(r.avg)})"><div class="bar"><i data-w="${Math.min(100, r.avg).toFixed(1)}"></i></div><span>${num(r.avg)}%</span></div>`}</td>
      <td>${stt ? `<span class="tag ${ok ? "" : "bad"}">${ok ? t("pass") : esc(stt)}</span>` : ""}</td>
      <td style="white-space:nowrap"><a class="btn" href="dashboard.html?uid=${encodeURIComponent(r.s.uid)}">${t("open")}</a> <a class="btn" href="report.html?uid=${encodeURIComponent(r.s.uid)}" title="${t("reportCard")}">PDF</a></td></tr>`; }).join("")}</tbody></table>` : `<div class="empty">${t("noMatch")}</div>`}</div></div>
  <p class="foot">${t("credit")}</p>`;

  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(".bar i").forEach((b) => (b.style.width = b.dataset.w + "%"))));
  const bind = (id, k, ev = "change") => ($(id).addEventListener(ev, (e) => { st[k] = e.target.value; if (k === "stage") st.grade = ""; const pos = e.target.selectionStart; render(); if (ev === "input") { const q = $(id); q.focus(); q.setSelectionRange(pos, pos); } }));
  bind("#fStage", "stage"); bind("#fGrade", "grade"); bind("#fClass", "cls"); bind("#fPeriod", "period"); bind("#fQ", "q", "input");
  app.querySelectorAll("th[data-k]").forEach((h) => (h.onclick = () => { const k = h.dataset.k; st.dir = st.sort === k ? -st.dir : k === "avg" ? -1 : 1; st.sort = k; render(); }));
  $("#csv").onclick = () => exportCsv(list);
  $("#bulk").onclick = () => { const q = new URLSearchParams(); if (st.stage) q.set("stage", st.stage); if (st.grade) q.set("grade", st.grade); if (st.cls) q.set("cls", st.cls); location.href = "report.html?" + q; };
}

function distHTML(rows) {
  const bands = [["excellent", "--ok", (v) => v >= 85], ["verygood", "--vg", (v) => v >= 75 && v < 85], ["good", "--good", (v) => v >= 65 && v < 75], ["accepted", "--acc", (v) => v >= 50 && v < 65], ["weak", "--bad", (v) => v < 50]]
    .map(([k, c, f]) => ({ k, c, n: rows.filter((r) => f(r.avg)).length }));
  return `<section class="card panel" style="margin-bottom:1rem"><div class="sec-h" style="margin:0 0 .6rem"><h2 style="font-size:1.15rem">${t("dist")}</h2><span>${t(st.period)}</span></div>
    <div class="dist" role="img" aria-label="${t("dist")}">${bands.map((b) => `<i style="--c:var(${b.c});flex:${b.n}" title="${t("e_" + b.k)}: ${b.n}"></i>`).join("")}</div>
    <div class="dist-l">${bands.map((b) => `<span style="--c:var(${b.c})">${t("e_" + b.k)} <b>${b.n}</b></span>`).join("")}</div></section>`;
}

function exportCsv(list) {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["username", "name_en", "name_ar", "stage", "grade", "class", "no", "period", "average_percent"];
  const rows = list.map((r) => [r.s.username, r.s.nameEn, r.s.nameAr, r.s.stage, r.s.grade, r.s.classLetter, r.s.serNo, st.period, r.avg == null ? "" : num(r.avg, 2)].map(q).join(","));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + [head.join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `svp-marks-${st.period || "all"}.csv` }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

applyI18n(); mountLangSwitch($("#lang"), () => st.all.length && render());
$("#theme").onclick = toggleTheme;
$("#out").onclick = async () => { await logout(); location.replace("index.html"); };
let idle; const bump = () => { clearTimeout(idle); idle = setTimeout(async () => { await logout(); location.replace("index.html?idle=1"); }, 30 * 60000); };
["pointerdown", "keydown", "scroll"].forEach((e) => addEventListener(e, bump, { passive: true })); bump();

onAuthStateChanged(auth, async (user) => {
  if (!user) return location.replace("index.html");
  if (!(await isAdmin(user))) { app.innerHTML = `<div class="card empty">${t("adminOnly")}</div>`; setTimeout(() => location.replace("dashboard.html"), 1500); return; }
  try { st.all = await loadAllStudents(); render(); }
  catch (e) { console.error(e); app.innerHTML = `<div class="card empty">${e.code === "permission-denied" ? t("errRules") : t("errNet")}</div>`; }
});
