const { ic, stars, page, header, footer, verBadge } = require('./lib');

const css = `
.wrap{display:grid;grid-template-columns:330px 1fr 380px;height:850px;border-bottom:1px solid var(--bd)}
.list{background:#fff;border-right:1px solid var(--bd);display:flex;flex-direction:column}
.lh{padding:16px;border-bottom:1px solid var(--bd2)}
.srch{display:flex;gap:8px;align-items:center;background:var(--bg);border:1px solid var(--bd);border-radius:10px;padding:9px 12px;color:var(--mu);margin-top:10px}
.ft{display:flex;gap:6px;margin-top:10px}.ft span{padding:5px 11px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--mu);border:1px solid var(--bd)}.ft .on{background:var(--brand);color:#fff;border-color:var(--brand)}
.cv{display:flex;gap:11px;padding:13px 16px;border-bottom:1px solid var(--bd2);align-items:flex-start}
.cv.on{background:var(--b50);box-shadow:inset 3px 0 0 var(--brand)}
.cv .t{flex:1;min-width:0}.cv b{font-size:14px}.cv p{color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.cv .rt{font-size:11px;color:var(--mu);text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px}
.cnt{background:var(--brand);color:#fff;border-radius:9px;min-width:18px;height:18px;font-size:11px;font-weight:700;display:grid;place-items:center;padding:0 5px}
.lane{font-size:11.5px;font-weight:600;color:var(--brand);display:flex;gap:4px;align-items:center;margin-top:4px}
.on-dot{position:relative}.on-dot:after{content:'';position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#22c55e;border:2px solid #fff}
.chat{display:flex;flex-direction:column;background:#f7fbfe}
.ch{background:#fff;border-bottom:1px solid var(--bd);padding:12px 20px;display:flex;gap:12px;align-items:center}
.ctx{background:#fff;border-bottom:1px solid var(--bd);padding:10px 20px;display:flex;gap:12px;align-items:center;font-size:13px}
.ctx .ld{display:flex;gap:8px;align-items:center;font-weight:700}
.body{flex:1;padding:20px 24px;display:flex;flex-direction:column;gap:12px;overflow:hidden}
.day{align-self:center;font-size:12px;color:var(--mu);background:#fff;border:1px solid var(--bd);padding:3px 12px;border-radius:999px}
.b{max-width:62%;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;position:relative}
.b.in{background:#fff;border:1px solid var(--bd);border-bottom-left-radius:5px}
.b.out{background:var(--brand);color:#fff;align-self:flex-end;border-bottom-right-radius:5px}
.b small{display:block;text-align:right;font-size:10.5px;opacity:.6;margin-top:2px}
.offer{align-self:flex-end;width:380px;background:#fff;border:2px solid var(--brand);border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,119,182,.14)}
.oh{background:var(--b50);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:700;color:var(--brand)}
.ob{padding:12px 14px;display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;font-size:13px}
.ob span{color:var(--mu)}.ob b{text-align:right}
.ofb{display:flex;gap:8px;padding:0 14px 14px}.ofb .btn{flex:1}
.file{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--bd);border-radius:14px;padding:10px 14px;width:300px}
.file .fi{width:40px;height:40px;border-radius:10px;background:var(--red50);color:var(--red);display:grid;place-items:center}
.voice{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--bd);border-radius:16px;border-bottom-left-radius:5px;padding:10px 14px;width:280px}
.wave{display:flex;gap:2px;align-items:center;flex:1}.wave i{width:3px;border-radius:2px;background:var(--brand)}
.quick{display:flex;gap:6px;padding:0 24px 10px}.quick span{background:#fff;border:1px solid var(--bd);border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:600;color:var(--brand)}
.inp{background:#fff;border-top:1px solid var(--bd);padding:12px 20px;display:flex;gap:10px;align-items:center}
.inp .box{flex:1;border:1px solid var(--bd);background:var(--bg);border-radius:12px;padding:12px 14px;color:var(--mu)}
.sbtn{width:46px;height:46px;border-radius:12px;background:var(--brand);color:#fff;display:grid;place-items:center}
.deal{background:#fff;border-left:1px solid var(--bd);padding:18px;display:flex;flex-direction:column;gap:16px;overflow:hidden}
.sec-t{font-size:12px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px}
.steps{display:flex;flex-direction:column}
.stp{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:start;position:relative;padding-bottom:14px}
.stp:not(:last-child):before{content:'';position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--bd)}
.stp.d:not(:last-child):before{background:var(--brand)}
.stp .c{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--bd);background:#fff;color:var(--mu);font-size:12px;font-weight:700;position:relative;z-index:1}
.stp.d .c{background:var(--brand);border-color:var(--brand);color:#fff}
.stp.cur .c{border-color:var(--brand);color:var(--brand);box-shadow:0 0 0 5px var(--b50)}
.stp b{font-size:14px}.stp small{display:block;color:var(--mu);font-size:12px}
.stp .tm{font-size:11.5px;color:var(--mu)}
.trk{border-radius:14px;overflow:hidden;border:1px solid var(--bd)}
.trk .inf{padding:10px 12px;display:flex;justify-content:space-between;font-size:12.5px;background:#fff}
.docs div{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--bd2);font-size:13px}
.docs div:last-child{border-bottom:none}
.docs .ic.ok{color:var(--ok)}
`;

const convs = [
  ['LT', 'LogiTrans Group', 'Narx taklifi: $2 650', '10:12', 2, 'Toshkent → Moskva', 1, 1],
  ['AT', 'Ali Trans', 'Ovozli xabar · 0:14', '09:40', 1, 'Samarqand → Olmaota', 0, 1],
  ['UT', 'UzTex', 'Rahmat, hujjatlarni yubordim', 'kecha', 0, 'Toshkent → Qozon', 0, 0],
  ['KZ', 'KZ Cargo', 'Yuk yetkazildi ✅ Baho qoldiring', 'kecha', 0, 'Olmaota → Toshkent', 0, 0],
  ['SR', 'Sardor Rahimov', 'Mashina 14-da bo\'shaydi', 'dush', 0, 'Toshkent → Istanbul', 0, 1],
  ['AE', 'AgroExport', 'Refrijerator kerak, harorat +4°C', '9 dek', 0, 'Toshkent → Yekaterinburg', 0, 0],
];
const colors = ['', 'linear-gradient(135deg,#f5a400,#d97706)', 'linear-gradient(135deg,#7c3aed,#a78bfa)', 'linear-gradient(135deg,#16a34a,#4ade80)', 'linear-gradient(135deg,#dc2626,#f87171)', 'linear-gradient(135deg,#0d9488,#5eead4)'];

const body = `${header(3, true)}
<div class="wrap">
 <aside class="list">
  <div class="lh"><div class="h2" style="font-size:19px">Xabarlar</div><div class="srch">${ic('search', 16)}Kompaniya yoki yo'nalish...</div>
   <div class="ft"><span class="on">Barchasi</span><span>O'qilmagan · 3</span><span>Bitimlar</span></div></div>
  ${convs.map(([a, n, p, t, c, lane, on, online], i) => `<div class="cv ${on ? 'on' : ''}"><span class="av ${online ? 'on-dot' : ''}" style="width:44px;height:44px;font-size:14px;${colors[i] ? `background:${colors[i]}` : ''}">${a}</span><div class="t"><b>${n}</b>${i < 2 ? ' ' + verBadge : ''}<p>${p}</p><div class="lane">${ic('route', 12)}${lane}</div></div><div class="rt">${t}${c ? `<span class="cnt">${c}</span>` : ''}</div></div>`).join('')}
 </aside>

 <section class="chat">
  <div class="ch"><span class="av on-dot" style="width:44px;height:44px;font-size:14px">LT</span><div style="flex:1"><b style="font-size:15.5px">LogiTrans Group ${verBadge}</b><div class="mu" style="font-size:12.5px">${stars()} 4.9 · Dilshod (logist) · <span style="color:#16a34a;font-weight:600">onlayn</span></div></div>
   <span class="btn sm">${ic('phone', 15)}Qo'ng'iroq</span><span class="btn sm">${ic('globe', 15)}Tarjima: RU → UZ</span><span class="hb" style="width:36px;height:36px;border:1px solid var(--bd);border-radius:10px;display:grid;place-items:center;color:var(--mu)">${ic('more', 18)}</span></div>
  <div class="ctx"><span class="mu">E'lon:</span><span class="ld">${ic('package', 15)}Toshkent ${ic('arrow', 14)} Moskva</span><span class="mu">· Paxta tolasi · 20 t · 14–17 dek</span><span style="margin-left:auto;font-weight:800;color:var(--b7)">$2 800</span></div>
  <div class="body">
   <span class="day">Bugun</span>
   <div class="b in">Assalomu alaykum! Paxta tolasi yuki hali dolzarbmi? Bizda 20 t tentli MAN TGX bor, 14-dekabr ertalab Chirchiqda bo'lamiz.<small>10:02</small></div>
   <div class="b out">Va alaykum assalom! Ha, dolzarb. Yuklash 14-da 9:00 dan. Mashina raqami va haydovchi ma'lumotini yuboring.<small>10:05 ✓✓</small></div>
   <div class="voice"><span class="sbtn" style="width:34px;height:34px;border-radius:50%">▶</span><div class="wave">${[8, 14, 20, 12, 22, 16, 9, 18, 24, 13, 7, 15, 21, 11, 17, 8, 12, 19, 10, 6].map((h) => `<i style="height:${h}px"></i>`).join('')}</div><span class="mu" style="font-size:12px">0:14</span></div>
   <div class="offer"><div class="oh"><span>${ic('wallet', 16)} Narx taklifi</span><span class="chip">kutilmoqda</span></div>
    <div class="ob"><span>E'londagi narx</span><b style="text-decoration:line-through;color:var(--mu)">$2 800</b><span>Taklif</span><b style="font-size:19px;color:var(--b7)">$2 650</b><span>To'lov</span><b>50% oldindan, o'tkazma</b><span>Yuklash</span><b>14 dek, 09:00</b><span>Bozor narxi</span><b style="color:var(--ok)">$2 820 · taklif −6%</b></div>
    <div class="ofb"><span class="btn p sm">${ic('check', 15)}Qabul qilish</span><span class="btn sm">${ic('swap', 15)}Qarshi taklif</span><span class="btn sm" style="color:var(--red)">${ic('x', 15)}</span></div></div>
   <div class="file"><span class="fi">${ic('file', 20)}</span><div style="flex:1"><b style="font-size:13.5px">Texpasport_01A777AA.pdf</b><div class="mu" style="font-size:12px">PDF · 240 KB</div></div>${ic('arrow', 16)}</div>
  </div>
  <div class="quick"><span>👍 Kelishdik</span><span>📍 Joylashuvni yuborish</span><span>📄 CMR so'rash</span><span>⏱ Qachon yetib kelasiz?</span></div>
  <div class="inp"><span style="color:var(--mu)">${ic('clip', 20)}</span><span style="color:var(--mu)">${ic('camera', 20)}</span><div class="box">Xabar yozing...</div><span class="btn sm">${ic('wallet', 15)}Taklif</span><span class="sbtn">${ic('send', 19)}</span></div>
 </section>

 <aside class="deal">
  <div><div class="sec-t">Bitim #LT-2412</div><b style="font-size:17px;display:flex;gap:6px;align-items:center">Toshkent ${ic('arrow', 16)} Moskva</b><div class="mu" style="font-size:13px;margin-top:2px">Paxta tolasi · 20 t · $2 650 (kelishuvda)</div></div>
  <div><div class="sec-t">Bosqichlar</div><div class="steps">
   ${[['d', 'Taklif yuborildi', 'Ali Trans → LogiTrans', '10:05'], ['cur', 'Kelishuv', 'Narx tasdiqlanishi kutilmoqda', 'hozir'], ['', 'Yuklandi', 'Haydovchi rasm yuklaydi', ''], ['', "Yo'lda", 'Xaritada jonli kuzatuv', ''], ['', 'Yetkazildi', 'CMR imzosi va baho', '']]
     .map(([c, t, s, tm], i) => `<div class="stp ${c === 'd' ? 'd' : c}"><span class="c">${c === 'd' ? ic('check', 14, 'stroke-width="3"') : i + 1}</span><div><b>${t}</b><small>${s}</small></div><span class="tm">${tm}</span></div>`).join('')}
  </div></div>
  <div><div class="sec-t">Kuzatuv</div><div class="trk"><svg viewBox="0 0 344 120" width="100%" height="120" preserveAspectRatio="xMidYMid slice"><rect width="344" height="120" fill="#eaf6fc"/><path d="M300 98 C230 70 150 40 50 24" stroke="#cdeaf8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M300 98 C270 86 250 78 230 70" stroke="#0077b6" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="300" cy="98" r="7" fill="#0077b6"/><circle cx="50" cy="24" r="7" fill="#fff" stroke="#0077b6" stroke-width="3"/><circle cx="230" cy="70" r="11" fill="#48cae4" stroke="#fff" stroke-width="3"/><g font-family="Inter" font-size="11" font-weight="700" fill="#0b2540"><text x="254" y="114">Toshkent</text><text x="62" y="28">Moskva</text></g></svg>
   <div class="inf"><span class="mu">Bitim tasdiqlangach yoqiladi</span><b>ETA: 18 dek</b></div></div></div>
  <div><div class="sec-t">Hujjatlar</div><div class="docs">
   <div>${ic('check', 16, 'class="ic ok"')}Texpasport<span class="mu" style="margin-left:auto">yuklandi</span></div>
   <div>${ic('file', 16)}CMR yuk xati<span class="chip n" style="margin-left:auto">${ic('camera', 12)}Rasmga olish</span></div>
   <div>${ic('file', 16)}Invoys<span class="mu" style="margin-left:auto">kutilmoqda</span></div></div></div>
 </aside>
</div>`;

require('fs').writeFileSync('3-xabarlar.html', page('Xabarlar', '3 · Xabarlar va bitim', body, css));
