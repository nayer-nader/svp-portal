/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Shared marks logic (used by the student dashboard and the admin console).
   Pure functions: they take a student document and return numbers - easy to test. */
import { MAX } from "./config.js";

/* Chronological order of the school year: two months, Term 1, two months, Term 2. */
export const ORDER = ["month1", "month2", "term1", "month3", "month4", "term2"];

/** Headline number of a subject for a period, its maximum (if known) and which field it came from. */
export function mainOf(st, pk, s) {
  const f = s.fields, ck = `${st.stage}${st.grade}.${pk}.${s.key}`, custom = (k) => MAX.custom[ck] ?? k;
  if (pk.startsWith("month")) return { v: f.score, max: MAX.month, path: "score" };
  if (pk === "term2" && f.term2 && f.term2.total != null) return { v: f.term2.total, max: custom(MAX.termTotal), path: "term2.total" };
  if (f.total != null) return { v: f.total, max: custom(MAX.termTotal), path: "total" };
  return { v: f.score, max: MAX.custom[ck] ?? null, path: "score" };
}
export const pctOf = (m) => (m.v != null && m.max ? (m.v / m.max) * 100 : null);

export const rowsOf = (st, pk) => (st.periods?.[pk]?.subjects || []).map((s) => {
  const m = mainOf(st, pk, s); return { s, m, pct: pctOf(m) };
});
export function avgOf(st, pk) {
  const p = rowsOf(st, pk).filter((r) => r.pct != null);
  return p.length ? p.reduce((a, r) => a + r.pct, 0) / p.length : null;
}
export const periodsOf = (st) => ORDER.filter((k) => st.periods?.[k]);
export const latestOf = (st) => { const p = periodsOf(st); return p.length ? p[p.length - 1] : null; };
export const statusOf = (st, pk) => Object.values(st.periods?.[pk]?.extras || {})[0] ?? null;

/** The exam that came just before `pk` among the ones this student has (used for "up / down" comparisons). */
export const prevOf = (st, pk) => { const ps = periodsOf(st), i = ps.indexOf(pk); return i > 0 ? ps[i - 1] : null; };
