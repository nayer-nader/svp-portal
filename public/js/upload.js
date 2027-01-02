/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Staff page: drop the school Excel files -> check them -> publish to the website. No command line needed. */
import "./brand.js";
import { auth, onAuthStateChanged, isAdmin } from "./firebase.js";
import { applyI18n, mountLangSwitch, initTheme, toggleTheme, t } from "./i18n.js";
import { parseWorkbookObject, mergeAndValidate } from "./xlsx-parse.js";
import { publish, emailFor } from "./uploader.js";

initTheme();
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let files = [];                       // [{name, result?, error?}]
let busy = false, done = null;

const step = (n) => ["s1", "s2", "s3"].forEach((id, i) => $("#" + id).classList.toggle("on", i + 1 <= n));

async function addFiles(list) {
  for (const f of list) {
    if (!/\.xlsx$/i.test(f.name) || f.name.startsWith("~$")) continue;
    files = files.filter((x) => x.name !== f.name);
    try {
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await f.arrayBuffer());
      files.push({ name: f.name, result: parseWorkbookObject(wb, f.name) });
    } catch (e) { console.error(e); files.push({ name: f.name, error: e.message }); }
  }
  done = null; paint();
}

function paint() {
  const ok = files.filter((f) => f.result), m = mergeAndValidate(ok.map((f) => f.result), emailFor);
  step(done ? 3 : files.length ? 2 : 1);
  const by = {}; m.good.forEach((s) => { const k = `${t(s.stage)} ${s.grade}`; by[k] = (by[k] || 0) + 1; });
  $("#out").innerHTML = !files.length ? "" : `
  <section class="card panel">
    <ul class="flist">${files.map((f, i) => `<li class="${f.error ? "bad" : ""}"><b>${esc(f.name)}</b><span>${f.error ? t("upBadFile") : t("upFound", { n: f.result.students.size })}</span><button type="button" class="btn txt" data-rm="${i}">${t("upRemove")}</button></li>`).join("")}</ul>
    ${m.good.length ? `<h3 style="margin:1rem 0 .4rem">${t("upFound", { n: m.good.length })}</h3><div class="chips">${Object.entries(by).map(([k, n]) => `<span class="chip">${esc(k)}: <b>${n}</b></span>`).join("")}</div>` : ok.length ? `<div class="alert show">${t("upNoFiles")}</div>` : ""}
    ${m.errors.length ? `<div class="alert show" style="margin-top:1rem"><b>${t("upErr")}</b><ul class="nl">${m.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}
    ${m.warnings.length ? `<details class="warn"><summary>${t("upWarn")} (${m.warnings.length})</summary><ul class="nl">${m.warnings.map((e) => `<li>${esc(e)}</li>`).join("")}</ul></details>` : ""}
    ${m.good.length && !done ? `<p class="muted">${t("upNewPw")}</p><div id="prog" class="pbar" hidden><i></i><span></span></div>
      <button class="btn primary big" id="go" type="button" ${busy ? "disabled" : ""}>${t("upPublish")}</button>` : ""}
    ${done ? resultHTML() : ""}
  </section>`;
  $("#out").querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { files.splice(+b.dataset.rm, 1); done = null; paint(); }));
  const go = $("#go"); if (go) go.onclick = () => run(m);
}

function resultHTML() {
  const { created, updated, failed, stopped } = done, perm = failed.some((f) => f.code === "permission-denied");
  return `<div class="done ${failed.length ? "part" : ""}"><h3>${failed.length ? "" : "&#10003; "}${t("upDone")}</h3><p>${t("upResult", { c: created, u: updated, f: failed.length })}</p>
    ${stopped ? `<div class="alert show">${t("upLimit")}</div>` : ""}${perm ? `<div class="alert show">${t("upRules")}</div>` : ""}
    ${failed.length ? `<h4>${t("upFailedList")}</h4><ul class="nl">${failed.slice(0, 40).map((f) => `<li><b>${esc(f.username)}</b> - ${esc(f.code)}</li>`).join("")}</ul>` : ""}
    <button class="btn" id="again" type="button">${t("upAgain")}</button> <a class="btn primary" href="admin.html">${t("backBtn")}</a></div>`;
}

async function run(m) {
  busy = true; $("#go").disabled = true; const pg = $("#prog"); pg.hidden = false;
  try {
    done = await publish(m.good, m.info, (a, b) => { pg.querySelector("i").style.width = (b ? (a / b) * 100 : 0) + "%"; pg.querySelector("span").textContent = t("upPublishing", { a: Math.min(a + 1, b), b }); });
  } catch (e) { console.error(e); done = { created: 0, updated: 0, failed: m.good.map((s) => ({ username: s.username, code: e.code || "error" })), stopped: false }; }
  busy = false; paint();
  const again = $("#again"); if (again) again.onclick = () => { files = []; done = null; paint(); };
}

const drop = $("#drop"), inp = $("#files");
inp.onchange = () => { addFiles([...inp.files]); inp.value = ""; };
["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (ev) => addFiles([...ev.dataTransfer.files]));
drop.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); inp.click(); } });

applyI18n(); mountLangSwitch($("#lang"), () => paint()); $("#theme").onclick = toggleTheme;
onAuthStateChanged(auth, async (u) => {
  if (!u) return location.replace("index.html");
  if (!(await isAdmin(u))) return location.replace("dashboard.html");
});
