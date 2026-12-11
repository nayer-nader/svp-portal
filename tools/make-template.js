/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
'use strict';
/* make-template.js - creates a ready-to-fill Excel file in the exact format the importer reads.
     node make-template.js <primary|preparatory> <grade>      ->  templates/TEMPLATE_<Stage>_<grade>.xlsx
   (It goes into /templates, NOT /data, so the example student is never imported by accident.) */
const ExcelJS = require('exceljs'), fs = require('fs'), path = require('path');
const stage = (process.argv[2] || 'primary').toLowerCase(), grade = Number(process.argv[3] || 4);
if (!['primary', 'preparatory'].includes(stage) || !(grade >= 1 && grade <= 6)) { console.error('Usage: node make-template.js <primary|preparatory> <grade 1-6>'); process.exit(1); }
const Stage = stage[0].toUpperCase() + stage.slice(1);
const SUBJ = stage === 'primary' ? ['Arabic', 'Foreign Lang(1)', 'Foreign Lang(2)', 'Maths', 'Science', 'S. Studies', 'Religion', 'Art', 'Info. Tech.']
  : ['Arabic', 'Foreign Lang(1)', 'Foreign Lang(2)', 'Maths', 'Science', 'S. Studies', 'Info. Tech.', 'Art', 'Religion', 'Prof. skills'];
const ID = ['User name', 'Password', 'Class', 'Ser_no', 'Student name(ar)', 'Student name(En/Fr)'];
const EXTRA = ['Birth date', 'Gender', 'Nationality', 'Student religion', 'Seat no', 'Absences', 'Teacher comment'];
const wb = new ExcelJS.Workbook();
const bi = wb.addWorksheet('Basic Information');
[['School name', 'Saint Vincent de Paul', 'Saint Vincent de Paul'], ['Academic year', '2026 / 2027', '2026 / 2027']].forEach((r) => bi.addRow(r));
const user = `${grade}${stage === 'primary' ? 'Pr' : 'Pre'}1A`;
const style = (cell) => { cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF232B9A' } }; cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; };
const idCols = (ws, rows) => ID.forEach((h, i) => { ws.getCell(1, i + 1).value = h; if (rows > 1) ws.mergeCells(1, i + 1, rows, i + 1); style(ws.getCell(1, i + 1)); });
const example = (ws, row, n) => { [user, `${grade}${stage === 'primary' ? 'Pr' : 'Pre'}A2547`, 'A', 1, 'اسم الطالب', 'Student Name'].forEach((v, i) => (ws.getCell(row, i + 1).value = v)); for (let c = 7; c < 7 + n; c++) ws.getCell(row, c).value = null; };

for (let m = 1; m <= 4; m++) {                                            // monthly sheets: one mark per subject
  const ws = wb.addWorksheet(`${Stage}(${grade})_month(${m})`); idCols(ws, 1);
  [...SUBJ, ...(m === 1 ? EXTRA : [])].forEach((h, i) => { ws.getCell(1, 7 + i).value = h; style(ws.getCell(1, 7 + i)); });
  example(ws, 2, SUBJ.length); ws.columns.forEach((c) => (c.width = 15));
}
{ const ws = wb.addWorksheet(`${Stage}(${grade})_Term(1)`); idCols(ws, 2); let c = 7;           // Term 1: Act / Final exam / Total / Evaluation
  SUBJ.forEach((s) => { ws.getCell(1, c).value = s; ws.mergeCells(1, c, 1, c + 3); style(ws.getCell(1, c)); ['Act', 'Final exam', 'Total', 'Evaluation'].forEach((h, i) => { ws.getCell(2, c + i).value = h; style(ws.getCell(2, c + i)); }); c += 4; });
  ws.getCell(1, c).value = 'TOTAL'; ws.mergeCells(1, c, 2, c); style(ws.getCell(1, c)); example(ws, 3, 0); ws.columns.forEach((x) => (x.width = 13)); }
{ const ws = wb.addWorksheet(`${Stage}(${grade})_Term(2)`); idCols(ws, 3); let c = 7;           // Term 2: Term 1 | Term 2 (Act, Final exam, Total) | Score | Evaluation
  SUBJ.forEach((s) => { ws.getCell(1, c).value = s; ws.mergeCells(1, c, 1, c + 5); style(ws.getCell(1, c));
    ws.getCell(2, c).value = 'Term 1'; ws.mergeCells(2, c, 3, c); ws.getCell(2, c + 1).value = 'Term 2'; ws.mergeCells(2, c + 1, 2, c + 3);
    ws.getCell(2, c + 4).value = 'Score'; ws.mergeCells(2, c + 4, 3, c + 4); ws.getCell(2, c + 5).value = 'Evaluation'; ws.mergeCells(2, c + 5, 3, c + 5);
    ['Act', 'Final exam', 'Total'].forEach((h, i) => (ws.getCell(3, c + 1 + i).value = h));
    for (let k = c; k < c + 6; k++) for (let r = 2; r <= 3; r++) style(ws.getCell(r, k)); c += 6; });
  ws.getCell(1, c).value = 'TOTAL'; ws.mergeCells(1, c, 3, c); style(ws.getCell(1, c)); example(ws, 4, 0); ws.columns.forEach((x) => (x.width = 12)); }
const out = path.resolve(__dirname, '..', 'templates'); fs.mkdirSync(out, { recursive: true });
const file = path.join(out, `TEMPLATE_${Stage}_${grade}.xlsx`);
wb.xlsx.writeFile(file).then(() => console.log('\n  Template created:\n  ' + file + '\n  Fill it, copy it into the data folder, then run import-data.bat.\n'));
