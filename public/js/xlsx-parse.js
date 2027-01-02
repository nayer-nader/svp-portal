/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/**
 * xlsx-parse.js  (shared by the Node import tool AND the browser upload page)
 * Reads one SVP workbook and returns students keyed by username.
 *
 * Sheet naming convention (as in your files):
 *   Primary(4)_month(2)   Preparatory(1)_Term(1)   Primary(1)_Term(2)
 *   <Stage>(<grade>)_<month|Term>(<n>)
 *
 * Every sheet has identity columns first (User name, Password, Class, Ser_no,
 * Student name(ar), Student name(En/Fr)) followed by marks columns whose header
 * can span 1-3 rows (merged cells). We flatten the headers generically so new
 * subjects/columns work without code changes.
 */

const SHEET_RE = /^(Primary|Preparatory)\((\d)\)_(month|term)\((\d)\)$/i;
const IDENTITY = ['user name', 'password', 'class', 'ser_no', 'student name(ar)', 'student name(en/fr)'];

const cellValue = (c) => {
  let v = c && c.value;
  if (v && typeof v === 'object') {
    if ('result' in v) v = v.result;            // formula cell -> cached result
    else if (v.richText) v = v.richText.map((t) => t.text).join('');
    else if (v.text) v = v.text;                // hyperlink
  }
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'string') v = v.replace(/\s+/g, ' ').trim();
  if (v === '' || v === undefined) return null;
  return v;
};

const slug = (s) =>
  String(s).toLowerCase().replace(/\(|\)/g, ' ').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

/** "Term 1" -> term1, "Final exam" -> finalExam, "Semester(1)" -> semester1 */
const camel = (s) => {
  const parts = slug(s).split('_').filter(Boolean);
  return parts.map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join('');
};

/* Optional profile columns (any sheet, any position after the 6 identity columns). Header -> field name. */
const EXTRA = {
  birth_date: 'birthDate', date_of_birth: 'birthDate', dob: 'birthDate', gender: 'gender', sex: 'gender', nationality: 'nationality', student_religion: 'religion', religion_of_student: 'religion', faith: 'religion', // NOTE: a plain "Religion" column is a SUBJECT, never a profile field
  seat_no: 'seatNo', seat_number: 'seatNo', sitn: 'seatNo', absence: 'absences', absences: 'absences', absent_days: 'absences',
  teacher_comment: 'teacherComment', comment: 'teacherComment', remarks: 'teacherComment', note: 'teacherComment',
};
const round = (n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);

function parseSheetName(name) {
  const m = SHEET_RE.exec(name.trim());
  if (!m) return null;
  const kind = m[3].toLowerCase();
  return {
    stage: m[1].toLowerCase() === 'primary' ? 'primary' : 'preparatory',
    grade: Number(m[2]),
    period: `${kind}${m[4]}`,        // month1..4 / term1 / term2
    kind,
  };
}

function parseSheet(ws) {
  // 1) locate first data row = first row whose column D (Ser_no) is numeric and column A non-empty
  let firstData = null;
  for (let r = 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    if (typeof cellValue(row.getCell(4)) === 'number' && cellValue(row.getCell(1))) { firstData = r; break; }
  }
  if (!firstData) return { students: [], warnings: ['no student rows found'] };
  const headerRows = firstData - 1;
  const colCount = ws.columnCount;

  // 2) forward-fill header levels across merged cells (exceljs returns master value for merged cells)
  const levels = [];
  for (let h = 1; h <= headerRows; h++) {
    const arr = [];
    for (let c = 1; c <= colCount; c++) arr.push(cellValue(ws.getRow(h).getCell(c)));
    levels.push(arr);
  }
  // Horizontal merges only fill the merged range already; for un-merged blanks keep blank.
  const columns = [];
  for (let c = 0; c < colCount; c++) {
    const path = [];
    levels.forEach((lv) => {
      const v = lv[c];
      if (v != null && String(path[path.length - 1]).toLowerCase() !== String(v).toLowerCase()) path.push(String(v));
    });
    columns.push(path);
  }

  const students = [];
  for (let r = firstData; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const username = cellValue(row.getCell(1));
    if (!username) continue;
    const identity = {
      username: String(username).trim(),
      password: String(cellValue(row.getCell(2)) ?? '').trim(),
      classLetter: String(cellValue(row.getCell(3)) ?? '').trim(),
      serNo: cellValue(row.getCell(4)),
      nameAr: String(cellValue(row.getCell(5)) ?? '').trim(),
      nameEn: String(cellValue(row.getCell(6)) ?? '').trim(),
    };

    // 3) marks: columns 7.. grouped by level-1 header (subject / TOTAL / Message)
    const subjects = [];       // ordered list
    const index = new Map();
    const totals = {};
    const extras = {};
    const profile = {};
    for (let c = 6; c < colCount; c++) {
      const path = columns[c];
      if (!path.length) continue;
      const val = cellValue(row.getCell(c + 1));
      if (val === null) continue;
      const head = path[0];
      const rest = path.slice(1).map(camel);
      const value = typeof val === 'number' ? round(val) : val;
      const ex = EXTRA[slug(head)];
      if (ex && rest.length === 0) { profile[ex] = ex === 'birthDate' && typeof value === 'string' ? value.slice(0, 10) : value; continue; }

      if (/^total/i.test(head) && rest.length === 0) { totals[camel(head)] = value; continue; }   // TOTAL, TOTAL (L)
      if (/^message$/i.test(head)) { extras[rest.length ? rest.join('_') : 'message'] = value; continue; }

      if (!index.has(head)) {
        const s = { key: camel(head) || slug(head), label: head, fields: {} };
        index.set(head, s); subjects.push(s);
      }
      const s = index.get(head);
      if (rest.length === 0) s.fields.score = value;                       // month sheets: single mark
      else {
        let o = s.fields;
        rest.forEach((k, i) => { if (i === rest.length - 1) o[k] = value; else o = (o[k] = typeof o[k] === 'object' && o[k] ? o[k] : {}); });
      }
    }
    // month1 style columns where level-2 is a plain number (e.g. "Term 1" => 70) end up as fields.term1 = 70
    students.push({ ...identity, profile, data: { subjects, totals, extras } });
  }
  return { students, warnings: [] };
}

/**
 * @returns {{ students: Map<string, object>, info: object, warnings: string[] }}
 */
export function parseWorkbookObject(wb, label = 'workbook') {
  const warnings = [];
  const out = new Map();

  // --- school info -------------------------------------------------------
  const info = {};
  const bi = wb.getWorksheet('Basic Information');
  if (bi) {
    bi.eachRow((row) => {
      const k = cellValue(row.getCell(1));
      if (!k) return;
      const key = camel(String(k).replace(':', ''));
      info[key] = { fr: cellValue(row.getCell(2)), en: cellValue(row.getCell(3)) };
    });
  }

  for (const ws of wb.worksheets) {
    if (ws.name === 'Basic Information') continue;
    const meta = parseSheetName(ws.name);
    if (!meta) { warnings.push(`${label}: sheet "${ws.name}" skipped (name not recognised)`); continue; }
    const { students, warnings: w } = parseSheet(ws);
    w.forEach((x) => warnings.push(`${ws.name}: ${x}`));

    for (const s of students) {
      let rec = out.get(s.username);
      if (!rec) {
        rec = {
          username: s.username, password: s.password, classLetter: s.classLetter, serNo: s.serNo,
          nameAr: s.nameAr, nameEn: s.nameEn, stage: meta.stage, grade: meta.grade, periods: {}, ...s.profile,
        };
        out.set(s.username, rec);
        const prefix = s.username.charAt(0);
        if (/\d/.test(prefix) && Number(prefix) !== meta.grade)
          warnings.push(`${s.username}: username starts with "${prefix}" but sheet "${ws.name}" is grade ${meta.grade} (check for copy-paste in Excel)`);
      } else {
        if (rec.password !== s.password) warnings.push(`${s.username}: different password in sheet "${ws.name}" (using first one found)`);
        if (rec.stage !== meta.stage || rec.grade !== meta.grade)
          warnings.push(`${s.username}: appears in several grades (${rec.stage} ${rec.grade} and ${meta.stage} ${meta.grade}) - usernames must be unique`);
      }
      for (const [k, v] of Object.entries(s.profile)) if (rec[k] == null) rec[k] = v;
      // keep only this period's data keyed under periods[<grade>] to allow grade 1 & 3 sharing one file
      rec.periods[meta.period] = s.data;
    }
  }
  return { students: out, info, warnings };
}

export { parseSheetName, camel };

/**
 * Merge the results of several workbooks (same student may appear in many files / sheets) and validate them.
 * Used by BOTH the command-line importer and the browser upload page, so the rules are identical.
 * @param {Array<{students: Map, info: object, warnings: string[]}>} results  outputs of parseWorkbookObject
 * @param {(username:string)=>string} emailFor
 */
export function mergeAndValidate(results, emailFor) {
  const students = new Map(); let info = {}; const warnings = [], errors = [];
  for (const r of results) {
    warnings.push(...r.warnings);
    if (Object.keys(r.info).length) info = r.info;
    for (const [u, rec] of r.students) {
      if (students.has(u)) {
        const prev = students.get(u);
        if (prev.stage !== rec.stage || prev.grade !== rec.grade) { warnings.push(`DUPLICATE username "${u}" in different grades/files - second one skipped`); continue; }
        Object.assign(prev.periods, rec.periods);
      } else students.set(u, rec);
    }
  }
  const emails = new Map();
  for (const s of students.values()) {
    if (!s.password || String(s.password).length < 6) errors.push(`${s.username}: password missing or shorter than 6 characters (Firebase minimum)`);
    if (!/^[A-Za-z0-9._-]+$/.test(s.username)) errors.push(`${s.username}: username may only contain letters, digits, dot, dash, underscore`);
    if (!Object.keys(s.periods).length) errors.push(`${s.username}: no marks found`);
    const em = emailFor(s.username);
    if (emails.has(em)) errors.push(`${s.username}: collides with ${emails.get(em)} (usernames are case-insensitive)`);
    emails.set(em, s.username);
  }
  const bad = new Set(errors.map((e) => e.split(':')[0]));
  const good = [...students.values()].filter((s) => !bad.has(s.username));
  return { students, info, warnings: [...new Set(warnings)], errors, good };
}
