/* Nayer Nader was coding here.
   fx.js - small interface effects shared by every page (cursor spotlight on cards, header shadow on scroll). */
let raf = 0;
addEventListener("pointermove", (e) => {
  if (raf || e.pointerType === "touch") return;
  raf = requestAnimationFrame(() => {
    raf = 0; const c = e.target.closest?.(".card"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  });
}, { passive: true });
const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
