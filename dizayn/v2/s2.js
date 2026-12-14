const { ic, stars, spark, page, header, footer, verBadge } = require('./lib');

const css = `
.sbar{background:#fff;border-bottom:1px solid var(--bd);padding:16px 56px;display:flex;gap:12px;align-items:center}
.seg{display:flex;background:var(--bg);border:1px solid var(--bd);border-radius:12px;padding:4px}
.seg span{display:flex;gap:7px;align-items:center;padding:9px 14px;border-radius:9px;font-weight:700;color:var(--mu)}
.seg .on{background:#fff;color:var(--brand);box-shadow:0 2px 6px rgba(11,37,64,.08)}
.f{border:1px solid var(--bd);border-radius:12px;padding:7px 12px;display:flex;gap:9px;align-items:center;background:#fff;min-width:0}
.f small{display:block;font-size:10.5px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.4px}
.f b{font-size:14px;white-space:nowrap}.f .ic{color:var(--brand)}
.swp{width:36px;height:36px;border-radius:50%;border:1px solid var(--bd);display:grid;place-items:center;color:var(--brand)}
.chips{padding:12px 56px;display:flex;gap:8px;align-items:center;background:#fff;border-bottom:1px solid var(--bd)}
.fchip{display:flex;gap:6px;align-items:center;padding:7px 12px;border-radius:999px;border:1px solid var(--bd);font-weight:600;font-size:13px;background:#fff}
.fchip.on{background:var(--b50);border-color:var(--b100);color:var(--brand)}
.main{display:grid;grid-template-columns:1fr 470px;gap:20px;padding:20px 56px 32px}
.rh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.ld{padding:16px 18px;margin-bottom:12px;display:grid;grid-template-columns:1fr auto;gap:14px}
.ld.sel{border:2px solid var(--brand);box-shadow:0 12px 32px rgba(0,119,182,.14)}
.tl{display:grid;grid-template-columns:16px 1fr;gap:4px 10px;align-items:center}
.dot{width:12px;height:12px;border-radius:50%;border:3px solid var(--brand);background:#fff;justify-self:center}
.dot.e{background:var(--brand)}
.vl{width:2px;height:16px;background:repeating-linear-gradient(var(--b100) 0 3px,transparent 3px 6px);justify-self:center}
.city{font-weight:800;font-size:16px;color:var(--ink)}.city small{font-weight:600;color:var(--mu);font-size:12.5px;margin-left:6px}
.spec{display:flex;gap:16px;margin-top:12px;flex-wrap:wrap;color:#334155;font-size:13px;font-weight:500}
.spec span{display:flex;gap:6px;align-items:center}.spec .ic{color:var(--mu)}
.rt{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:6px;justify-content:space-between}
.price{font-size:22px;font-weight:800;color:var(--b7);letter-spacing:-.4px}
.ppk{font-size:12px;color:var(--mu);font-weight:600}
.cmp{display:flex;gap:10px;align-items:center;border-top:1px solid var(--bd2);padding-top:12px;margin-top:2px;grid-column:1/-1}
.cmp .acts{margin-left:auto;display:flex;gap:8px}
.hb{width:36px;height:36px;border-radius:10px;border:1px solid var(--bd);display:grid;place-items:center;color:var(--mu)}
.mapc{overflow:hidden;position:relative}
.side{display:flex;flex-direction:column;gap:16px;position:relative}
.co{padding:18px}
.kv{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:14px 0}
.kv div{background:var(--bg);border-radius:12px;padding:10px 12px}.kv b{display:block;font-size:17px;color:var(--ink)}.kv span{font-size:11.5px;color:var(--mu);font-weight:600}
.bars{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.br{display:grid;grid-template-columns:40px 1fr 30px;gap:8px;align-items:center;font-size:12px;color:var(--mu);font-weight:600}
.br i{height:7px;border-radius:4px;background:var(--bd2);overflow:hidden;display:block}.br i b{display:block;height:100%;background:#f5a400;border-radius:4px}
.alert{display:flex;gap:12px;align-items:center;padding:14px 16px;background:linear-gradient(120deg,#e6f5fc,#fff);border:1px dashed var(--sky);border-radius:14px}
`;

const loads = [
  { s: 1, d: ['14 dek', '17 dek'], a: ['Toshkent', 'Chirchiq tumani'], b: ['Moskva', 'Podolsk ombori'], km: '3 360', name: 'Paxta tolasi', w: '20 t', v: '82 m³', body: 'Tentli', p: '$2 800', pk: '$0.83/km', mk: '+3%', mkc: 'ok', mkt: 'bozordan yuqori', co: ['LT', 'LogiTrans Group', '4.9', '128', '2 kun'], new: 1 },
  { d: ['15 dek', '18 dek'], a: ['Toshkent', 'Sergeli'], b: ['Qozon', 'Markaziy ombor'], km: '3 050', name: 'Tekstil mahsulotlari', w: '18 t', v: '80 m³', body: 'Tentli', p: '$2 500', pk: '$0.82/km', mk: 'bozor narxida', mkc: 'n', mkt: '', co: ['UT', 'UzTex', '4.7', '54', '5 kun'] },
  { d: ['16 dek', '16 dek'], a: ['Toshkent', 'Yangiyo\'l'], b: ['Yekaterinburg', ''], km: '2 230', name: 'Meva, sabzavot', w: '20 t', v: '—', body: 'Refrijerator', p: 'Taklif bering', pk: 'narx kelishiladi', mk: '', mkc: '', mkt: '', co: ['AE', 'AgroExport', '4.5', '12', '—'] },
];

const loadCard = (l) => `<div class="card ld ${l.s ? 'sel' : ''}">
 <div><div style="display:flex;gap:8px;margin-bottom:10px">${l.new ? `<span class="chip ok">${ic('zap', 12)}Yangi · 4 daq oldin</span>` : ''}<span class="chip n">${ic('cal', 12)}${l.d[0]} – ${l.d[1]}</span><span class="chip n">${ic('route', 12)}${l.km} km · ~4 kun</span></div>
  <div class="tl"><span class="dot"></span><span class="city">${l.a[0]}<small>${l.a[1]}</small></span><span class="vl"></span><span></span><span class="dot e"></span><span class="city">${l.b[0]}<small>${l.b[1]}</small></span></div>
  <div class="spec"><span>${ic('package', 15)}${l.name}</span><span>${ic('fuel', 15)}${l.w} · ${l.v}</span><span>${ic('truck', 15)}${l.body}</span><span>${ic('wallet', 15)}Bank o'tkazmasi</span></div></div>
 <div class="rt"><div><div class="price">${l.p}</div><div class="ppk">${l.pk}</div></div>${l.mk ? `<span class="chip ${l.mkc}">${l.mkc === 'ok' ? ic('up', 12) : ''}${l.mk} ${l.mkt}</span>` : ''}</div>
 <div class="cmp"><span class="av" style="width:36px;height:36px;font-size:12.5px">${l.co[0]}</span><div><b>${l.co[1]} ${verBadge}</b><div class="mu" style="font-size:12.5px">${stars()} ${l.co[2]} · ${l.co[3]} ta baho · to'lov ${l.co[4]}</div></div>
  <div class="acts"><span class="hb">${ic('heart', 17)}</span><span class="btn sm">${ic('wallet', 15)}Narx taklif qilish</span><span class="btn p sm">${ic('msg', 15)}Yozish</span></div></div>
</div>`;

const map = `<svg viewBox="0 0 470 300" width="470" height="300"><defs><pattern id="d2" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#b9dcef"/></pattern></defs>
<rect width="470" height="300" fill="#eaf6fc"/><rect width="470" height="300" fill="url(#d2)"/>
<path d="M40 70 C120 30 260 30 340 60 S460 110 460 180 L460 280 L20 280 L20 140Z" fill="#d6eef9"/>
<path d="M360 230 C300 160 220 110 120 70" stroke="#0077b6" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M360 230 C320 200 260 150 190 118" stroke="#48cae4" stroke-width="3" stroke-dasharray="6 6" fill="none"/>
<path d="M360 230 C300 190 240 150 205 140" stroke="#48cae4" stroke-width="3" stroke-dasharray="6 6" fill="none" opacity=".6"/>
<circle cx="360" cy="230" r="22" fill="#0077b6" opacity=".14"/><circle cx="360" cy="230" r="10" fill="#0077b6" stroke="#fff" stroke-width="3"/>
<circle cx="120" cy="70" r="10" fill="#fff" stroke="#0077b6" stroke-width="4"/>
<circle cx="190" cy="118" r="7" fill="#fff" stroke="#48cae4" stroke-width="3"/><circle cx="205" cy="140" r="7" fill="#fff" stroke="#48cae4" stroke-width="3"/>
<g font-family="Inter" font-weight="700" font-size="12.5" fill="#0b2540"><text x="374" y="234">Toshkent</text><text x="134" y="60">Moskva · $2 800</text><text x="148" y="110">Qozon</text><text x="214" y="160">Yekaterinburg</text></g>
<rect x="300" y="14" width="156" height="34" rx="10" fill="#fff" stroke="#dbe8f1"/><text x="314" y="36" font-family="Inter" font-size="12.5" font-weight="700" fill="#0077b6">3 ta yuk xaritada</text></svg>`;

const body = `${header(0, true)}
<div class="sbar">
 <div class="seg"><span class="on">${ic('package', 16)}Yuk qidirish</span><span>${ic('truck', 16)}Mashina qidirish</span></div>
 <div class="f" style="flex:1.3">${ic('pin', 18)}<div><small>Qayerdan</small><b>Toshkent + 50 km</b></div></div>
 <span class="swp">${ic('swap', 15)}</span>
 <div class="f" style="flex:1.3">${ic('pin', 18)}<div><small>Qayerga</small><b>Rossiya · barcha shaharlar</b></div></div>
 <div class="f" style="flex:.9">${ic('cal', 18)}<div><small>Sana</small><b>14–18 dek</b></div></div>
 <div class="f" style="flex:.9">${ic('truck', 18)}<div><small>Kuzov</small><b>Tentli, Ref</b></div></div>
 <span class="btn g" style="height:52px;padding:0 24px">${ic('search', 18)}Topish</span>
</div>
<div class="chips"><span class="mu" style="font-weight:600;margin-right:4px">${ic('sliders', 15)} Filtrlar:</span>
 <span class="fchip on">${ic('shield', 14)}Faqat tekshirilganlar</span><span class="fchip on">${ic('star', 14)}Reyting 4.5+</span><span class="fchip">${ic('fuel', 14)}Og'irlik: 10–22 t</span><span class="fchip">${ic('wallet', 14)}To'lov turi</span><span class="fchip">${ic('clock', 14)}Tez to'laydiganlar</span>
 <span style="margin-left:auto" class="fchip on">${ic('bell', 14)}Qidiruv saqlangan · Telegram'ga xabar ✓</span></div>

<div class="main">
 <div>
  <div class="rh"><div><span class="h2">37 ta yuk</span><span class="mu" style="margin-left:10px">o'rtacha bozor narxi: <b style="color:var(--tx)">$0.82/km</b></span></div><span class="mu">Saralash: <b style="color:var(--tx)">Mos kelishi ${ic('chevron', 14)}</b></span></div>
  ${loads.map(loadCard).join('')}
 </div>
 <div class="side">
  <div class="card mapc">${map}</div>
  <div class="card co">
   <div style="display:flex;gap:12px;align-items:center"><span class="av" style="width:52px;height:52px;font-size:17px">LT</span><div style="flex:1"><b style="font-size:17px">LogiTrans Group ${verBadge}</b><div class="mu" style="font-size:12.5px">Ekspeditor · Toshkent · 2019 yildan</div></div><span class="chip ok">${ic('shield', 12)}Tekshirilgan</span></div>
   <div class="kv"><div><b>4.9 ★</b><span>128 ta baho</span></div><div><b>2 kun</b><span>o'rtacha to'lov</span></div><div><b>412</b><span>bitim</span></div></div>
   <div class="bars">${[['5 ★', 88], ['4 ★', 9], ['3 ★', 2], ['1–2 ★', 1]].map(([k, v]) => `<div class="br"><span>${k}</span><i><b style="width:${v}%"></b></i><span>${v}%</span></div>`).join('')}</div>
   <div style="border-top:1px solid var(--bd2);margin-top:14px;padding-top:12px;font-size:13px"><b>So'nggi sharh</b> ${stars()}<p class="mu" style="margin-top:4px">"To'lov vaqtida, hujjatlar tayyor edi. Yana ishlaymiz." — Ali Trans</p></div>
  </div>
  <div class="alert"><span style="width:40px;height:40px;border-radius:12px;background:var(--tg);color:#fff;display:grid;place-items:center">${ic('tg', 20)}</span><div><b>Yangi yuk chiqsa — Telegram'ga</b><div class="mu" style="font-size:12.5px">Bu qidiruv bo'yicha oxirgi 24 soatda 11 ta xabar yuborildi</div></div></div>
 </div>
</div>
${footer}`;

require('fs').writeFileSync('2-birja.html', page('Birja', '2 · Birja: qidiruv natijalari', body, css));
