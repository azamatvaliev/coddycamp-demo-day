const { ic, stars, page, verBadge } = require('./lib');

const css = `
body{background:linear-gradient(160deg,#eaf6fc,#f4f9fc 50%,#e7f5fc)}
.top{text-align:center;padding:40px 0 10px}
.top h1{font-size:34px;letter-spacing:-1px;color:var(--ink)}
.top p{color:var(--mu);font-size:16px;margin-top:6px}
.phones{display:flex;justify-content:center;gap:56px;padding:26px 0 50px}
.ph{width:360px;height:760px;border-radius:48px;background:#0b2540;padding:12px;box-shadow:0 40px 80px rgba(11,37,64,.25),inset 0 0 0 2px #23405e;position:relative}
.scr{width:100%;height:100%;border-radius:38px;overflow:hidden;background:var(--bg);display:flex;flex-direction:column;position:relative}
.notch{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:110px;height:30px;border-radius:20px;background:#0b2540;z-index:5}
.sb{height:46px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 28px 6px;font-size:13px;font-weight:700}
.cap{text-align:center;margin-top:18px;font-weight:700;color:var(--ink)}.cap span{display:block;color:var(--mu);font-weight:500;font-size:13px}
/* 1 */
.apph{padding:6px 18px 12px;display:flex;justify-content:space-between;align-items:center}
.sw{margin:0 16px;background:#fff;border-radius:18px;padding:12px;box-shadow:0 8px 20px rgba(11,37,64,.08)}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--bg);border-radius:12px;padding:3px;margin-bottom:10px}
.seg span{text-align:center;padding:8px;border-radius:10px;font-weight:700;font-size:13px;color:var(--mu)}.seg .on{background:#fff;color:var(--brand);box-shadow:0 2px 6px rgba(0,0,0,.06)}
.fl{display:flex;gap:10px;align-items:center;padding:9px 4px;border-bottom:1px solid var(--bd2);font-size:14px}.fl .ic{color:var(--brand)}.fl small{display:block;font-size:10.5px;color:var(--mu);font-weight:700;text-transform:uppercase}
.mt{padding:16px 18px 8px;display:flex;justify-content:space-between;align-items:center;font-weight:800;color:var(--ink)}
.mc{margin:0 16px 10px;background:#fff;border-radius:16px;padding:12px 14px;border:1px solid var(--bd)}
.mc .r{display:flex;justify-content:space-between;align-items:center}
.pc{font-weight:800;color:var(--b7)}
.tab{margin-top:auto;background:#fff;border-top:1px solid var(--bd);display:grid;grid-template-columns:repeat(5,1fr);padding:8px 6px 22px}
.tab span{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.5px;font-weight:600;color:var(--mu)}.tab .on{color:var(--brand)}
.fab{width:50px;height:50px;border-radius:16px;background:linear-gradient(135deg,#0096c7,var(--sky));color:#fff;display:grid;place-items:center;margin-top:-26px;box-shadow:0 10px 20px rgba(0,150,199,.35)}
/* 2 */
.dh{background:linear-gradient(140deg,var(--b7),var(--brand) 60%,var(--sky));color:#fff;padding:8px 18px 22px}
.dh .nv{display:flex;justify-content:space-between;margin-bottom:14px}
.rtl{display:grid;grid-template-columns:14px 1fr;gap:2px 10px;align-items:center}
.d1{width:12px;height:12px;border-radius:50%;border:3px solid #fff}.d2{width:12px;height:12px;border-radius:50%;background:#fff}
.vl{width:2px;height:14px;background:rgba(255,255,255,.4);justify-self:center}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:14px 16px}
.grid div{background:#fff;border:1px solid var(--bd);border-radius:12px;padding:10px 12px;font-size:12px;color:var(--mu);font-weight:600}.grid b{display:block;color:var(--tx);font-size:14.5px;margin-top:2px}
.sheet{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:26px 26px 0 0;padding:10px 18px 26px;box-shadow:0 -14px 40px rgba(11,37,64,.2)}
.grab{width:40px;height:5px;border-radius:3px;background:var(--bd);margin:0 auto 12px}
.big{font-size:34px;font-weight:800;text-align:center;color:var(--b7);letter-spacing:-1px;margin:6px 0}
.qp{display:flex;gap:6px;justify-content:center;margin:8px 0 14px}.qp span{border:1px solid var(--bd);border-radius:999px;padding:6px 12px;font-weight:700;font-size:13px}.qp .on{background:var(--b50);border-color:var(--b100);color:var(--brand)}
.hint{display:flex;gap:6px;align-items:center;justify-content:center;font-size:12.5px;color:var(--ok);font-weight:600;margin-bottom:12px}
.dim{position:absolute;inset:0;background:rgba(11,37,64,.35)}
/* 3 tg */
.tgh{background:#fff;display:flex;gap:10px;align-items:center;padding:6px 14px 10px;border-bottom:1px solid #e5e7eb}
.tgb{flex:1;background:#cfe6d9 url('') ;background:linear-gradient(180deg,#d7e9f4,#c9e3d6);padding:12px;display:flex;flex-direction:column;gap:8px}
.tm{background:#fff;border-radius:14px 14px 14px 4px;padding:10px 12px;font-size:13px;line-height:1.5;max-width:92%;box-shadow:0 1px 1px rgba(0,0,0,.08)}
.tm.me{align-self:flex-end;background:#e3fdd0;border-radius:14px 14px 4px 14px}
.tm small{display:block;text-align:right;font-size:10.5px;color:#7d8b99}
.kbd{display:grid;grid-template-columns:1fr 1fr;gap:5px;max-width:92%}.kbd span{background:rgba(255,255,255,.75);border-radius:9px;padding:8px;text-align:center;font-weight:600;font-size:12.5px;color:#2481cc}
.tgi{background:#fff;padding:10px 14px 24px;display:flex;gap:10px;align-items:center;color:#9aa5b1;font-size:14px}
.push{position:absolute;top:52px;left:10px;right:10px;background:rgba(255,255,255,.96);border-radius:20px;padding:12px 14px;box-shadow:0 14px 30px rgba(0,0,0,.18);display:flex;gap:10px;z-index:4}
`;

const status = `<div class="sb"><span>9:41</span><span>●●● 5G 🔋</span></div>`;

const p1 = `<div class="ph"><div class="notch"></div><div class="scr">${status}
 <div class="apph"><div><div class="mu" style="font-size:12.5px">Xayrli tong,</div><b style="font-size:19px;color:var(--ink)">Ali 👋</b></div><div style="display:flex;gap:8px"><span class="ib" style="width:38px;height:38px">${ic('bell', 18)}<i>3</i></span><span class="av" style="width:38px;height:38px;font-size:13px">AV</span></div></div>
 <div class="sw"><div class="seg"><span>Mashina topish</span><span class="on">Yuk topish</span></div>
  <div class="fl">${ic('pin', 18)}<div><small>Qayerdan</small><b>Toshkent (hozirgi joy)</b></div></div>
  <div class="fl">${ic('pin', 18)}<div><small>Qayerga</small><b>Istalgan</b></div></div>
  <div class="fl" style="border:none">${ic('truck', 18)}<div><small>Mashinam</small><b>MAN · Tentli · 20 t</b></div></div>
  <span class="btn g" style="width:100%;margin-top:6px">${ic('search', 17)}12 ta mos yuk</span></div>
 <div class="mt">🎯 Siz uchun mos <span class="mu" style="font-size:12.5px;font-weight:600">Barchasi</span></div>
 ${[['96%', 'Toshkent → Moskva', 'Paxta · 20 t · 14 dek', '$2 800'], ['88%', 'Chirchiq → Qozon', 'Tekstil · 18 t · 15 dek', '$2 500']].map(([s, r, d, p]) => `<div class="mc"><div class="r"><span class="chip ok">${s} mos</span><span class="pc">${p}</span></div><b style="display:block;margin-top:8px">${r}</b><span class="mu" style="font-size:12.5px">${d}</span></div>`).join('')}
 <div class="tab"><span class="on">${ic('home', 20)}Asosiy</span><span>${ic('search', 20)}Birja</span><span><span class="fab">${ic('plus', 24)}</span></span><span>${ic('msg', 20)}Chat</span><span>${ic('user', 20)}Profil</span></div>
</div></div>`;

const p2 = `<div class="ph"><div class="notch"></div><div class="scr">
 <div class="dh">${status.replace('class="sb"', 'class="sb" style="color:#fff;padding:0 10px 6px"')}
  <div class="nv">${ic('arrow', 20, 'style="transform:rotate(180deg)"')}<span style="display:flex;gap:14px">${ic('heart', 20)}${ic('more', 20)}</span></div>
  <div class="rtl"><span class="d1"></span><b style="font-size:18px">Toshkent</b><span class="vl"></span><span style="font-size:12px;opacity:.8">3 360 km · ~4 kun</span><span class="d2"></span><b style="font-size:18px">Moskva</b></div>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px"><span class="chip" style="background:rgba(255,255,255,.18);color:#fff">14–17 dek</span><b style="font-size:24px">$2 800</b></div></div>
 <div class="grid"><div>Yuk<b>Paxta tolasi</b></div><div>Og'irlik / hajm<b>20 t · 82 m³</b></div><div>Kuzov<b>Tentli</b></div><div>To'lov<b>O'tkazma</b></div></div>
 <div class="mc" style="display:flex;gap:10px;align-items:center"><span class="av" style="width:40px;height:40px;font-size:13px">LT</span><div><b>LogiTrans ${verBadge}</b><div class="mu" style="font-size:12px">${stars()} 4.9 · to'lov 2 kun</div></div></div>
 <div class="dim"></div>
 <div class="sheet"><div class="grab"></div><b style="font-size:17px;display:block;text-align:center">Narx taklif qilish</b>
  <div class="big">$2 650</div>
  <div class="qp"><span>−5%</span><span class="on">$2 650</span><span>E'lon narxi</span><span>+3%</span></div>
  <div class="hint">${ic('up', 15)}Bozor narxi $2 820 — taklifingiz real</div>
  <span class="btn p" style="width:100%;padding:14px">${ic('send', 17)}Taklif yuborish</span></div>
</div></div>`;

const p3 = `<div class="ph"><div class="notch"></div><div class="scr">${status}
 <div class="push"><span style="width:38px;height:38px;border-radius:10px;background:var(--tg);color:#fff;display:grid;place-items:center;flex-shrink:0">${ic('tg', 18)}</span><div style="font-size:12.5px"><b>LogiTask Bot</b> <span class="mu">· hozir</span><br>🔔 Taklifingiz qabul qilindi! Toshkent → Moskva, $2 650</div></div>
 <div class="tgh" style="margin-top:86px">${ic('arrow', 20, 'style="transform:rotate(180deg);color:#2481cc"')}<span class="av" style="width:38px;height:38px;background:var(--tg)">${ic('truck', 17)}</span><div><b>LogiTask Bot</b><div style="font-size:12px;color:#7d8b99">bot</div></div></div>
 <div class="tgb">
  <div class="tm">🔔 <b>Yangi yuk — 96% mos</b><br>📍 Toshkent → Moskva<br>📦 Paxta tolasi · 20 t · Tentli<br>📅 14–17 dek · 💵 <b>$2 800</b><br>⭐ 4.9 · LogiTrans ✔<small>09:58</small></div>
  <div class="kbd"><span>💬 Yozish</span><span>💵 Taklif berish</span><span>📞 Raqam</span><span>🌐 Saytda ochish</span></div>
  <div class="tm me">💵 Taklif berish<small>10:01 ✓✓</small></div>
  <div class="tm">Narxni kiriting yoki tanlang:<small>10:01</small></div>
  <div class="kbd"><span>$2 650</span><span>$2 800</span></div>
  <div class="tm me">$2 650<small>10:02 ✓✓</small></div>
  <div class="tm">✅ Taklif yuborildi. Javob kelishi bilan xabar beraman.<small>10:02</small></div>
 </div>
 <div class="tgi">${ic('clip', 20)}<span style="flex:1">Xabar</span>${ic('send', 20, 'style="color:#2481cc"')}</div>
</div></div>`;

const body = `<div class="top"><h1>Mobil ilova va Telegram bot</h1><p>Haydovchilar ko'proq telefonda ishlaydi — eng muhim harakatlar 1–2 bosishda</p></div>
<div class="phones">
 <div>${p1}<div class="cap">Ilova — bosh sahifa<span>Mashinaga mos yuklar avtomatik</span></div></div>
 <div>${p2}<div class="cap">Yuk sahifasi — narx taklifi<span>Bozor narxi bilan solishtirish</span></div></div>
 <div>${p3}<div class="cap">Telegram bot<span>Saytga kirmasdan taklif yuborish</span></div></div>
</div>`;

require('fs').writeFileSync('4-mobil.html', page('Mobil', '4 · Mobil ilova va Telegram bot', body, css));
