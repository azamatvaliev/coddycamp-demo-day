const { ic, stars, spark, page, header, footer, verBadge } = require('./lib');

// Sxematik xarita: shaharlar va marshrutlar
const map = `<svg viewBox="0 0 560 420" width="560" height="420" class="map">
<defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#b9dcef"/></pattern>
<linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#48cae4"/><stop offset="1" stop-color="#0077b6"/></linearGradient></defs>
<rect width="560" height="420" rx="24" fill="#eaf6fc"/><rect width="560" height="420" rx="24" fill="url(#dots)"/>
<path d="M60 120 C140 60 260 50 360 80 S520 120 540 200 L540 330 C460 380 300 400 180 370 S40 300 30 220 Z" fill="#d6eef9" opacity=".8"/>
<path d="M392 300 C330 200 250 140 170 92" stroke="url(#rg)" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M392 300 C350 320 300 330 250 318" stroke="#48cae4" stroke-width="3" stroke-dasharray="7 7" fill="none"/>
<path d="M392 300 C440 260 470 230 492 206" stroke="#48cae4" stroke-width="3" stroke-dasharray="7 7" fill="none"/>
<path d="M392 300 C300 290 180 300 90 305" stroke="#48cae4" stroke-width="3" stroke-dasharray="7 7" fill="none"/>
${[[392, 300, 'Toshkent', 1], [170, 92, 'Moskva', 1], [250, 318, 'Samarqand'], [492, 206, 'Olmaota'], [90, 305, 'Istanbul'], [235, 150, 'Qozon']].map(([x, y, n, big]) => `
<circle cx="${x}" cy="${y}" r="${big ? 11 : 7}" fill="${big ? '#0077b6' : '#fff'}" stroke="#0077b6" stroke-width="3"/>${big ? `<circle cx="${x}" cy="${y}" r="20" fill="#0077b6" opacity=".15"/>` : ''}
<text x="${x + 14}" y="${y + 4}" font-size="13" font-weight="700" fill="#0b2540" font-family="Inter">${n}</text>`).join('')}
<g transform="translate(262 176) rotate(-38)"><rect x="-17" y="-11" width="34" height="22" rx="6" fill="#0077b6"/><path d="M-9 -4h10v8h-10zM1 -1h5l3 3v2h-8z" fill="#fff"/></g>
</svg>`;

const css = `
.hero{display:grid;grid-template-columns:1fr 560px;gap:48px;padding:48px 56px 40px;background:linear-gradient(180deg,#fff,var(--bg))}
.kick{display:inline-flex;align-items:center;gap:8px;background:var(--b50);color:var(--brand);font-weight:700;font-size:13px;padding:6px 12px;border-radius:999px}
.hero h1{font-size:46px;line-height:1.08;letter-spacing:-1.6px;font-weight:800;color:var(--ink);margin:16px 0 12px}
.hero h1 span{background:linear-gradient(90deg,var(--brand),var(--sky));-webkit-background-clip:text;color:transparent}
.hero p.lead{font-size:17px;color:var(--mu);max-width:560px;line-height:1.55}
.sc{margin-top:26px;padding:8px;border-radius:18px;box-shadow:0 20px 50px rgba(11,37,64,.12)}
.tabs{display:flex;gap:6px;padding:4px 4px 10px}
.tabs span{display:flex;gap:8px;align-items:center;padding:10px 16px;border-radius:10px;font-weight:700;color:var(--mu)}
.tabs .on{background:var(--b50);color:var(--brand)}
.fields{display:grid;grid-template-columns:1fr 40px 1fr .8fr auto;gap:8px;align-items:center}
.f{border:1px solid var(--bd);border-radius:12px;padding:9px 14px;display:flex;gap:10px;align-items:center;background:#fff}
.f small{display:block;font-size:11px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.4px}
.f b{font-size:15px}
.f .ic{color:var(--brand)}
.swp{width:40px;height:40px;border-radius:50%;border:1px solid var(--bd);display:grid;place-items:center;color:var(--brand);background:#fff}
.fields .btn{height:56px;padding:0 26px;font-size:15.5px}
.trust{display:flex;gap:22px;margin-top:22px;color:var(--mu);font-weight:600;font-size:13.5px}
.trust span{display:flex;gap:7px;align-items:center}.trust .ic{color:var(--ok)}
.mapw{position:relative}
.float{position:absolute;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 16px 40px rgba(11,37,64,.16);border:1px solid var(--bd);font-size:13px}
.float b{display:block;font-size:14px}
.f1{top:26px;right:-12px;width:240px}.f2{bottom:26px;left:-22px;width:250px}.f3{top:200px;right:-26px;width:220px}
.row{display:flex;gap:10px;align-items:center}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:0 56px}
.st{padding:20px 22px;display:flex;gap:14px;align-items:center}
.st .ico{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--b50);color:var(--brand)}
.st b{font-size:26px;letter-spacing:-.5px;display:block;color:var(--ink)}
.sec{padding:40px 56px 0}
.sec-h{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:16px}
.rates{display:grid;grid-template-columns:1.3fr 1fr;gap:20px}
.rt th{text-align:left;font-size:11.5px;color:var(--mu);font-weight:700;text-transform:uppercase;letter-spacing:.4px;padding:12px 18px;background:#f8fbfd;border-bottom:1px solid var(--bd)}
.rt td{padding:13px 18px;border-bottom:1px solid var(--bd2);font-weight:600}
.rt tr:last-child td{border-bottom:none}
.rt table{width:100%;border-collapse:collapse}
.route{display:flex;align-items:center;gap:8px;font-weight:700}.route .ic{color:var(--sky)}
.up{color:var(--ok);display:inline-flex;gap:4px;align-items:center}.dn{color:var(--red);display:inline-flex;gap:4px;align-items:center}
.feat{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.fc{padding:22px}
.fc .ico{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;margin-bottom:14px}
.fc b{font-size:16px;display:block;margin-bottom:6px;color:var(--ink)}
.fc p{color:var(--mu);line-height:1.5;font-size:13.5px}
.promo{margin:40px 56px 0;border-radius:24px;background:linear-gradient(120deg,var(--b7),var(--brand) 55%,var(--sky));color:#fff;display:grid;grid-template-columns:1fr 360px;gap:30px;padding:34px 40px;overflow:hidden;position:relative}
.promo h3{font-size:28px;letter-spacing:-.6px}
.promo p{opacity:.9;margin:8px 0 20px;font-size:15px;max-width:520px;line-height:1.5}
.tgm{background:#fff;color:var(--tx);border-radius:16px;padding:14px;box-shadow:0 20px 40px rgba(0,0,0,.2);align-self:center}
.tgm .tgh{display:flex;gap:10px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--bd2);margin-bottom:10px}
.bub{background:#eef6ff;border-radius:12px 12px 12px 4px;padding:10px 12px;font-size:13px;line-height:1.5}
.kb{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.kb span{background:#f1f5f9;border-radius:8px;padding:8px;text-align:center;font-weight:600;font-size:12.5px;color:var(--tg)}
.rev{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.rv{padding:20px}.rv p{margin:10px 0 14px;line-height:1.55;color:#334155}
`;

const rates = [
  ['Toshkent', 'Moskva', '0.84', '+4.2%', [70, 72, 71, 74, 76, 75, 79, 81], 1],
  ['Toshkent', 'Olmaota', '0.95', '+1.8%', [80, 79, 82, 81, 83, 84, 83, 85], 1],
  ['Samarqand', 'Qozon', '0.81', '−2.1%', [85, 84, 82, 83, 80, 79, 80, 78], 0],
  ['Istanbul', 'Toshkent', '0.72', '+6.5%', [60, 61, 63, 62, 66, 68, 70, 72], 1],
  ['Farg\'ona', 'Toshkent', '1.10', '−0.6%', [90, 92, 91, 90, 89, 90, 89, 88], 0],
];

const body = `${header(-1, false)}
<section class="hero">
 <div>
  <span class="kick">${ic('zap', 15)} O'zbekiston, MDH va Yevropa bo'ylab</span>
  <h1>Yukingizga <span>mashina</span>,<br>mashinangizga <span>yuk</span> — 1 daqiqada</h1>
  <p class="lead">Tekshirilgan yuk egalari va tashuvchilar bilan to'g'ridan-to'g'ri ishlang: chatda kelishing, narx taklif qiling, yukni xaritada kuzating.</p>
  <div class="card sc">
   <div class="tabs"><span class="on">${ic('truck', 18)}Mashina topish</span><span>${ic('package', 18)}Yuk topish</span></div>
   <div class="fields">
    <div class="f">${ic('pin', 20)}<div><small>Qayerdan</small><b>Toshkent, UZ</b></div></div>
    <div class="swp">${ic('swap', 16)}</div>
    <div class="f">${ic('pin', 20)}<div><small>Qayerga</small><b>Moskva, RU</b></div></div>
    <div class="f">${ic('cal', 20)}<div><small>Sana</small><b>14–16 dek</b></div></div>
    <span class="btn g">${ic('search', 19)}Topish</span>
   </div>
  </div>
  <div class="trust"><span>${ic('shield', 17)}Har bir kompaniya tekshiriladi</span><span>${ic('msg', 17)}Ichki chat</span><span>${ic('tg', 17, 'style="color:#229ed9"')}Telegram orqali xabarnoma</span></div>
 </div>
 <div class="mapw">${map}
  <div class="float f1"><div class="row"><span class="chip ok">${ic('package', 13)}Yangi yuk</span><span class="mu" style="margin-left:auto">1 daq</span></div><b style="margin-top:8px">Toshkent → Moskva</b><span class="mu">Paxta · 20 t · Tentli</span><div class="row" style="margin-top:8px;justify-content:space-between"><b style="color:var(--b7)">$2 800</b><span class="chip">${ic('up', 13)}bozordan +3%</span></div></div>
  <div class="float f3"><div class="row"><span class="av" style="width:34px;height:34px;font-size:12px">AT</span><div><b>Ali Trans ${verBadge}</b><span class="mu">${stars()} 4.9</span></div></div></div>
  <div class="float f2"><div class="row"><span style="width:36px;height:36px;border-radius:10px;background:var(--ok50);color:var(--ok);display:grid;place-items:center">${ic('check', 20)}</span><div><b>Taklif qabul qilindi</b><span class="mu">$2 650 · 14-dek yuklash</span></div></div></div>
 </div>
</section>

<div class="stats">
 ${[['package', '1 248', 'faol yuk e\'loni'], ['truck', '836', 'bo\'sh mashina'], ['shield', '4 120', 'tekshirilgan kompaniya'], ['clock', '12 daq', 'o\'rtacha javob vaqti']].map(([i, n, t]) => `<div class="card st"><span class="ico">${ic(i, 24)}</span><div><b>${n}</b><span class="mu">${t}</span></div></div>`).join('')}
</div>

<section class="sec">
 <div class="sec-h"><div><div class="h2">Bozor narxlari</div><div class="mu" style="margin-top:4px">Haqiqiy bitimlar asosida, so'nggi 7 kun · $/km</div></div><span class="btn sm">Barcha yo'nalishlar ${ic('arrow', 15)}</span></div>
 <div class="rates">
  <div class="card rt"><table><tr><th>Yo'nalish</th><th>O'rtacha narx</th><th>Hafta</th><th>8 hafta</th></tr>
  ${rates.map(([a, b, p, ch, v, u]) => `<tr><td><span class="route">${a} ${ic('arrow', 15)} ${b}</span></td><td>$${p}/km</td><td><span class="${u ? 'up' : 'dn'}">${ic(u ? 'up' : 'down', 15)}${ch}</span></td><td>${spark(v, u ? '#16a34a' : '#dc2626')}</td></tr>`).join('')}
  </table></div>
  <div class="card" style="padding:22px">
   <b style="font-size:16px">Toshkent → Moskva</b><div class="mu" style="font-size:13px">20 t tentli fura · 3 360 km</div>
   <div style="display:flex;gap:28px;margin:16px 0"><div><span class="mu" style="font-size:12px">O'rtacha</span><b style="display:block;font-size:26px;color:var(--b7)">$2 820</b></div><div><span class="mu" style="font-size:12px">Diapazon</span><b style="display:block;font-size:18px;margin-top:6px">$2 450 – $3 150</b></div></div>
   <svg width="100%" height="120" viewBox="0 0 400 120" preserveAspectRatio="none"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0077b6" stop-opacity=".25"/><stop offset="1" stop-color="#0077b6" stop-opacity="0"/></linearGradient></defs>
   <path d="M0 80 L50 74 L100 78 L150 62 L200 66 L250 50 L300 54 L350 38 L400 30 L400 120 L0 120Z" fill="url(#ar)"/><path d="M0 80 L50 74 L100 78 L150 62 L200 66 L250 50 L300 54 L350 38 L400 30" fill="none" stroke="#0077b6" stroke-width="3"/>
   <circle cx="400" cy="30" r="5" fill="#0077b6"/></svg>
   <div class="mu" style="display:flex;justify-content:space-between;font-size:11.5px"><span>Okt</span><span>Noy</span><span>Dek</span></div>
  </div>
 </div>
</section>

<section class="sec">
 <div class="sec-h"><div class="h2">Nega LogiTask?</div></div>
 <div class="feat">
 ${[['msg', '#e7f5fc', '#0077b6', 'Chat va narx taklifi', 'Qo\'ng\'iroqsiz kelishing: narx taklif qiling, hujjat va rasm yuboring. Yozishmalar saqlanib qoladi.'],
    ['shield', '#e8f7ee', '#16a34a', 'Tekshirilgan kompaniyalar', 'STIR, guvohnoma va telefon tekshiriladi. Reyting va sharhlar haqiqiy bitimlardan keyin qoldiriladi.'],
    ['tg', '#e6f5fc', '#229ed9', 'Telegram xabarnomalari', 'Yo\'nalishingiz bo\'yicha yangi yuk chiqsa — darhol Telegram\'ga xabar keladi. Saytga kirish shart emas.'],
    ['pin', '#fff5e5', '#d97706', 'Yukni kuzatish', 'Haydovchi ilovasi orqali yuk qayerdaligini xaritada ko\'ring. "Qayerdasiz?" qo\'ng\'iroqlari kerak emas.'],
    ['file', '#f3edff', '#7c3aed', 'Elektron hujjatlar', 'CMR, yuk xati va invoysni telefon kamerasi bilan yuklang. Hammasi bitim ichida saqlanadi.'],
    ['route', '#feeeee', '#dc2626', 'Qaytish yuki', 'Manzilga yetgach bo\'sh qaytmang: tizim qaytish yo\'nalishidagi mos yuklarni o\'zi taklif qiladi.']]
    .map(([i, bg, c, t, d]) => `<div class="card fc"><span class="ico" style="background:${bg};color:${c}">${ic(i, 22)}</span><b>${t}</b><p>${d}</p></div>`).join('')}
 </div>
</section>

<div class="promo">
 <div><span class="kick" style="background:rgba(255,255,255,.18);color:#fff">${ic('tg', 15)} @logitask_bot</span>
  <h3 style="margin-top:14px">Yuklar Telegram'ingizga o'zi kelsin</h3>
  <p>Yo'nalish va kuzov turini bir marta sozlang — mos yuk yoki mashina chiqishi bilan bot xabar yuboradi. Javob berish va narx taklif qilish ham to'g'ridan-to'g'ri Telegram'dan.</p>
  <div style="display:flex;gap:10px"><span class="btn tg lg">${ic('tg', 18)}Botni ulash</span><span class="btn lg" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.5)">Mobil ilova</span></div></div>
 <div class="tgm"><div class="tgh"><span class="av" style="width:38px;height:38px;background:var(--tg)">${ic('truck', 18)}</span><div><b>LogiTask Bot</b><div class="mu" style="font-size:12px">bot</div></div></div>
  <div class="bub">🔔 <b>Yangi yuk — 96% mos</b><br>Toshkent → Moskva · 14 dek<br>Paxta tolasi · 20 t · Tentli<br>💵 <b>$2 800</b> · ⭐ 4.9 LogiTrans ✔</div>
  <div class="kb"><span>💬 Yozish</span><span>💵 Taklif</span><span>📞 Qo'ng'iroq</span><span>🔕 O'chirish</span></div></div>
</div>

<section class="sec" style="padding-bottom:40px">
 <div class="sec-h"><div class="h2">Foydalanuvchilar fikri</div></div>
 <div class="rev">
 ${[['SR', 'Sardor R.', 'Tashuvchi · 3 ta fura', 'Qaytish yuki funksiyasi tufayli Moskvadan endi bo\'sh qaytmayman. Oyiga 2 ta qo\'shimcha reys.'],
    ['MK', 'Malika K.', 'Logist · Agro eksport', 'Avval 10 ta Telegram guruhga yozardim. Endi bitta e\'lon — 15 daqiqada 6 ta taklif keladi.'],
    ['JT', 'Jasur T.', 'Ekspeditor', 'Reyting va tekshiruv belgisi juda yordam beradi — notanish tashuvchiga ham ishonch bilan beraman.']]
    .map(([a, n, r, t]) => `<div class="card rv">${stars()}<p>"${t}"</p><div class="row"><span class="av" style="width:38px;height:38px;font-size:13px">${a}</span><div><b>${n}</b><div class="mu" style="font-size:12.5px">${r}</div></div></div></div>`).join('')}
 </div>
</section>
${footer}`;

require('fs').writeFileSync('1-bosh-sahifa.html', page('Bosh sahifa', '1 · Bosh sahifa (mehmon uchun)', body, css));
