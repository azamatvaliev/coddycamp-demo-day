// Dizayn fayliga: A logotip, sokin hero, ushlab qolish funksiyalari va barcha ekranlar uchun premium effektlar
const fs = require('fs');
const must = (src, a, label) => { if (!src.includes(a)) { console.log('TOPILMADI [' + label + ']:', a.slice(0, 90)); process.exit(1); } };

/* ================= screens.js ================= */
let s = fs.readFileSync('screens.js', 'utf8');
const R = (a, b, label) => { must(s, a, label); s = s.split(a).join(b); };

// 1) Logotip A: marshrut "L" (chizilib paydo bo'ladi)
const LOGO = `<svg class="lmk" width="38" height="38" viewBox="0 0 64 64"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0b74c8"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="#06090f"/><path class="lpath" d="M22 14 V40 Q22 46 28 46 H42" stroke="url(#lg1)" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="22" cy="14" r="4.5" fill="#fff"/><circle class="ldot" cx="46" cy="46" r="5.5" fill="#d4af6a"/></svg>`;
R(`<span class="mk" style="background:rgba(255,255,255,.2)">\${ic('truck', 20)}</span>`, LOGO, 'auth logo');
R(`<span class="mk">\${ic('truck', 20)}</span>`, LOGO, 'logo');

// 2) Sokin hero: marshrut nuqtalari sekinroq yuradi
s = s.replace(/<animateMotion dur="(\d+(?:\.\d+)?)s"/g, (m, d) => `<animateMotion dur="${(parseFloat(d) * 1.8).toFixed(1)}s"`);

// 3) Oxirgi qidiruvlar va tayyor yo'nalishlar (qulaylik + "uyda" hissi)
R(`<span class="btn a mag">\${ic('search', 18)}Topish</span>\n  </div></div>`,
  `<span class="btn a mag">\${ic('search', 18)}Topish</span>\n  </div></div>\n <div class="recent">\${ic('clock', 14)}<span>Oxirgi qidiruvlar:</span><a>Toshkent → Moskva</a><a>Samarqand → Olmaota</a><a>Farg'ona → Toshkent</a><a class="add">\${ic('plus', 12)} Saqlash</a></div>`, 'recent');

// 4) E'lon qo'shish: jonli ko'rinish xaritasi + muvaffaqiyat oynasi
R(`<div class="sub">\${ic('route', 13)}3 360 km · ~4 kun</div>\n  <div style="margin-top:10px"><b>Paxta tolasi</b>`,
  `<div class="sub">\${ic('route', 13)}3 360 km · ~4 kun</div>\n  <svg class="minimap" viewBox="0 0 320 90" width="100%" height="90"><rect width="320" height="90" rx="12" fill="var(--pl)"/><path class="drawline" d="M270 70 C210 50 140 30 50 22" stroke="var(--p)" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-dasharray="300"/><circle cx="270" cy="70" r="6" fill="var(--p)"/><circle cx="50" cy="22" r="6" fill="#fff" stroke="var(--p)" stroke-width="3"/></svg>\n  <div style="margin-top:10px"><b>Paxta tolasi</b>`, 'add preview');
R(`<div class="mu" style="font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px">Oldindan ko'rish</div>`,
  `<div class="mu" style="font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;display:flex;align-items:center;gap:8px"><i class="live"></i>Jonli ko'rinish</div>`, 'live label');
const OK = `<div class="okov"><div class="okin"><div class="okcard">
 <svg class="okart" width="220" height="120" viewBox="0 0 220 120"><path class="drawline" d="M190 96 C150 70 90 40 30 30" stroke="var(--a)" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="260"/><circle cx="190" cy="96" r="7" fill="var(--p)"/><circle cx="30" cy="30" r="7" fill="#fff" stroke="var(--p)" stroke-width="3"/><g class="okcheck"><circle cx="110" cy="60" r="30" fill="var(--ok)"/><path d="M96 60 l10 10 l18 -20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
 <h3>E'loningiz joylandi!</h3><p class="mu">Toshkent → Moskva · 7 kun faol bo'ladi. Mos tashuvchilar xabar yozishi bilan sizga bildirishnoma keladi.</p>
 <div class="okbtn"><span class="btn" style="color:#229ed9">\${ic('tg', 17)}Telegram'da ulashish</span><span class="btn p okclose">E'lonni ko'rish</span></div></div></div></div>`;
R(`<section class="screen d" data-s="add">\${header(2)}`, `<section class="screen d" data-s="add">\${header(2)}${OK}`, 'add overlay');
R(`<span class="btn a lg mag">\${ic('check', 18)}E'lonni joylash</span>`, `<span class="btn a lg mag okopen">\${ic('check', 18)}E'lonni joylash</span>`, 'joylash desk');
R(`<span class="btn a" style="flex:2">\${ic('check', 18)}E'lonni joylash</span>`, `<span class="btn a okopen" style="flex:2">\${ic('check', 18)}E'lonni joylash</span>`, 'joylash mob');
R(`<div class="msteps only-m"><span class="on"></span><span class="on"></span><span></span></div>`,
  `<div class="msteps only-m"><span class="on"></span><span class="on"></span><span></span></div>\n <div class="dsteps hide-m"><div class="ring"><svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" stroke="var(--surf2)" stroke-width="6" fill="none"/><circle class="ringp" cx="27" cy="27" r="22" stroke="url(#lg1)" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="138" stroke-dashoffset="46" transform="rotate(-90 27 27)"/></svg><b>2/3</b></div><div><b>Deyarli tayyor</b><span class="mu">Narx va aloqani kiriting — e'lon 2 barobar ko'p javob oladi</span></div></div>`, 'desktop steps');

// 5) E'lon sahifasi: marshrut chiziladi va fura yo'l bo'ylab yuradi
R(`<path d="M640 170 C520 120 360 80 150 50" stroke="var(--p)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="900" stroke-dashoffset="0" class="drawline"/>`,
  `<path id="dpath" d="M640 170 C520 120 360 80 150 50" stroke="var(--p)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="900" class="drawline"/><g class="dtruck"><rect x="-16" y="-10" width="32" height="20" rx="6" fill="var(--ink)"/><path d="M-9 -3h11v7h-11zM3 -1h5l3 3v2h-8z" fill="#fff"/><animateMotion dur="10s" begin="1.6s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#dpath"/></animateMotion></g>`, 'detail map');

// 6) Chat: qadalgan e'lon kartochkasi
R(`<div class="ctx">\${ic('package', 15)}<b>Toshkent → Moskva</b>`, `<div class="ctx"><span class="pin">\${ic('pin', 13)}</span>\${ic('package', 15)}<b>Toshkent → Moskva</b>`, 'chat pin');

// 7) Mening e'lonlarim: 7 kunlik halqa, ko'rishlar grafigi, profil to'liqligi
R(`<span>\${ic('eye', 15)}\${v} ko'rish</span>`, `<span>\${ic('eye', 15)}\${v} ko'rish <svg class="spk" width="54" height="18" viewBox="0 0 54 18"><polyline points="0,15 9,12 18,13 27,8 36,9 45,4 54,2" fill="none" stroke="var(--a)" stroke-width="2" stroke-linecap="round"/></svg></span>`, 'sparkline');
R(`<b style="font-size:17px;color:var(--p2)">\${p}</b>`,
  `<div style="display:flex;gap:12px;align-items:center"><div class="r7"><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" stroke="var(--surf2)" stroke-width="5" fill="none"/><circle cx="23" cy="23" r="19" stroke="\${left <= 1 ? 'var(--warn)' : 'var(--a)'}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="119.4" stroke-dashoffset="\${(119.4 * (1 - left / 7)).toFixed(1)}" transform="rotate(-90 23 23)"/></svg><b>\${left}k</b></div><b style="font-size:17px;color:var(--p2)">\${p}</b></div>`, 'ring7');
R(`<aside class="sticky" style="display:flex;flex-direction:column;gap:16px">\n <div class="card" style="padding:20px"><b style="font-size:16px">Sizning reytingingiz</b>`,
  `<aside class="sticky" style="display:flex;flex-direction:column;gap:16px">\n <div class="card prof" style="padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Profilingiz 75% to'liq</b><span class="chip">+ ishonch</span></div><div class="life" style="margin:12px 0 14px"><i style="width:75%"></i></div><div class="todo"><span class="d">\${ic('check', 14)}Telefon tasdiqlangan</span><span class="d">\${ic('check', 14)}Kompaniya nomi</span><span class="d">\${ic('check', 14)}Birinchi e'lon</span><span>\${ic('camera', 14)}Avatar yuklang <b>→</b></span></div></div>\n <div class="card" style="padding:20px"><b style="font-size:16px">Sizning reytingingiz</b>`, 'profile');

fs.writeFileSync('screens.js', s);

/* ================= css.js ================= */
let c = fs.readFileSync('css.js', 'utf8');
c += `
module.exports += \`
/* ===== Logotip ===== */
.d .lmk{flex-shrink:0;border-radius:11px;box-shadow:0 8px 20px rgba(11,116,200,.25)}
.d .lpath{stroke-dasharray:62;stroke-dashoffset:62;animation:ldraw 1.4s .25s cubic-bezier(.2,.8,.2,1) forwards}
.d .ldot{transform-box:fill-box;transform-origin:center;transform:scale(0);animation:lpop .5s 1.45s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes ldraw{to{stroke-dashoffset:0}}@keyframes lpop{to{transform:scale(1)}}
.device[data-anim=off] .lpath{stroke-dashoffset:0}.device[data-anim=off] .ldot{transform:none}
.d .logo b{background:linear-gradient(90deg,var(--a),var(--p));-webkit-background-clip:text;background-clip:text;color:transparent}
.d .ftr .logo,.d .abrand .logo{color:#fff}

/* ===== Sokin hero (1-C) ===== */
.d .aur{animation-duration:42s;opacity:.72}
.d .spot{background:radial-gradient(420px circle at var(--mx,70%) var(--my,30%),rgba(255,255,255,.05),transparent 60%)}
.d .hmap{opacity:.7}
.d .hmap .rl{animation-duration:5s}
.d .hero h1 .grad{animation-duration:14s}

/* ===== Oxirgi qidiruvlar ===== */
.d .recent{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:rgba(255,255,255,.65);flex-wrap:wrap;position:relative;z-index:2}
.device:not([data-hero=aurora]):not([data-hero=grad]):not([data-hero=black]):not([data-hero=waves]):not([data-hero=truck]):not([data-hero=custom]) .recent{color:var(--mu)}
.d .recent a{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#fff;font-weight:600;transition:background .3s,transform .3s}
.d .recent a:hover{background:rgba(255,255,255,.16);transform:translateY(-1px)}
.d .recent a.add{border-style:dashed;color:var(--a);display:flex;gap:4px;align-items:center}
.device[data-hero=white] .recent a,.device[data-hero=tint] .recent a{background:var(--surf);border-color:var(--bd);color:var(--tx)}

/* ===== "Yangi" belgisi ===== */
.screen[data-s=home] .listing .rows .row:first-child .rt-c:before{content:'Yangi';display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,var(--a),var(--p));padding:2px 8px;border-radius:999px;margin-bottom:5px;box-shadow:0 4px 12px color-mix(in srgb,var(--a) 40%,transparent);animation:newPulse 2.4s ease-in-out infinite}
@keyframes newPulse{50%{box-shadow:0 4px 18px color-mix(in srgb,var(--a) 70%,transparent)}}

/* ===== Chizilib paydo bo'ladigan marshrutlar ===== */
.d .drawline{stroke-dashoffset:var(--len,900);animation:draw 2.2s .4s cubic-bezier(.2,.8,.2,1) forwards}
.d .minimap .drawline{--len:300}.d .okart .drawline{--len:260}
@keyframes draw{to{stroke-dashoffset:0}}
.device[data-anim=off] .drawline{stroke-dashoffset:0}
.d .minimap{margin-top:10px;display:block}
.d .dtruck{opacity:0;animation:fadeT .6s 1.6s forwards}@keyframes fadeT{to{opacity:1}}
.device[data-anim=off] .dtruck{opacity:1}

/* ===== E'lon qo'shish: qadam halqasi va muvaffaqiyat ===== */
.d .dsteps{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:var(--r);background:var(--surf);border:1px solid var(--bd);margin-bottom:16px}
.d .dsteps .ring{position:relative;width:54px;height:54px}.d .dsteps .ring b{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--fh);font-size:14px}
.d .dsteps>div:last-child{display:flex;flex-direction:column}.d .dsteps .mu{font-size:13px}
.d .ringp{animation:ringIn 1.4s .3s cubic-bezier(.2,.8,.2,1) both}@keyframes ringIn{from{stroke-dashoffset:138}}
.d .okov{position:sticky;top:0;height:0;z-index:60}
.d .okin{position:absolute;left:0;right:0;top:0;height:760px;display:grid;place-items:center;background:rgba(6,9,15,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .4s}
.d .okov.open .okin{opacity:1;pointer-events:auto}
.d .okcard{width:440px;max-width:calc(100% - 32px);background:var(--surf);border-radius:26px;padding:28px;text-align:center;box-shadow:0 40px 100px rgba(0,0,0,.35);transform:translateY(20px) scale(.96);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.d .okov.open .okcard{transform:none}
.d .okcard h3{font-family:var(--fh);font-size:24px;margin-top:6px}.d .okcard p{margin:8px 0 18px;line-height:1.55;font-size:14px}
.d .okbtn{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.d .okcheck{transform-box:fill-box;transform-origin:center;transform:scale(0)}
.d .okov.open .okcheck{animation:lpop .6s 1.2s cubic-bezier(.3,1.6,.5,1) forwards}
.d .okov:not(.open) .drawline{animation:none}

/* ===== Ro'yxat: SMS kataklari "yonadi" ===== */
.d .otp span:not(:empty):not(.cur){animation:otpPop .5s cubic-bezier(.3,1.6,.5,1) both;border-color:var(--a);background:color-mix(in srgb,var(--a) 8%,var(--surf))}
.d .otp span:nth-child(2){animation-delay:.12s}.d .otp span:nth-child(3){animation-delay:.24s}
@keyframes otpPop{from{transform:scale(.6);opacity:0}}
.d .abrand .lmk{width:52px;height:52px}

/* ===== Chat: xabarlar yumshoq chiqadi ===== */
.d .msgs>*{animation:msgIn .6s cubic-bezier(.2,.8,.2,1) both}
.d .msgs>*:nth-child(2){animation-delay:.1s}.d .msgs>*:nth-child(3){animation-delay:.35s}.d .msgs>*:nth-child(4){animation-delay:.6s}.d .msgs>*:nth-child(5){animation-delay:.85s}.d .msgs>*:nth-child(6){animation-delay:1.1s}
@keyframes msgIn{from{opacity:0;transform:translateY(12px) scale(.97)}}
.d .ctx{background:linear-gradient(90deg,color-mix(in srgb,var(--gold) 9%,var(--surf)),var(--surf))}
.d .pin{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;background:color-mix(in srgb,var(--gold) 22%,var(--surf));color:var(--gold)}

/* ===== Mening e'lonlarim ===== */
.d .r7{position:relative;width:46px;height:46px}.d .r7 b{position:absolute;inset:0;display:grid;place-items:center;font-size:11.5px;font-family:var(--fh)}
.d .spk{vertical-align:middle;margin-left:4px}
.d .todo{display:flex;flex-direction:column;gap:8px;font-size:13px}
.d .todo span{display:flex;gap:8px;align-items:center;color:var(--mu)}
.d .todo span.d{color:var(--tx)}.d .todo span.d .ic{color:var(--ok)}
.d .todo span:not(.d){color:var(--p);font-weight:600}

@container dev (max-width:700px){
 .d .recent{display:none}
 .d .lmk{width:34px;height:34px}
 .d .okin{height:844px}
 .d .okbtn{grid-template-columns:1fr}
}
@container dev (min-width:701px) and (max-width:1100px){ .d .okin{height:1180px} }
\`;
`;
fs.writeFileSync('css.js', c);

/* ================= build.js ================= */
let b = fs.readFileSync('build.js', 'utf8');
must(b, `KEY='logitask-dizayn-v5'`, 'key');
b = b.split(`KEY='logitask-dizayn-v5'`).join(`KEY='logitask-dizayn-v6'`);
must(b, `// Filtrlar oynasi (telefon)`, 'ok js');
b = b.split(`// Filtrlar oynasi (telefon)`).join(`// Muvaffaqiyat oynasi (e'lon joylandi)
dev.addEventListener('click',e=>{ if(document.body.classList.contains('editing')) return; const ov=$('.screen.on .okov',dev); if(!ov) return;
 if(e.target.closest('.okopen')){ ov.classList.remove('open'); void ov.offsetWidth; ov.classList.add('open'); }
 else if(e.target.closest('.okclose')||(e.target.classList&&e.target.classList.contains('okin'))){ ov.classList.remove('open'); } });

// Filtrlar oynasi (telefon)`);
must(b, `function save(){ $$('.msheet.open',dev).forEach(m=>m.classList.remove('open'));`, 'save');
b = b.split(`function save(){ $$('.msheet.open',dev).forEach(m=>m.classList.remove('open'));`).join(`function save(){ $$('.msheet.open,.okov.open',dev).forEach(m=>m.classList.remove('open'));`);
must(b, `if(p==='nopanel')`, 'hash');
b = b.split(`if(p==='nopanel')`).join(`if(p==='ok') setTimeout(()=>{const o=document.querySelector('.screen.on .okov'); if(o) o.classList.add('open');},300); if(p==='nopanel')`);
fs.writeFileSync('build.js', b);

console.log('patch2 OK');
