/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
'use strict';
/* Node wrapper: reads the file with ExcelJS and hands the workbook to the shared parser in public/js/xlsx-parse.js
   (the same code the browser upload page uses, so both always read Excel identically). */
const ExcelJS = require('exceljs'), path = require('path'), { pathToFileURL } = require('url');
let core;
const loadCore = async () => core || (core = await import(pathToFileURL(path.resolve(__dirname, '..', '..', 'public', 'js', 'xlsx-parse.js')).href));

async function parseWorkbook(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  return (await loadCore()).parseWorkbookObject(wb, file);
}
module.exports = { parseWorkbook, loadCore };
