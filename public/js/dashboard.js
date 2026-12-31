/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
import "./brand.js";
import "./fx.js";
import { auth, onAuthStateChanged, logout, loadStudent, loadSchool, changePassword, isAdmin } from "./firebase.js";
import * as M from "./marks.js";
import { applyI18n, mountLangSwitch, initTheme, toggleTheme, t, getLang, num, evalKey, evalText, subjectText, fieldText, dateLocale } from "./i18n.js";
import { MAX, ATTENTION_BELOW, CELEBRATE_AT, IDLE_MINUTES } from "./config.js";

initTheme();
const $ = (s) => document.querySelector(s);
const app = $("#app");
const ORDER = ["month1", "month2", "month3", "month4", "term1", "term2"];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let student = null, school = null, current = null, firstPaint = true, subjSort = "def";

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
  const first = (name || "").split(" ")[0];
  const stageT = t(student.stage);
  const yr = school?.academicYear?.en || "";
  const months = keys.filter((k) => k.startsWith("month")), terms = keys.filter((k) => k.startsWith("term"));
  const tabBtn = (k) => `<button class="tab" role="tab" data-p="${k}" aria-selected="${k === current}">${t(k)}</button>`;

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

  <nav class="tabs" role="tablist" aria-label="${t("period")}">
    ${months.map(tabBtn).join("")}${months.length && terms.length ? '<span class="sep"></span>' : ""}${terms.map(tabBtn).join("")}
  </nav>

  <div id="view"></div>

  <p class="foot">${t("footer")} &middot; ${t("credit")}${student.updatedAt?.toDate ? ` &middot; ${t("updated")}: ${student.updatedAt.toDate().toLocaleDateString(dateLocale())}` : ""}</p>`;

  app.querySelectorAll(".tab").forEach((b) => (b.onclick = () => { current = b.dataset.p; setActive(); renderView(true); }));
  renderView(false);
}

function setActive() { app.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.p === current)); }

function animateNumber(el, to, ms = 1400) {
  if (to == null) { el.textContent = "-"; return; }
  const t0 = performance.now();
  const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + "%"; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function renderView(swap) {
  const pk = current, R = rows(pk), P = student.periods[pk];
  const avg = avgOf(pk);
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
  if (status) fourth = `<div class="card stat"><div class="k">${t("result")}</div><div class="status"><div class="seal ${isPass ? "" : "fail"}"><svg viewBox="0 0 24 24"><path d="${isPass ? "M5 13l4 4L19 7" : "M6 6l12 12M18 6L6 18"}"/></svg></div><div><div class="v">${isPass ? t("pass") : /fail|راسب/i.test(status) ? t("fail") : esc(status)}</div><div class="s">${totalsTxt}</div></div></div></div>`;
  else if (totals.length) fourth = `<div class="card stat"><div class="k">${t("total")}</div><div class="v">${num(totals[0][1])}</div><div class="s">${totals.length > 1 ? totalsTxt : ""}</div></div>`;

  $("#view").className = swap ? "fade-swap" : "";
  $("#view").innerHTML = `
  <div class="stats">
    <div class="card stat">${SI.avg}<div class="k">${t("average")}</div><div class="v" data-count="${avg ?? ""}">${avg == null ? "-" : num(avg) + "%"}</div>
      <div class="s ${delta == null ? "" : delta >= 0 ? "up" : "down"}">${delta == null ? "&nbsp;" : (delta >= 0 ? "+" : "") + num(delta) + "% " + t("vsPrev")}</div></div>
    <div class="card stat">${SI.best}<div class="k">${t("best")}</div><div class="v" style="font-size:1.3rem">${best ? esc(subjectText(best.s.key, best.s.label)) : "-"}</div><div class="s">${best ? num(best.pct, 0) + "%" : "&nbsp;"}</div></div>
    <div class="card stat">${SI.focus}<div class="k">${t("focus")}</div>${lowOnes.length
      ? `<div class="v down" style="font-size:1.3rem">${esc(subjectText(worst.s.key, worst.s.label))}</div><div class="s">${num(worst.pct, 0)}%</div>`
      : `<div class="v up" style="font-size:1.1rem">&#10003;</div><div class="s">${t("allGood", { n: ATTENTION_BELOW })}</div>`}</div>
    ${fourth}
  </div>
  <div class="sec-h"><h2>${t("subjects")}</h2><span>${t(pk)}</span>
    <div class="seg" role="group" aria-label="${t("sortBy")}">${["def", "high", "low"].map((k) => `<button type="button" data-s="${k}" aria-pressed="${subjSort === k}">${t("sort_" + k)}</button>`).join("")}</div></div>
  <div class="grid">${RS.map((r, i) => cardHTML(r, prevMap.get(r.s.key), i)).join("")}</div>
  <section class="card panel" style="margin-top:1rem"><div class="sec-h" style="margin-top:0"><h2>${t("insights")}</h2><span>${t("insightsSub")}</span></div>${insightsHTML(R, avg, prevMap, pkPrev)}</section>
  <section class="card panel smart" id="smart" style="margin-top:1rem" aria-label="${t("smartTitle")}"></section>`;

  drawSmart();
  document.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { subjSort = b.dataset.s; renderView(false); }));
  const lv = avg == null ? null : avg >= 85 ? "excellent" : avg >= 75 ? "verygood" : avg >= 65 ? "good" : avg >= 50 ? "accepted" : "weak";
  const lvl = $("#lvl"); if (lvl) { lvl.textContent = lv ? evalText(lv) : ""; lvl.hidden = !lv; lvl.style.setProperty("--c", `var(${{ excellent: "--ok", verygood: "--vg", good: "--good", accepted: "--acc", weak: "--bad" }[lv] || "--indigo"})`); }
  countUps();
  /* animate ring + bars after paint */
  const ring = $("#ringfg"), circ = 2 * Math.PI * 68;
  ring.style.strokeDasharray = circ;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ring.style.strokeDashoffset = avg == null ? circ : circ * (1 - Math.min(avg, 100) / 100);
    document.querySelectorAll(".bar i").forEach((b) => (b.style.width = b.dataset.w + "%"));
  }));
  animateNumber($("#ringnum"), avg);

  if (firstPaint) { firstPaint = false; if (avg != null && avg >= CELEBRATE_AT && !sessionStorage.getItem("svp.party")) { sessionStorage.setItem("svp.party", 1); setTimeout(party, 900); } }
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
    ${spark(s.key)}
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

/* ---------- radar (SVG): this period vs previous ---------- */
function radarSVG(known, prevMap) {
  const N = known.length, C = 190, Rr = 120, ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
  const P = (i, v) => [C + Math.cos(ang(i)) * Rr * (Math.min(v, 100) / 100), C + Math.sin(ang(i)) * Rr * (Math.min(v, 100) / 100)];
  const poly = (vals) => vals.map((v, i) => P(i, v ?? 0).map((n) => n.toFixed(1)).join(",")).join(" ");
  const hasPrev = known.some((r) => prevMap.get(r.s.key)?.pct != null);
  const rings = [25, 50, 75, 100].map((p) => `<polygon class="rg" points="${poly(known.map(() => p))}"/>`).join("");
  const spokes = known.map((_, i) => { const [x, y] = P(i, 100); return `<line class="rg" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/>`; }).join("");
  const labels = known.map((r, i) => { const a = ang(i), x = C + Math.cos(a) * (Rr + 14), y = C + Math.sin(a) * (Rr + 14); const c = Math.cos(a);
    let n = subjectText(r.s.key, r.s.label); if (n.length > 15) n = n.slice(0, 14) + "\u2026";
    return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(c) < 0.25 ? "middle" : c > 0 ? "start" : "end"}">${esc(n)}</text>`; }).join("");
  const dots = known.map((r, i) => { const [x, y] = P(i, r.pct); return `<circle class="rdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"><title>${esc(subjectText(r.s.key, r.s.label))}: ${num(r.pct, 0)}%</title></circle>`; }).join("");
  return `<svg viewBox="0 0 380 380" role="img" aria-label="${t("balance")}" style="max-width:420px;margin:auto"><g class="axis">${rings}${spokes}${labels}</g>
    ${hasPrev ? `<polygon class="rprev" points="${poly(known.map((r) => prevMap.get(r.s.key)?.pct))}"/>` : ""}
    <polygon class="rnow" points="${poly(known.map((r) => r.pct))}"/>${dots}</svg>
    ${hasPrev ? `<div class="legend" style="justify-content:center"><span class="lg now"></span>${t("nowLegend")} <span class="lg prev"></span>${t("prevLegend")}</div>` : ""}`;
}

/* ---------- helpers: smooth curves, sparkline, count-up ---------- */
function smooth(pts, y0 = -1e9, y1 = 1e9) {              // pts: [[x,y] | null, ...]  (null = gap); control points are clamped so curves never overshoot
  let d = "", seg = [];
  const f = (n) => n.toFixed(1), flush = () => {
    if (!seg.length) return; d += `M${f(seg[0][0])} ${f(seg[0][1])}`;
    for (let i = 0; i < seg.length - 1; i++) {
      const p0 = seg[i - 1] || seg[i], p1 = seg[i], p2 = seg[i + 1], p3 = seg[i + 2] || p2;
      const cl = (v) => Math.min(y1, Math.max(y0, v));
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(cl(p1[1] + (p2[1] - p0[1]) / 6))} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(cl(p2[1] - (p3[1] - p1[1]) / 6))} ${f(p2[0])} ${f(p2[1])}`;
    }
    seg = [];
  };
  pts.forEach((p) => (p ? seg.push(p) : flush())); flush(); return d;
}
function spark(key) {
  const v = available().map((k) => rows(k).find((r) => r.s.key === key)?.pct ?? null), vs = v.filter((x) => x != null);
  if (vs.length < 2) return "";
  const W = 100, H = 26, lo = Math.min(...vs), rg = Math.max(Math.max(...vs) - lo, 10);
  const P = v.map((x, i) => (x == null ? null : [2 + (i * (W - 4)) / (v.length - 1), H - 3 - ((x - lo) / rg) * (H - 6)]));
  const last = [...P].reverse().find(Boolean);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${smooth(P)}"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.8"/></svg>`;
}
function countUps() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const to = parseFloat(el.dataset.count); if (isNaN(to)) return;
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3); el.textContent = num(to * e) + "%"; if (k < 1) requestAnimationFrame(step); })(t0);
  });
}

/* ---------- the Smart Chart: every subject + the average, one interactive graph ---------- */
const PAL = ["#6f7dff", "#e8b64c", "#19b58a", "#c8414f", "#b08cff", "#3fb4e8", "#f08a4b", "#e06bd0", "#8bd36f", "#f0708f"];
const hidden = new Set(); let smartDrawn = false;

function drawSmart() {
  const host = $("#smart"); if (!host) return;
  const keys = available(), n = keys.length;
  const subj = new Map(); keys.forEach((k) => rows(k).forEach((r) => { if (r.pct != null && !subj.has(r.s.key)) subj.set(r.s.key, r.s.label); }));
  const list = [...subj].map(([key, label], i) => ({ key, label, color: PAL[i % PAL.length], vals: keys.map((k) => rows(k).find((r) => r.s.key === key)?.pct ?? null) }));
  const avg = keys.map((k) => avgOf(k));
  if (!avg.some((v) => v != null)) { host.innerHTML = `<div class="empty">${t("noPeriods")}</div>`; return; }

  const all = [...avg, ...list.flatMap((s) => s.vals)].filter((v) => v != null);
  const lo = Math.max(0, Math.floor((Math.min(...all) - 8) / 20) * 20), hi = Math.max(100, Math.ceil(Math.max(...all) / 10) * 10);
  const W = 760, H = 330, L = 46, R = 26, T = 22, B = 46, colW = n > 1 ? (W - L - R) / (n - 1) : 140;
  const x = (i) => (n === 1 ? (L + W - R) / 2 : L + i * colW), y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const pts = (vals) => vals.map((v, i) => (v == null ? null : [x(i), y(v)]));
  const ticks = [], step = hi - lo <= 60 ? 10 : 20; for (let v = lo; v <= hi; v += step) ticks.push(v);
  const ci = keys.indexOf(current), avgPts = pts(avg), ap = smooth(avgPts, T, H - B), live = avgPts.filter(Boolean);
  const draw = smartDrawn ? "" : " draw";

  const known = rows(current).filter((r) => r.pct != null), pkPrev = prevKey(current);
  const prevMap = new Map(pkPrev ? rows(pkPrev).map((r) => [r.s.key, r]) : []);
  const side = known.length >= 3 ? `<aside class="sc-side"><h3>${t("snapshot")} &middot; ${t(current)}</h3>${radarSVG(known, prevMap)}</aside>` : "";

  host.innerHTML = `
  <div class="sec-h" style="margin-top:0"><h2>${t("smartTitle")}</h2><span>${t("smartSub")}</span></div>
  <div class="smart-grid ${side ? "" : "solo"}">
    <div class="sc-main">
      <div class="sc-wrap"><svg viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${t("smartTitle")}">
        <g class="axis">${ticks.map((v) => `<line class="gridl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke-dasharray="3 6"/><text x="${L - 9}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}%</text>`).join("")}
          ${keys.map((k, i) => `<text x="${x(i)}" y="${H - 16}" text-anchor="middle" ${i === ci ? 'style="fill:var(--text);font-weight:800"' : ""}>${t(k)}</text>`).join("")}</g>
        ${ci > -1 ? `<rect class="band" x="${x(ci) - colW / 2 + (n > 1 ? 0 : 0)}" y="${T - 6}" width="${colW}" height="${H - T - B + 12}" rx="14"/>` : ""}
        ${live.length > 1 ? `<path class="area" d="${ap}L${live[live.length - 1][0].toFixed(1)} ${H - B}L${live[0][0].toFixed(1)} ${H - B}Z"/>` : ""}
        ${list.map((s) => `<path class="sl${draw}" data-k="${s.key}" d="${smooth(pts(s.vals), T, H - B)}" style="stroke:${s.color}"/>`).join("")}
        <path class="avgl${draw}" d="${ap}"/>
        ${avgPts.map((p, i) => (p ? `<circle class="avgd" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === ci ? 7 : 5}"/>` : "")).join("")}
        <line id="xh" y1="${T - 6}" y2="${H - B + 6}" visibility="hidden"/><g id="hd"></g>
      </svg><div class="tip" id="tip" hidden></div></div>
      <div class="sc-chips"><button type="button" class="sc-chip avg" disabled><i style="background:linear-gradient(90deg,#6f7dff,#c8414f)"></i>${t("avgLine")}</button>
        ${list.map((s) => `<button type="button" class="sc-chip" data-k="${s.key}" style="--c:${s.color}" aria-pressed="${!hidden.has(s.key)}"><i></i>${esc(subjectText(s.key, s.label))}</button>`).join("")}
        <button type="button" class="sc-chip all" id="scAll">${t("resetAll")}</button></div>
    </div>${side}
  </div>`;

  host.querySelectorAll(".sl, .avgl").forEach((p) => p.style.setProperty("--len", Math.ceil(p.getTotalLength())));
  smartDrawn = true;

  const svg = host.querySelector("svg"), tip = $("#tip"), xh = $("#xh"), hd = $("#hd");
  const applyHidden = () => { host.querySelectorAll("[data-k]").forEach((el) => { const off = hidden.has(el.dataset.k); if (el.classList.contains("sl")) el.classList.toggle("off", off); else el.setAttribute("aria-pressed", !off); }); };
  applyHidden();
  host.querySelectorAll(".sc-chip[data-k]").forEach((b) => {
    b.onclick = () => { hidden.has(b.dataset.k) ? hidden.delete(b.dataset.k) : hidden.add(b.dataset.k); applyHidden(); };
    const on = (v) => () => { svg.classList.toggle("hl", v); const l = svg.querySelector(`.sl[data-k="${b.dataset.k}"]`); l && l.classList.toggle("on", v); };
    b.onpointerenter = on(true); b.onpointerleave = on(false); b.onfocus = on(true); b.onblur = on(false);
  });
  $("#scAll").onclick = () => { hidden.clear(); applyHidden(); };

  const show = (i) => {
    const vis = list.filter((s) => !hidden.has(s.key) && s.vals[i] != null);
    xh.setAttribute("x1", x(i)); xh.setAttribute("x2", x(i)); xh.setAttribute("visibility", "visible");
    hd.innerHTML = vis.map((s) => `<circle cx="${x(i)}" cy="${y(s.vals[i])}" r="5" fill="${s.color}" stroke="var(--surface-solid)" stroke-width="2"/>`).join("") + (avg[i] != null ? `<circle cx="${x(i)}" cy="${y(avg[i])}" r="8" class="avgd"/>` : "");
    const pk = prevKey(keys[i]), j = pk ? keys.indexOf(pk) : -1;
    tip.innerHTML = `<b>${t(keys[i])}</b><div class="tavg">${t("average")}: <strong>${avg[i] == null ? "-" : num(avg[i]) + "%"}</strong></div>` +
      [...vis].sort((a, b) => b.vals[i] - a.vals[i]).map((s) => { const d = j > -1 && s.vals[j] != null ? s.vals[i] - s.vals[j] : null;
        return `<div class="trow"><i style="background:${s.color}"></i><span>${esc(subjectText(s.key, s.label))}</span><em>${num(s.vals[i], 0)}%</em>${d != null && Math.abs(d) >= 1 ? `<small class="${d > 0 ? "up" : "down"}">${d > 0 ? "\u25B2" : "\u25BC"}${num(Math.abs(d), 0)}</small>` : ""}</div>`; }).join("");
    tip.hidden = false; const f = x(i) / W; tip.style.left = f * 100 + "%"; tip.style.transform = f > 0.62 ? "translateX(-104%)" : f < 0.38 ? "translateX(4%)" : "translateX(-50%)";
  };
  const hide = () => { xh.setAttribute("visibility", "hidden"); hd.innerHTML = ""; tip.hidden = true; };
  const idx = (e) => { const r = svg.getBoundingClientRect(); return n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width * W - L) / colW))); };
  const pick = (i) => { if (keys[i] === current) return; current = keys[i]; setActive(); renderView(true); };
  svg.onpointermove = (e) => show(idx(e)); svg.onpointerleave = hide; svg.onclick = (e) => pick(idx(e));
  let kb = Math.max(ci, 0);
  svg.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); kb = Math.max(0, Math.min(n - 1, kb + ((e.key === "ArrowRight") === (getLang() !== "ar") ? 1 : -1))); show(kb); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(kb); }
    else if (e.key === "Escape") hide();
  };
  svg.onblur = hide;
}

/* ---------- confetti (plays once per session for a high average) ---------- */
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
applyI18n(); mountLangSwitch($("#lang"), () => student && render());
$("#theme").onclick = toggleTheme;
$("#out").onclick = async () => { await logout(); location.replace("index.html"); };

let idle; const bump = () => { clearTimeout(idle); idle = setTimeout(async () => { await logout(); location.replace("index.html?idle=1"); }, IDLE_MINUTES * 60000); };
["pointerdown", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, bump, { passive: true })); bump();

/* arrow-key navigation between period tabs */
app.addEventListener("keydown", (e) => {
  if (!e.target.closest?.(".tabs") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const tabs = [...app.querySelectorAll(".tab")], i = tabs.findIndex((b) => b.dataset.p === current);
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
    $("#pwbtn").hidden = true; $("#rcard").href = "report.html?uid=" + encodeURIComponent(viewUid);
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
