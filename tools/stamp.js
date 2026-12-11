'use strict';
/**
 * stamp.js  -  keeps the author's digital print in every code file.
 *   node stamp.js          add the signature to files that miss it
 *   node stamp.js --check  only report (exit code 1 if something is missing)
 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), CHECK = process.argv.includes('--check');
const MARK = 'Nayer Nader was coding here';
const L1 = MARK, L2 = 'SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader';
const SKIP = new Set(['node_modules', 'output', 'data', '.git']);
const wrap = {
  '.js': () => `/* ${L1}\n   ${L2} */\n`, '.mjs': () => `/* ${L1}\n   ${L2} */\n`, '.css': () => `/* ${L1}\n   ${L2} */\n`,
  '.html': () => `<!-- ${L1}\n     ${L2} -->\n`, '.bat': () => `REM ${L1}\r\nREM ${L2}\r\n`, '.rules': () => `// ${L1}\n// ${L2}\n`,
  '.yml': () => `# ${L1}\n# ${L2}\n`, '.md': () => `<!-- ${L1} - ${L2} -->\n`,
};
let missing = 0, added = 0;
(function walk(dir) {
  for (const n of fs.readdirSync(dir)) {
    if (SKIP.has(n)) continue; const p = path.join(dir, n), st = fs.statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    const ext = path.extname(n).toLowerCase(), mk = wrap[ext]; if (!mk) continue;
    let s = fs.readFileSync(p, 'utf8'); if (s.includes(MARK)) continue;
    missing++; if (CHECK) { console.log('missing: ' + path.relative(ROOT, p)); continue; }
    const nl = s.includes('\r\n') ? '\r\n' : '\n'; const sig = mk().replace(/\r?\n/g, nl);
    const lines = s.split(/\r?\n/); let at = 0;                                     // keep a mandatory first line first
    if (/^#!/.test(lines[0]) || /^@echo off/i.test(lines[0]) || /^rules_version/.test(lines[0]) || /^<!doctype/i.test(lines[0])) at = 1;
    lines.splice(at, 0, ...sig.replace(/(\r?\n)$/, '').split(/\r?\n/));
    fs.writeFileSync(p, lines.join(nl)); added++; console.log('stamped: ' + path.relative(ROOT, p));
  }
})(ROOT);
console.log(CHECK ? `\n${missing} file(s) without the signature.` : `\nDone - ${added} file(s) stamped.`);
process.exit(CHECK && missing ? 1 : 0);
