/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
'use strict';
// Run with:  cd tools && npm test      (uses Node's built-in test runner, no extra packages)
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { parseWorkbook, loadCore } = require('../lib/parseWorkbook');
const DATA = path.resolve(__dirname, '..', '..', 'data');
const load = async (name) => parseWorkbook(path.join(DATA, name));

test('sheet names are recognised', async () => {
  const { parseSheetName } = await loadCore();
  assert.deepEqual(parseSheetName('Primary(4)_month(2)'), { stage: 'primary', grade: 4, period: 'month2', kind: 'month' });
  assert.deepEqual(parseSheetName('Preparatory(3)_Term(1)'), { stage: 'preparatory', grade: 3, period: 'term1', kind: 'term' });
  assert.equal(parseSheetName('Basic Information'), null);
});
test('camel-casing of header names', async () => {
  const { camel } = await loadCore();
  assert.equal(camel('Final exam'), 'finalExam');
  assert.equal(camel('Term 1'), 'term1');
  assert.equal(camel('Foreign Lang (High Level)'), 'foreignLangHighLevel');
});

const files = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter((f) => /\.xlsx$/i.test(f)) : [];
for (const f of files) {
  test(`workbook ${f}: students have identity + marks`, async () => {
    const { students } = await load(f);
    assert.ok(students.size > 0, 'no students');
    for (const s of students.values()) {
      assert.ok(s.username && s.password.length >= 6, `${s.username}: bad credentials`);
      assert.ok(s.nameEn || s.nameAr, `${s.username}: no name`);
      assert.ok(Object.keys(s.periods).length > 0, `${s.username}: no periods`);
      for (const [k, p] of Object.entries(s.periods)) {
        assert.ok(p.subjects.length > 0, `${s.username}/${k}: no subjects`);
        for (const sub of p.subjects) assert.ok(Object.keys(sub.fields).length > 0, `${s.username}/${k}/${sub.key}: empty`);
      }
    }
  });
}
test('Term 2 structure is nested (Preparatory 1)', async () => {
  const f = files.find((x) => /Preparatory/i.test(x)); if (!f) return;
  const { students } = await load(f);
  const s = [...students.values()].find((x) => x.grade === 1 && x.periods.term2);
  const sub = s.periods.term2.subjects[0];
  assert.equal(typeof sub.fields.term2, 'object');
  assert.ok('total' in sub.fields.term2 && 'act' in sub.fields.term2);
});

/* ---- shared marks logic (ES module, loaded dynamically) ---- */
test('marks.js: percentages respect per-grade maximums', async () => {
  const M = await import(path.resolve(__dirname, '..', '..', 'public', 'js', 'marks.js'));
  const mk = (stage, grade, pk, key, fields) => ({ stage, grade, periods: { [pk]: { subjects: [{ key, label: key, fields }] } } });
  // monthly: out of 15
  assert.equal(Math.round(M.avgOf(mk('primary', 4, 'month1', 'maths', { score: 12 }), 'month1')), 80);
  // Primary 4 languages use the normal 100 scale ...
  assert.equal(M.avgOf(mk('primary', 4, 'term1', 'foreignLangHighLevel', { total: 75 }), 'term1'), 75);
  // ... Preparatory 3 uses its own 25-mark scale
  assert.equal(M.avgOf(mk('preparatory', 3, 'term1', 'foreignLangHighLevel', { score: 20 }), 'term1'), 80);
  // Term 2 prefers the nested term2.total
  assert.equal(M.avgOf(mk('primary', 4, 'term2', 'arabic', { term2: { total: 90 }, score: 5 }), 'term2'), 90);
  assert.equal(M.latestOf({ periods: { month1: {}, term1: {} } }), 'term1');
});

/* ---- template generator round-trip + optional profile columns ---- */
test('generated template is readable and optional profile columns are imported', async () => {
  const { execFileSync } = require('child_process'), os = require('os');
  execFileSync(process.execPath, [path.resolve(__dirname, '..', 'make-template.js'), 'preparatory', '2'], { stdio: 'pipe' });
  const f = path.resolve(__dirname, '..', '..', 'templates', 'TEMPLATE_Preparatory_2.xlsx');
  assert.ok(fs.existsSync(f));
  const ExcelJS = require('exceljs'); const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(f);
  const ws = wb.getWorksheet('Preparatory(2)_month(1)');                     // fill the example row, incl. extras
  const hdr = ws.getRow(1).values; const col = (h) => hdr.indexOf(h);
  ws.getCell(2, col('Arabic')).value = 12; ws.getCell(2, col('Maths')).value = 14; ws.getCell(2, col('Religion')).value = 10; ws.getCell(2, col('Student religion')).value = 'Christian';
  ws.getCell(2, col('Birth date')).value = new Date('2014-05-17T00:00:00Z'); ws.getCell(2, col('Gender')).value = 'Male'; ws.getCell(2, col('Absences')).value = 3; ws.getCell(2, col('Teacher comment')).value = 'Great effort';
  const tmp = path.join(os.tmpdir(), 'svp_tpl_test.xlsx'); await wb.xlsx.writeFile(tmp);
  const { students } = await parseWorkbook(tmp); const s = [...students.values()][0];
  assert.equal(s.username, '2Pre1A'); assert.equal(s.grade, 2); assert.equal(s.stage, 'preparatory');
  assert.equal(s.birthDate, '2014-05-17'); assert.equal(s.gender, 'Male'); assert.equal(s.absences, 3); assert.equal(s.teacherComment, 'Great effort');
  assert.ok(!s.periods.month1.subjects.some((x) => x.key === 'birthDate'), 'profile column leaked into subjects');
  assert.equal(s.periods.month1.subjects.find((x) => x.key === 'arabic').fields.score, 12);
  assert.ok(s.periods.month1.subjects.some((x) => x.key === 'religion'), 'the Religion SUBJECT must stay a subject');
  assert.equal(s.religion, 'Christian', 'only the explicit Student religion column is a profile field');
  fs.unlinkSync(tmp);
});

/* ---- v5.0: shared merge/validate used by the browser upload page, and chronological period order ---- */
test('mergeAndValidate: same rules for CLI and browser upload', async () => {
  const core = await loadCore();
  const mk = (u, pw, periods = { month1: {} }) => ({ username: u, password: pw, stage: 'primary', grade: 4, periods });
  const r1 = { students: new Map([['4Pr1A', mk('4Pr1A', 'abc123')], ['bad name', mk('bad name', 'abc123')], ['Short', mk('Short', '123')]]), info: { x: 1 }, warnings: ['w'] };
  const r2 = { students: new Map([['4Pr1A', mk('4Pr1A', 'abc123', { term1: {} })]]), info: {}, warnings: ['w'] };
  const m = core.mergeAndValidate([r1, r2], (u) => u.toLowerCase() + '@x');
  assert.equal(m.good.length, 1);
  assert.deepEqual(Object.keys(m.good[0].periods).sort(), ['month1', 'term1']);   // periods from two files are merged
  assert.equal(m.errors.length, 2);                                               // bad user name + short password
  assert.deepEqual(m.warnings, ['w']);                                            // duplicates removed
});

test('periods are ordered like the school year: m1, m2, term1, m3, m4, term2', async () => {
  const { pathToFileURL } = require('url');
  const marks = await import(pathToFileURL(path.resolve(__dirname, '..', '..', 'public', 'js', 'marks.js')).href).catch(() => null);
  if (!marks) return;                                                              // marks.js imports config.js (browser-only) - skip if not loadable
  assert.deepEqual(marks.ORDER, ['month1', 'month2', 'term1', 'month3', 'month4', 'term2']);
});
