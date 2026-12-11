/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Registers the service worker so the portal can be installed on a phone / PC. */
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
