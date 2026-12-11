/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
import "./brand.js";
import "./fx.js";
import { login, auth, onAuthStateChanged, isAdmin } from "./firebase.js";
import { applyI18n, mountLangSwitch, initTheme, toggleTheme, t } from "./i18n.js";
import { MAX_ATTEMPTS, LOCK_SECONDS } from "./config.js";

initTheme();
const $ = (id) => document.getElementById(id);
const form = $("form"), alertBox = $("alert"), u = $("u"), p = $("p"), goBtn = $("go");

/* pen animation: measure each path so it draws exactly once; replay only on first visit of the session */
document.querySelectorAll(".pen path").forEach((el) => el.style.setProperty("--len", Math.ceil(el.getTotalLength())));
if (sessionStorage.getItem("svp.intro")) document.body.classList.add("skip-intro");
sessionStorage.setItem("svp.intro", "1");

const refresh = () => { $("eye").textContent = t(p.type === "password" ? "show" : "hide"); };
applyI18n(); refresh(); mountLangSwitch($("lang"), refresh);
$("theme").onclick = toggleTheme;
const caps = $("caps"), capsCheck = (e) => caps.classList.toggle("show", !!e.getModifierState && e.getModifierState("CapsLock"));
p.addEventListener("keydown", capsCheck); p.addEventListener("keyup", capsCheck); p.addEventListener("blur", () => caps.classList.remove("show"));
$("eye").onclick = () => { p.type = p.type === "password" ? "text" : "password"; refresh(); };

if (new URLSearchParams(location.search).has("idle")) show(t("idleWarn"), true);

/* already signed in? go straight to the dashboard */
onAuthStateChanged(auth, async (user) => { if (user && !window.__signingIn) location.replace((await isAdmin(user)) ? "admin.html" : "dashboard.html"); });

function show(msg, info = false) {
  alertBox.textContent = msg; alertBox.className = "alert show" + (info ? " info" : "");
  if (!info) { void alertBox.offsetWidth; }
}
const clear = () => (alertBox.className = "alert");

let fails = Number(sessionStorage.getItem("svp.fails") || 0);
let lockUntil = Number(sessionStorage.getItem("svp.lock") || 0);
let timer;
function tickLock() {
  const left = Math.ceil((lockUntil - Date.now()) / 1000);
  if (left > 0) { goBtn.disabled = true; show(t("errLocked", { s: left })); timer = setTimeout(tickLock, 1000); }
  else { goBtn.disabled = false; clear(); fails = 0; sessionStorage.setItem("svp.fails", 0); }
}
if (lockUntil > Date.now()) tickLock();

function errorText(code) {
  switch (code) {
    case "auth/invalid-credential": case "auth/wrong-password": case "auth/user-not-found": case "auth/invalid-email": return t("errCreds");
    case "auth/too-many-requests": return t("errMany");
    case "auth/network-request-failed": return t("errNet");
    case "auth/user-disabled": return t("errDisabled");
    default: return t("errGeneric");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault(); clear();
  const user = u.value.trim(), pass = p.value;
  if (!user || !pass) { show(t("errEmpty")); (user ? p : u).focus(); return; }
  if (Date.now() < lockUntil) return;
  goBtn.disabled = true; goBtn.classList.add("loading"); $("golbl").textContent = t("signingIn");
  window.__signingIn = true;
  try {
    const cred = await login(user, pass, $("remember").checked);
    sessionStorage.removeItem("svp.fails");
    location.replace((await isAdmin(cred.user)) ? "admin.html" : "dashboard.html");
  } catch (err) {
    window.__signingIn = false;
    show(errorText(err.code)); p.value = ""; p.focus();
    if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(err.code) && ++fails >= MAX_ATTEMPTS) {
      lockUntil = Date.now() + LOCK_SECONDS * 1000; sessionStorage.setItem("svp.lock", lockUntil); tickLock();
    }
    sessionStorage.setItem("svp.fails", fails);
    goBtn.classList.remove("loading"); $("golbl").textContent = t("signIn");
    if (Date.now() >= lockUntil) goBtn.disabled = false;
  }
});
