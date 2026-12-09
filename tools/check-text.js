// House rule: no em dashes or en dashes in the slide text. Run: node tools/check-text.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let bad = 0;
for (const f of fs.readdirSync(root).filter(f => /\.(html|md)$/.test(f))) {
  fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((l, n) => {
    if (/[–—]/.test(l)) { bad++; console.log(`${f}:${n + 1}: ${l.trim().slice(0, 100)}`); }
  });
}
if (bad) { console.log(`\n${bad} line(s) with a dash.`); process.exit(1); } else console.log('No dashes. ✓');
