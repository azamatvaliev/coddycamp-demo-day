// "Tezkor e'lon" rejimini dizayndan olib tashlash
const fs = require('fs');
let s = fs.readFileSync('screens.js', 'utf8');
const start = s.indexOf('<div class="modes">');
const end = s.indexOf('</div></div></div>', start);
if (start < 0 || end < 0) { console.log('modes bloki topilmadi'); process.exit(1); }
const block = s.slice(start, end + '</div></div></div>'.length);
if (!block.includes("Tezkor e'lon")) { console.log('kutilmagan blok:', block.slice(0, 120)); process.exit(1); }
s = s.slice(0, start) + s.slice(end + '</div></div></div>'.length);
fs.writeFileSync('screens.js', s);
console.log("olib tashlandi; Tezkor qoldi:", (s.match(/Tezkor/g) || []).length);
