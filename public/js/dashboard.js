/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
import "./brand.js";
import "./fx.js";
import { auth, onAuthStateChanged, logout, loadStudent, loadSchool, changePassword, isAdmin } from "./firebase.js";
import * as M from "./marks.js";
import { build, sheetHTML, fitSheets, getCL, setCL, followUiLang } from "./certificate.js";
import { applyI18n, mountLangSwitch, initTheme, toggleTheme, t, getLang, num, evalKey, evalText, subjectText, fieldText, dateLocale } from "./i18n.js";
import { MAX, ATTENTION_BELOW, CELEBRATE_AT, IDLE_MINUTES } from "./config.js";

initTheme();
const $ = (s) => document.querySelector(s);
const app = $("#app");
const ORDER = M.ORDER;                              // chronological: month 1, month 2, Term 1, month 3, month 4, Term 2
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let student = null, school = null, current = null, firstPaint = true, subjSort = "def";
let vw = "card", progSubj = "avg";                    // vw: which of the three pages is open (card | analysis | progress)

/* ------------------------------------------------------------------ data helpers */
const flatten = (o, pre = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" ? flatten(v, pre + k + ".") : [[pre + k, v]]);

const mainOf = (pk, s) => M.mainOf(student, pk, s);
const pctOf = M.pctOf;

function tone(s, pct) {
  const e = evalKey(s.fields.evaluation);
  const map = { excellent: "--ok", verygood: "--vg", good: "--good", accepted: "--acc", weak: "--bad" };
  if (map[e]) return map[e];
  if (pct == null) return "--indigo";
  return pct >= 85 ? "--ok" : pct >= 75 ? "--vg" : pct >= 65 ? "--good" : pct >= 50 ? "--acc" : "--bad";
}

const rows = (pk) => M.rowsOf(student, pk);
const avgOf = (pk) => M.avgOf(student, pk);
/** Only compare like with like: month n vs month n-1, Term 2 vs Term 1. */
const prevKey = (pk) => {
  const m = /^month(\d)$/.exec(pk);
  if (m && +m[1] > 1 && student.periods["month" + (m[1] - 1)]) return "month" + (m[1] - 1);
  return pk === "term2" && student.periods.term1 ? "term1" : null;
};
const available = () => M.periodsOf(student);

/* ------------------------------------------------------------------ icons */
const IC = {
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  book: '<path d="M12 6v14M12 6C10 4.5 7 4 4 4v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
};
const GLYPH = { arabic: "\u0639", maths: "\u03C0", foreignLang1: "Aa", foreignLang2: "Aa", foreignLangHighLevel: "Aa" };
const ICON = { science: "flask", sStudies: "globe", infoTech: "monitor", art: "palette", profSkills: "tool", religion: "book" };
const subjIcon = (key) => `<span class="sico" aria-hidden="true">${GLYPH[key] ? `<b>${GLYPH[key]}</b>` : `<svg viewBox="0 0 24 24">${IC[ICON[key]] || IC.book}</svg>`}</span>`;
const IC2 = {
  pen: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  cap: '<svg viewBox="0 0 24 24"><path d="M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.4 1 2.5h6c0-1.1.3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"/></svg>',
};
const SI = {
  avg: '<svg class="stic" viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
  best: '<svg class="stic" viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  focus: '<svg class="stic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
};

/* ------------------------------------------------------------------ rendering */
function render() {
  const keys = available();
  if (!keys.length) { app.innerHTML = `<div class="card empty">${t("noPeriods")}</div>`; return; }
  if (!current || !keys.includes(current)) current = keys[keys.length - 1];
  const lang = getLang();
  const name = lang === "ar" ? student.nameAr || student.nameEn : student.nameEn || student.nameAr;
  const stageT = t(student.stage);
  const yr = school?.academicYear?.en || "";
  const tabBtn = (k) => { const has = keys.includes(k);
    return `<button class="tab${k.startsWith("term") ? " term" : ""}" role="tab" data-p="${k}" aria-selected="${k === current}" ${has ? "" : "disabled"}>${k.startsWith("term") ? IC2.cap : IC2.pen}<span>${t(k)}</span></button>`; };
  const vBtn = ([k, ic, lbl]) => `<button class="vbtn" type="button" role="tab" data-v="${k}" aria-selected="${k === vw}">${ic}<span>${t(lbl)}</span></button>`;

  app.innerHTML = `
  <section class="card hero">
    <div>
      <div class="hi">${t("hello")}</div>
      <h1>${esc(name)}</h1>
      <div class="chips">
        <span class="chip cr">${esc(stageT)} &middot; ${t("gradeN", { n: student.grade })}</span>
        <span class="chip">${t("class")} ${esc(student.classLetter)}</span>
        <span class="chip">${t("no")} ${esc(student.serNo)}</span>
        ${yr ? `<span class="chip">${t("year")} ${esc(yr)}</span>` : ""}
        <span class="chip lvl" id="lvl"></span>
      </div>
    </div>
    <div class="ring" role="img" aria-label="${t("average")}">
      <svg viewBox="0 0 160 160"><circle class="tr" cx="80" cy="80" r="68"/><circle class="fg" id="ringfg" cx="80" cy="80" r="68"/></svg>
      <div class="mid"><b id="ringnum">-</b><small>${t("average")}</small></div>
    </div>
  </section>

  <h2 class="pick">${t("chooseExam")}</h2>
  <nav class="tabs big" role="tablist" aria-label="${t("period")}">${ORDER.map(tabBtn).join("")}</nav>

  <div class="views" role="tablist">${[["card", IC2.doc, "tabCard"], ["analysis", IC2.bulb, "tabAnalysis"], ["progress", IC2.chart, "tabProgress"]].map(vBtn).join("")}</div>

  <div id="view"></div>

  <p class="foot">${t("footer")} &middot; ${t("credit")}${student.updatedAt?.toDate ? ` &middot; ${t("updated")}: ${student.updatedAt.toDate().toLocaleDateString(dateLocale())}` : ""}</p>`;

  app.querySelectorAll(".tab").forEach((b) => (b.onclick = () => { current = b.dataset.p; setActive(); renderView(true); }));
  app.querySelectorAll(".vbtn").forEach((b) => (b.onclick = () => { vw = b.dataset.v; setActive(); renderView(true); }));
  renderView(false);
}

function setActive() {
  app.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.p === current));
  app.querySelectorAll(".vbtn").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === vw));
}

function animateNumber(el, to, ms = 1400) {
  if (to == null) { el.textContent = "-"; return; }
  const t0 = performance.now();
  const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + "%"; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function renderView(swap) {
  const pk = current, avg = avgOf(pk);
  $("#view").className = swap ? "fade-swap" : "";
  if (vw === "card") cardView(pk);
  else if (vw === "analysis") analysisView(pk, avg);
  else progressView();

  const lv = avg == null ? null : avg >= 85 ? "excellent" : avg >= 75 ? "verygood" : avg >= 65 ? "good" : avg >= 50 ? "accepted" : "weak";
  const lvl = $("#lvl"); if (lvl) { lvl.textContent = lv ? evalText(lv) : ""; lvl.hidden = !lv; lvl.style.setProperty("--c", `var(${{ excellent: "--ok", verygood: "--vg", good: "--good", accepted: "--acc", weak: "--bad" }[lv] || "--indigo"})`); }
  countUps();
  const ring = $("#ringfg"), circ = 2 * Math.PI * 68;
  ring.style.strokeDasharray = circ;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ring.style.strokeDashoffset = avg == null ? circ : circ * (1 - Math.min(avg, 100) / 100);
    document.querySelectorAll(".bar i").forEach((b) => (b.style.width = b.dataset.w + "%"));
    document.querySelectorAll(".pcol").forEach((b) => b.style.setProperty("--h", b.dataset.h));
  }));
  animateNumber($("#ringnum"), avg);

  if (firstPaint) { firstPaint = false; if (avg != null && avg >= CELEBRATE_AT && !sessionStorage.getItem("svp.party")) { sessionStorage.setItem("svp.party", 1); setTimeout(party, 900); } }
}

/** On phones/tablets shrink the A4 sheet so it exactly fills the screen width (pinch-zoom still works for reading). */
function zoomToWidth() {
  const sh = document.querySelector("#cardwrap .sheet"), w = $("#cardwrap")?.clientWidth; if (!sh || !w) return;
  sh.style.zoom = w < 800 ? String(Math.max(0.3, w / 794)) : "";
}
addEventListener("resize", () => zoomToWidth());

/* ---------- page 1: the report card, exactly like the paper one ---------- */
function cardView(pk) {
  const d = build(student, pk);
  const cl = getCL();
  $("#view").innerHTML = d ? `
  <div class="cardbar">
    <p class="hint">${t("cardHint", { p: t(pk) })}</p>
    <div class="acts">
      <select id="cl" aria-label="${t("cardLang")}">${[["en", "English \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["fr", "Fran\u00E7ais \u00B7 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"], ["ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"]].map(([v, l]) => `<option value="${v}" ${v === cl ? "selected" : ""}>${l}</option>`).join("")}</select>
      <a class="btn primary" id="pdf" href="report.html?kind=${pk}${viewUid ? "&uid=" + encodeURIComponent(viewUid) : ""}" target="_blank" rel="noopener">${IC2.print}<span>${t("printPdf")}</span></a>
    </div>
  </div>
  <div class="cardwrap" id="cardwrap">${sheetHTML(student, d, school)}</div>` : `<div class="card empty">${t("noPeriods")}</div>`;
  if (!d) return;
  const fit = () => { fitSheets($("#cardwrap")); zoomToWidth(); };
  fit(); document.fonts?.ready.then(fit);
  $("#cl").onchange = () => { setCL($("#cl").value); cardView(current); };
}

/* ---------- page 2: result analysis (explanations + subject by subject) ---------- */
function analysisView(pk, avg) {
  const R = rows(pk), P = student.periods[pk];
  const pkPrev = prevKey(pk), prev = pkPrev ? avgOf(pkPrev) : null;
  const prevMap = new Map(pkPrev ? rows(pkPrev).map((r) => [r.s.key, r]) : []);
  const known = R.filter((r) => r.pct != null);
  const best = known.length ? known.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
  const worst = known.length ? known.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
  const lowOnes = known.filter((r) => r.pct < ATTENTION_BELOW);
  const delta = avg != null && prev != null ? avg - prev : null;
  const RS = subjSort === "high" ? [...R].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)) : subjSort === "low" ? [...R].sort((a, b) => (a.pct ?? 999) - (b.pct ?? 999)) : R;

  const status = Object.values(P.extras || {})[0];
  const totals = Object.entries(P.totals || {});
  const isPass = status && /pass|success|ناجح/i.test(status);
  const totalsTxt = totals.map(([k, v]) => `${t(k === "totalL" ? "totalL" : "total")}: <b>${num(v)}</b>`).join(" &nbsp; ");

  let fourth = "";
  if (status) fourth = `<div class="card stat"><div class="k">${t("result")}</div><div class="status"><div class="seal ${isPass ? "" : "fail"}"><svg viewBox="0 0 24 24"><path d="${isPass ? "M5 13l4 4L19 7" : "M6 6l12 12M18 6L6 18"}"/></svg></div><b>${esc(status)}</b></div></div>`;
  else if (totals.length) fourth = `<div class="card stat"><div class="k">${t("total")}</div><div class="v">${num(totals[0][1])}</div><div class="s">${totals.length > 1 ? totalsTxt : ""}</div></div>`;

  $("#view").innerHTML = `
  <div class="sec-h" style="margin-top:0"><h2>${t("tabAnalysis")}</h2><span>${t("anSub")}</span></div>
  <section class="card panel">${insightsHTML(R, avg, prevMap, pkPrev)}</section>
  <div class="stats" style="margin-top:1rem">
    <div class="card stat">${SI.avg}<div class="k">${t("average")}</div><div class="v" data-count="${avg ?? ""}">${avg == null ? "-" : num(avg) + "%"}</div>
      <div class="s ${delta == null ? "" : delta >= 0 ? "up" : "down"}">${delta == null ? "&nbsp;" : (delta >= 0 ? "+" : "") + num(delta) + "% " + t("vsPrev")}</div></div>
    <div class="card stat">${SI.best}<div class="k">${t("best")}</div><div class="v" style="font-size:1.3rem">${best ? esc(subjectText(best.s.key, best.s.label)) : "-"}</div><div class="s">${best ? num(best.pct, 0) + "%" : "&nbsp;"}</div></div>
    <div class="card stat">${SI.focus}<div class="k">${t("focus")}</div>${lowOnes.length
      ? `<div class="v down" style="font-size:1.3rem">${esc(subjectText(worst.s.key, worst.s.label))}</div><div class="s">${num(worst.pct, 0)}%</div>`
      : `<div class="v up" style="font-size:1.1rem">&#10003;</div><div class="s">${t("allGood", { n: ATTENTION_BELOW })}</div>`}</div>
    ${fourth}
  </div>
  <div class="sec-h"><h2>${t("subjByS")}</h2><span>${t("howRead")}</span>
    <div class="seg" role="group" aria-label="${t("sortBy")}">${["def", "high", "low"].map((k) => `<button type="button" data-s="${k}" aria-pressed="${subjSort === k}">${t("sort_" + k)}</button>`).join("")}</div></div>
  <div class="grid">${RS.map((r, i) => cardHTML(r, prevMap.get(r.s.key), i)).join("")}</div>`;
  document.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { subjSort = b.dataset.s; renderView(false); }));
}

/* ---------- page 3: progress over the year - one simple bar chart ---------- */
const pctTone = (p) => (p == null ? "--indigo" : p >= 85 ? "--ok" : p >= 75 ? "--vg" : p >= 65 ? "--good" : p >= 50 ? "--acc" : "--bad");
function progressView() {
  const keys = available();
  const subjects = new Map(); keys.forEach((k) => rows(k).forEach((r) => subjects.has(r.s.key) || subjects.set(r.s.key, r.s.label)));
  if (progSubj !== "avg" && !subjects.has(progSubj)) progSubj = "avg";
  const val = (k) => (progSubj === "avg" ? avgOf(k) : rows(k).find((r) => r.s.key === progSubj)?.pct ?? null);
  const series = keys.map((k) => [k, val(k)]), got = series.filter(([, v]) => v != null);
  const cols = series.map(([k, v]) => `<button type="button" class="pcol ${k === current ? "on" : ""}" data-p="${k}" data-h="${v == null ? 0 : Math.min(100, v).toFixed(1)}" style="--c:var(${pctTone(v)});--h:0" aria-label="${esc(t(k))}: ${v == null ? "-" : num(v, 0) + "%"}">
      <em>${v == null ? "-" : num(v, 0) + "%"}</em><span class="pt"><i></i></span><b>${t(k)}</b></button>`).join("");
  const legend = [["excellent", "--ok"], ["verygood", "--vg"], ["good", "--good"], ["accepted", "--acc"], ["weak", "--bad"]].map(([l, c]) => `<span><i style="background:var(${c})"></i>${evalText(l)}</span>`).join("");
  let trend = t("trendFirst");
  if (got.length >= 2) {
    const [pk1, a] = got[got.length - 2], b = got[got.length - 1][1];          // previous exam, latest exam
    const d = b - a;
    trend = Math.abs(d) < 1 ? t("trendSame", { prev: t(pk1) }) : d > 0 ? t("trendUp", { d: num(d, 0), prev: t(pk1) }) : t("trendDown", { d: num(-d, 0), prev: t(pk1) });
  }
  $("#view").innerHTML = `
  <section class="card panel prog">
    <div class="sec-h" style="margin-top:0"><h2>${t("progTitle")}</h2><span>${t("progSub")}</span></div>
    <div class="psel"><label for="psubj">${t("showFor")}</label>
      <select id="psubj"><option value="avg">${t("allSubjects")}</option>${[...subjects].map(([k, l]) => `<option value="${k}" ${k === progSubj ? "selected" : ""}>${esc(subjectText(k, l))}</option>`).join("")}</select></div>
    <div class="pchart" role="group" aria-label="${t("progTitle")}"><div class="pline" style="bottom:50%"><span>${t("passLine")}</span></div>${cols}</div>
    <div class="plegend">${legend}</div>
    <p class="trend">${esc(trend)}</p>
  </section>`;
  $("#psubj").onchange = () => { progSubj = $("#psubj").value; progressView(); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(".pcol").forEach((b) => b.style.setProperty("--h", b.dataset.h)))); };
  document.querySelectorAll(".pcol").forEach((b) => (b.onclick = () => { current = b.dataset.p; vw = "card"; setActive(); renderView(true); scrollTo({ top: $("#view").offsetTop - 140, behavior: "smooth" }); }));
}

function cardHTML({ s, m, pct }, prevRow, idx = 0) {
  const d = pct != null && prevRow?.pct != null ? pct - prevRow.pct : null;
  const f = s.fields, c = tone(s, pct);
  const pill = f.evaluation ? evalText(f.evaluation) : pct != null ? num(pct, 0) + "%" : "";
  const skip = new Set(["evaluation", m.path]);
  const chips = current.startsWith("month") ? [] : flatten(f).filter(([k, v]) => !skip.has(k) && v != null)
    .map(([k, v]) => [k === "score" && current === "term2" ? "score_year" : k, v]);
  return `<article class="card subj" style="--c:var(${c});--i:${idx}">
    <div class="top"><div class="tl">${subjIcon(s.key)}<h3>${esc(subjectText(s.key, s.label))}</h3></div>${pill ? `<span class="pill">${esc(pill)}</span>` : ""}</div>
    <div class="big"><b>${num(m.v)}</b>${m.max ? `<small>${t("outOf")} ${m.max}</small>` : ""}${d != null && Math.abs(d) >= 1 ? `<span class="delta ${d > 0 ? "up" : "down"}" title="${t("vsPrev")}">${d > 0 ? "&#9650;" : "&#9660;"} ${num(Math.abs(d), 0)}</span>` : ""}</div>
    ${pct != null ? `<div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i data-w="${Math.min(100, pct).toFixed(1)}"></i></div>` : ""}
    ${chips.length ? `<div class="det">${chips.map(([k, v]) => `<div><small>${esc(fieldText(k))}</small><b>${typeof v === "number" ? num(v) : esc(v)}</b></div>`).join("")}</div>` : ""}
    ${pct != null && pct < ATTENTION_BELOW ? `<div class="low-flag">&#9679; ${t("focus")}</div>` : ""}
  </article>`;
}

/* ---------- smart insights ---------- */
function insightsHTML(R, avg, prevMap, pkPrev) {
  const known = R.filter((r) => r.pct != null), out = [];
  const nm = (r) => subjectText(r.s.key, r.s.label), prevName = pkPrev ? t(pkPrev) : "";
  if (avg != null) {
    const [k, tone] = avg >= 85 ? ["insExcellent", "ok"] : avg >= 75 ? ["insVG", "vg"] : avg >= 65 ? ["insGood", "good"] : avg >= 50 ? ["insAcc", "acc"] : ["insWeak", "bad"];
    out.push([tone, t(k)]);
  }
  if (known.length) { const b = known.reduce((a, r) => (r.pct > a.pct ? r : a)); out.push(["ok", t("insBest", { s: nm(b), p: num(b.pct, 0) })]); }
  if (pkPrev) {
    const ch = known.map((r) => [r, prevMap.get(r.s.key)?.pct]).filter(([, p]) => p != null).map(([r, p]) => [r, r.pct - p]);
    const up = ch.filter(([, d]) => d >= 5).sort((a, b) => b[1] - a[1])[0], dn = ch.filter(([, d]) => d <= -5).sort((a, b) => a[1] - b[1])[0];
    if (up) out.push(["vg", t("insUp", { s: nm(up[0]), d: num(up[1], 0), prev: prevName })]);
    if (dn) out.push(["bad", t("insDown", { s: nm(dn[0]), d: num(Math.abs(dn[1]), 0), prev: prevName })]);
    if (!up && !dn && ch.length) out.push(["good", t("insSteady", { prev: prevName })]);
  }
  known.filter((r) => r.pct < ATTENTION_BELOW).forEach((r) => out.push(["bad", t("insFocus", { s: nm(r), p: num(r.pct, 0) })]));
  return `<ul class="ins">${out.map(([c, x], i) => `<li style="--c:var(--${c === "ok" ? "ok" : c === "vg" ? "vg" : c === "good" ? "good" : c === "acc" ? "acc" : "bad"});animation-delay:${i * 0.09}s"><i></i><span>${esc(x)}</span></li>`).join("")}</ul>`;
}

function countUps() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const to = parseFloat(el.dataset.count); if (isNaN(to)) return;
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3); el.textContent = num(to * e) + "%"; if (k < 1) requestAnimationFrame(step); })(t0);
  });
}

function party() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"); cv.className = "confetti"; document.body.appendChild(cv);
  const ctx = cv.getContext("2d"), dpr = devicePixelRatio || 1; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ["#c8414f", "#6f7dff", "#e8b64c", "#19b58a", "#ffffff"];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 14 - 4,
    s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0] }));
  const t0 = performance.now();
  (function f(now) {
    const el = now - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - el / 3200); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    el < 3200 ? requestAnimationFrame(f) : cv.remove();
  })(t0);
  toast(t("celebrate"));
}
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 3500); }

/* ------------------------------------------------------------------ chrome + session */
followUiLang();
applyI18n(); mountLangSwitch($("#lang"), () => { followUiLang(); if (student) render(); });
$("#theme").onclick = toggleTheme;
$("#out").onclick = async () => { await logout(); location.replace("index.html"); };

let idle; const bump = () => { clearTimeout(idle); idle = setTimeout(async () => { await logout(); location.replace("index.html?idle=1"); }, IDLE_MINUTES * 60000); };
["pointerdown", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, bump, { passive: true })); bump();

/* arrow-key navigation between period tabs */
app.addEventListener("keydown", (e) => {
  if (!e.target.closest?.(".tabs") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const tabs = [...app.querySelectorAll(".tab:not(:disabled)")], i = tabs.findIndex((b) => b.dataset.p === current);
  const step = (e.key === "ArrowRight") === (getLang() !== "ar") ? 1 : -1, n = tabs[(i + step + tabs.length) % tabs.length];
  n.click(); n.focus();
});

/* ---------- change-password dialog ---------- */
const dlg = $("#pwdlg"), pwAlert = $("#pwalert");
const pwMsg = (m) => { pwAlert.textContent = m; pwAlert.className = "alert show"; };
$("#pwbtn").onclick = () => { $("#pwform").reset(); pwAlert.className = "alert"; dlg.showModal(); $("#pw0").focus(); };
$("#pwcancel").onclick = () => dlg.close();
$("#pwform").addEventListener("submit", async (e) => {
  e.preventDefault(); pwAlert.className = "alert";
  const a = $("#pw0").value, b = $("#pw1").value, c = $("#pw2").value;
  if (!a || !b) return pwMsg(t("errEmpty"));
  if (b.length < 6) return pwMsg(t("pwShort"));
  if (b !== c) return pwMsg(t("pwMismatch"));
  if (a === b) return pwMsg(t("pwSame"));
  $("#pwsave").disabled = true;
  try { await changePassword(a, b); dlg.close(); toast(t("pwDone")); }
  catch (err) {
    pwMsg(["auth/invalid-credential", "auth/wrong-password"].includes(err.code) ? t("pwWrong") : err.code === "auth/requires-recent-login" ? t("pwRecent")
      : err.code === "auth/weak-password" ? t("pwShort") : err.code === "auth/too-many-requests" ? t("errMany") : t("errGeneric"));
  } finally { $("#pwsave").disabled = false; }
});

const viewUid = new URLSearchParams(location.search).get("uid");
onAuthStateChanged(auth, async (user) => {
  if (!user) { location.replace("index.html"); return; }
  const adm = await isAdmin(user);
  if (adm && !viewUid) { location.replace("admin.html"); return; }
  if (adm) {                                           // staff are viewing one student: add a way back
    $(".topbar .name").insertAdjacentHTML("afterend", `<a class="btn" href="admin.html"><span>${t("allStudents")}</span></a>`);
    $("#pwbtn").hidden = true;
  }
  try {
    [student, school] = await Promise.all([loadStudent(adm ? viewUid : user.uid), loadSchool()]);
    if (!student) { app.innerHTML = `<div class="card empty">${t("errNoData")}</div>`; return; }
    render();
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="card empty">${e.code === "permission-denied" ? t("errRules") : t("errNet")}</div>`;
  }
});
