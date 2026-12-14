// Tuzatishlar: regex belgilari, logotip gradienti, sarlavha animatsiyasi
const fs = require('fs');

// 1) build.js ichidagi JS shablon satrida (`...`) \s va \D yo'qolmasligi uchun ikkilantiramiz
let b = fs.readFileSync('build.js', 'utf8');
const bs = '\\';
const fixes = [
  ['split(/(' + bs + 's+)/)', 'split(/(' + bs + bs + 's+)/)'],
  ['if(/^' + bs + 's+$/.test(w))', 'if(/^' + bs + bs + 's+$/.test(w))'],
  ['replace(/' + bs + 'D/g', 'replace(/' + bs + bs + 'D/g'],
  ['replace(/' + bs + 'u00a0/g', 'replace(/' + bs + bs + 'u00a0/g'],
];
for (const [a, c] of fixes) {
  if (!b.includes(a)) { console.log('topilmadi (o\'tkazildi):', a); continue; }
  b = b.split(a).join(c);
}
// 2) Logotip gradienti: hamma ekranlar uchun umumiy, doim ko'rinadigan <defs>
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="lgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0b74c8"/></linearGradient></defs></svg>';
if (!b.includes('id="lgG"')) b = b.split('<body>\n${toolbar}').join('<body>\n' + DEFS + '\n${toolbar}');
fs.writeFileSync('build.js', b);

let s = fs.readFileSync('screens.js', 'utf8');
s = s.split('<defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0b74c8"/></linearGradient></defs>').join('');
s = s.split('url(#lg1)').join('url(#lgG)');
fs.writeFileSync('screens.js', s);

// 3) Sarlavha: rangli so'z ham ochiladi, ham yaltiraydi (ikki animatsiya birga)
let c = fs.readFileSync('css.js', 'utf8');
c = c.split('.d .hero h1 .grad{animation-duration:14s}').join(
  '.d .hero h1 .grad.w{animation:wIn .9s cubic-bezier(.2,.8,.2,1) forwards,shine 14s linear infinite;animation-delay:calc(var(--i)*70ms + 150ms),0s}');
fs.writeFileSync('css.js', c);

console.log('patch3 OK', 'lgG in build:', b.includes('id="lgG"'), 'lg1 qoldi:', (s.match(/lg1/g) || []).length);
