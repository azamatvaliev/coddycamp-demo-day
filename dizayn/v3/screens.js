const { ic } = require('../v2/lib');
const st = (n = 5) => `<span class="stars">${Array.from({ length: n }, () => ic('star', 13)).join('')}</span>`;
const ver = `<span class="ver">${ic('check', 10, 'stroke-width="3.5"')}</span>`;

const header = (active) => {
  const nav = [['package', 'Yuklar'], ['truck', 'Transport'], ['file', "Mening e'lonlarim"], ['msg', 'Xabarlar', 3]];
  return `<div class="hdr"><div class="logo"><svg class="lmk" width="38" height="38" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#06090f"/><path class="lpath" d="M22 14 V40 Q22 46 28 46 H42" stroke="url(#lgG)" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="22" cy="14" r="4.5" fill="#fff"/><circle class="ldot" cx="46" cy="46" r="5.5" fill="#d4af6a"/></svg>Logi<b>Task</b></div>
 <nav class="nav">${nav.map(([i, t, c], k) => `<a class="${k === active ? 'on' : ''}">${ic(i, 16)}${t}${c ? `<i>${c}</i>` : ''}</a>`).join('')}</nav>
 <div class="hr"><div class="lang"><span class="on">O'zb</span><span>Ўзб</span><span>Рус</span></div>
 <span class="btn a sm">${ic('plus', 16)}E'lon berish</span><span class="ib only-m">${ic('search', 18)}</span><span class="ib">${ic('bell', 18)}</span><span class="av" style="width:40px;height:40px;font-size:14px">AV</span></div></div>`;
};
const tabbar = (on) => `<div class="tabbar">${[['package', 'Yuklar'], ['truck', 'Transport'], ['plus', ''], ['msg', 'Chat', 3], ['user', 'Profil']].map(([i, t, b], k) => k === 2 ? `<span><span class="fab">${ic('plus', 24)}</span></span>` : `<span class="${k === on ? 'on' : ''}">${ic(i, 21)}${t}${b ? `<i>${b}</i>` : ''}</span>`).join('')}</div>`;
const footer = `<div class="ftr"><div class="cols">
 <div><div class="logo" style="color:#fff"><svg class="lmk" width="38" height="38" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#06090f"/><path class="lpath" d="M22 14 V40 Q22 46 28 46 H42" stroke="url(#lgG)" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="22" cy="14" r="4.5" fill="#fff"/><circle class="ldot" cx="46" cy="46" r="5.5" fill="#d4af6a"/></svg>Logi<b>Task</b></div><p style="margin-top:12px;max-width:340px">Yuk egalari va tashuvchilarni bog'laydigan bepul platforma. O'zbekiston, MDH va Yevropa.</p><div class="fmini only-m"><a>Yuklar</a><a>Transport</a><a>Savol-javob</a><a>Telegram</a><a>Shartlar</a></div></div>
 <div><h5>Yo'nalishlar</h5><a>Toshkent — Moskva</a><a>Toshkent — Olmaota</a><a>Samarqand — Qozon</a><a>Istanbul — Toshkent</a></div>
 <div><h5>Platforma</h5><a>Yuklar</a><a>Transport</a><a>E'lon berish</a><a>Do'stni taklif qilish</a></div>
 <div><h5>Yordam</h5><a>Savol-javob</a><a>+998 71 200-00-00</a><a>Telegram: @logitask</a><a>Shartlar · Maxfiylik</a></div></div>
 <div class="bot"><span>© 2026 LogiTask. Barcha huquqlar himoyalangan.</span><span>Bepul · Ro'yxatdan o'tish 1 daqiqa</span></div></div>`;

const ROWS = [
  ['14.12', '— 17.12', 'Toshkent', 'UZ', 'Moskva', 'RU', '3 360 km', 'Paxta tolasi', '20 t · 82 m³', 'Tentli', '$2 800', "O'tkazma", 'LT', 'LogiTrans', '4.9', 1],
  ['15.12', '— 18.12', 'Samarqand', 'UZ', 'Olmaota', 'KZ', '1 020 km', 'Quritilgan meva', '18 t · 76 m³', 'Refrijerator', '$1 900', 'Naqd', 'AT', 'Ali Trans', '4.7', 1],
  ['12.12', 'bugun', "Farg'ona", 'UZ', 'Toshkent', 'UZ', '310 km', 'Qurilish mollari', '15 t', 'Ochiq', "4 500 000 so'm", 'Karta', 'BC', 'BuildCo', '4.8', 0],
  ['16.12', '— 21.12', 'Istanbul', 'TR', 'Toshkent', 'UZ', '4 150 km', 'Mebel', '10 t · 90 m³', 'Tentli', '$3 600', "O'tkazma", 'MP', 'Mebel Plus', '5.0', 1],
  ['13.12', '— 14.12', 'Qozon', 'RU', 'Samarqand', 'UZ', '3 080 km', 'Metall prokat', '24 t', 'Ochiq', '285 000 ₽', "O'tkazma", 'KM', 'KazMetall', '4.6', 0],
  ['17.12', '— 19.12', 'Andijon', 'UZ', 'Bishkek', 'KG', '360 km', 'Ehtiyot qismlar', '5 t · 30 m³', 'Tentli', 'Kelishiladi', 'Naqd', 'AP', 'AutoParts', '4.5', 0],
];
const row = (r, cls = '') => `<div class="card hov row ${cls}">
 <div class="dt"><b>${r[0]}</b><small>${r[1]}</small></div>
 <div class="rt-c"><div class="rt">${r[2]} <small>${r[3]}</small>${ic('arrow', 16)}${r[4]} <small>${r[5]}</small></div><div class="sub">${ic('route', 13)}${r[6]}</div></div>
 <div class="cg"><b>${r[7]}</b><span>${r[8]}</span></div>
 <div class="bd"><span class="chip n">${ic('truck', 12)}${r[9]}</span></div>
 <div class="pr"><b>${r[10]}</b><span>${r[11]}</span></div>
 <div class="co"><span class="av" style="width:34px;height:34px;font-size:12px">${r[12]}</span><div><b>${r[13]} ${r[15] ? ver : ''}</b><span class="rl">${st()} ${r[14]}</span></div></div>
 <div class="acts"><span class="ib tg" title="Telegram'da ulashish">${ic('tg', 17)}</span><span class="btn p sm">${ic('msg', 15)}Yozish</span></div></div>`;

const listing = (title, n) => `<div class="listing" data-view="table">
 <div class="lh"><div><span class="h2">${title}</span> <span class="mu" style="margin-left:8px">${n}</span></div>
  <div style="display:flex;gap:10px;align-items:center"><span class="lock hide-m">${ic('phone', 14)}Telefon raqamlarini ko'rish uchun kiring</span>
  <span class="msort only-m">${ic('sliders', 14)}Yangilari avval</span><div class="vseg"><button class="on" data-v="table">${ic('sliders', 14)}Jadval</button><button data-v="cards">${ic('package', 14)}Kartochka</button></div></div></div>
 <div class="thead"><span>Sana</span><span>Marshrut</span><span>Yuk</span><span>Kuzov</span><span>Narx</span><span>Kompaniya</span><span></span></div>
 <div class="rows">${ROWS.map((r) => row(r)).join('')}</div>
 <div class="skel">${'<div class="sk"></div>'.repeat(6)}</div></div>`;

const wavesSvg = `<div class="waves"><svg viewBox="0 0 2880 400" preserveAspectRatio="none">
<path d="M0 260 C240 200 480 320 720 260 S1200 200 1440 260 S1920 320 2160 260 S2640 200 2880 260 V400 H0Z" fill="rgba(255,255,255,.08)"/>
<path d="M0 300 C240 250 480 350 720 300 S1200 250 1440 300 S1920 350 2160 300 S2640 250 2880 300 V400 H0Z" fill="rgba(255,255,255,.1)"/>
<path d="M0 340 C240 310 480 370 720 340 S1200 310 1440 340 S1920 370 2160 340 S2640 310 2880 340 V400 H0Z" fill="rgba(0,180,216,.25)"/></svg></div>`;
const scene = `<div class="scene"><svg class="hills" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 120 L0 70 C200 20 360 90 560 50 S900 0 1100 50 S1340 40 1440 30 L1440 120Z" fill="rgba(255,255,255,.12)"/><path d="M0 120 L0 95 C260 60 520 110 780 80 S1200 60 1440 85 L1440 120Z" fill="rgba(3,4,94,.35)"/></svg>
<div class="road"></div><svg class="truckrun" width="170" height="64" viewBox="0 0 170 64"><rect x="0" y="6" width="112" height="44" rx="5" fill="#fff"/><rect x="0" y="6" width="112" height="10" fill="#00b4d8"/><path d="M116 18h26l18 18v14h-44z" fill="#0077b6"/><rect x="124" y="23" width="18" height="12" rx="2" fill="#caf0f8"/><circle cx="26" cy="52" r="10" fill="#0a0a0a"/><circle cx="26" cy="52" r="4" fill="#bbb"/><circle cx="86" cy="52" r="10" fill="#0a0a0a"/><circle cx="86" cy="52" r="4" fill="#bbb"/><circle cx="140" cy="52" r="10" fill="#0a0a0a"/><circle cx="140" cy="52" r="4" fill="#bbb"/><text x="56" y="36" font-family="Inter" font-weight="800" font-size="13" fill="#0077b6" text-anchor="middle">LogiTask</text></svg></div>`;

/* 1. BOSH SAHIFA + QIDIRUV */
const home = `<section class="screen d on" data-s="home">${header(0)}<div class="msheet"><div class="dim"></div><div class="sh"><div class="grab"></div>
 <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px">Filtrlar</b><span class="mu" style="font-weight:600">Tozalash</span></div>
 <h4>Kuzov turi</h4><div class="pills"><span class="on">Tentli</span><span class="on">Refrijerator</span><span>Izoterm</span><span>Konteyner</span><span>Ochiq</span></div>
 <h4>Og'irlik: 10 – 22 t</h4><div class="rng"></div>
 <h4>Narx</h4><div class="g3 keep" style="grid-template-columns:1fr 1fr"><div class="inp">dan 1 500</div><div class="inp">gacha 3 500</div></div>
 <div class="pills" style="margin-top:8px"><span>so'm</span><span class="on">$</span><span>₽</span></div>
 <h4>To'lov turi</h4><div class="pills"><span>Naqd</span><span class="on">O'tkazma</span><span>Karta</span></div>
 <div class="shb"><span class="btn">Tozalash</span><span class="btn a">37 ta natija</span></div></div></div>
<div class="hero"><div class="aur"></div><div class="hgrid"></div><div class="spot"></div><svg class="hmap" viewBox="0 0 560 330"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient><radialGradient id="hdot"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".6"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient></defs>
<path id="r1" class="rl" d="M430 250 C360 170 260 110 120 70" stroke="url(#hg)" stroke-width="2.5" fill="none"/>
<path id="r2" class="rl" d="M430 250 C470 200 500 160 530 120" stroke="url(#hg)" stroke-width="2" fill="none" opacity=".7"/>
<path id="r3" class="rl" d="M430 250 C330 270 200 280 60 250" stroke="url(#hg)" stroke-width="2" fill="none" opacity=".7"/>
<path id="r4" class="rl" d="M430 250 C380 200 330 175 250 160" stroke="url(#hg)" stroke-width="2" fill="none" opacity=".55"/>
<circle cx="430" cy="250" r="26" fill="url(#hdot)"/><circle cx="430" cy="250" r="6" fill="#2dd4bf"/><text x="442" y="240" fill="rgba(255,255,255,.85)" font-family="Inter" font-size="12" font-weight="600">Toshkent</text><circle cx="120" cy="70" r="16" fill="url(#hdot)"/><circle cx="120" cy="70" r="4.5" fill="#fff"/><text x="132" y="60" fill="rgba(255,255,255,.85)" font-family="Inter" font-size="12" font-weight="600">Moskva</text><circle cx="530" cy="120" r="16" fill="url(#hdot)"/><circle cx="530" cy="120" r="4.5" fill="#fff"/><text x="468" y="110" fill="rgba(255,255,255,.85)" font-family="Inter" font-size="12" font-weight="600">Olmaota</text><circle cx="60" cy="250" r="16" fill="url(#hdot)"/><circle cx="60" cy="250" r="4.5" fill="#fff"/><text x="72" y="240" fill="rgba(255,255,255,.85)" font-family="Inter" font-size="12" font-weight="600">Istanbul</text><circle cx="250" cy="160" r="16" fill="url(#hdot)"/><circle cx="250" cy="160" r="4.5" fill="#fff"/><text x="262" y="150" fill="rgba(255,255,255,.85)" font-family="Inter" font-size="12" font-weight="600">Qozon</text>
<circle r="4" fill="#fff"><animateMotion dur="7.2s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#r1"/></animateMotion></circle><circle r="4" fill="#fff"><animateMotion dur="9.5s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#r2"/></animateMotion></circle><circle r="4" fill="#fff"><animateMotion dur="11.9s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#r3"/></animateMotion></circle><circle r="4" fill="#fff"><animateMotion dur="14.2s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#r4"/></animateMotion></circle>
</svg>${wavesSvg}${scene}<div class="hin">
 <span class="eyebrow"><i></i>O'zbekiston · MDH · Yevropa</span>
 <h1>Yukingizga mashina, <span class="grad">mashinangizga yuk</span> — bepul va tez</h1>
 <p class="lead">O'zbekiston, MDH va Yevropa bo'ylab minglab yuk va transport e'lonlari. Ro'yxatdan o'tmasdan qidiring.</p>
 <div class="proof"><span><i class="live"></i>Hozir <b data-to="312">312</b> kishi onlayn</span><span>${ic('zap', 16)}Bugun <b data-to="86">86</b> ta yangi e'lon</span><span>${ic('shield', 16)}Telefon raqamlari tasdiqlangan</span></div>
<div class="msearch only-m"><div class="mseg"><span class="on">${ic('package', 16)}Yuk</span><span>${ic('truck', 16)}Transport</span></div>
  <div class="mroute"><div class="f">${ic('pin', 19)}<div style="flex:1"><small>Qayerdan</small><b>Toshkent <span class="mu" style="font-weight:600;font-size:12.5px">+50 km</span></b></div></div><span class="swp">${ic('swap', 15)}</span>
  <div class="f">${ic('pin', 19)}<div style="flex:1"><small>Qayerga</small><b class="mu" style="font-weight:600">Istalgan joy</b></div></div></div>
  <div class="mrow"><div class="f">${ic('cal', 18)}<div><small>Sana</small><b>14–18 dek</b></div></div><div class="f">${ic('truck', 18)}<div><small>Kuzov</small><b>Tentli</b></div></div></div>
  <span class="btn a">${ic('search', 18)}37 ta yukni ko'rsatish</span></div>
 <div class="mchips only-m"><span class="on" data-sheet>${ic('sliders', 14)}Filtrlar <b>3</b></span><span data-sheet>Og'irlik: 10–22 t</span><span data-sheet>Narx</span><span data-sheet>To'lov turi</span><span data-sheet>Hajm</span></div>
 <div class="sp"><div class="sptabs"><span class="on">${ic('package', 17)}Yuk qidirish</span><span>${ic('truck', 17)}Transport qidirish</span></div>
  <div class="sprow">
   <div class="f">${ic('pin', 19)}<div style="flex:1"><small>Qayerdan</small><input class="acin" value="Tosh" spellcheck="false"></div><span class="rad">+50 km</span>
    <div class="ac"><div>${ic('pin', 15)}Toshkent<small>O'zbekiston</small></div><div>${ic('pin', 15)}Toshkent viloyati<small>O'zbekiston</small></div><div>${ic('pin', 15)}Toshqo'rg'on<small>O'zbekiston</small></div></div></div>
   <span class="swp">${ic('swap', 16)}</span>
   <div class="f">${ic('pin', 19)}<div style="flex:1"><small>Qayerga</small><input class="acin" placeholder="Shahar yoki davlat" spellcheck="false"></div><span class="rad">+0 km</span><div class="ac"></div></div>
   <div class="f">${ic('cal', 19)}<div><small>Sana</small><b>14 – 18 dek</b></div></div>
   <div class="f">${ic('truck', 19)}<div><small>Kuzov turi</small><b>Tentli, Ref</b></div></div>
  </div>
  <div class="sprow2">
   <div class="f">${ic('fuel', 19)}<div><small>Og'irlik, t</small><b>10 – 22</b></div></div>
   <div class="f">${ic('package', 19)}<div><small>Hajm, m³</small><b>dan 60</b></div></div>
   <div class="f">${ic('wallet', 19)}<div><small>Narx</small><b>$1 500 – 3 500</b></div><span class="rad">so'm · $ · ₽</span></div>
   <div class="f">${ic('wallet', 19)}<div><small>To'lov turi</small><b>Istalgan</b></div></div>
   <span class="btn a mag">${ic('search', 18)}Topish</span>
  </div></div>
 <div class="recent">${ic('clock', 14)}<span>Oxirgi qidiruvlar:</span><a>Toshkent → Moskva</a><a>Samarqand → Olmaota</a><a>Farg'ona → Toshkent</a><a class="add">${ic('plus', 12)} Saqlash</a></div>
</div></div>
<div class="band"><div><span class="bi">${ic('package', 22)}</span><div><b data-to="1248">1 248</b><span>faol yuk e'loni</span></div></div><div><span class="bi">${ic('truck', 22)}</span><div><b data-to="836">836</b><span>bo'sh mashina</span></div></div><div><span class="bi">${ic('shield', 22)}</span><div><b data-to="4120">4 120</b><span>tekshirilgan kompaniya</span></div></div><div><span class="bi">${ic('clock', 22)}</span><div><b data-to="12">12</b><span>daqiqa — o'rtacha javob</span></div></div></div>
<div class="sec">${listing('Yangi yuklar', '1 248 ta e\'lon')}</div>
<div class="sec"><div class="lh"><span class="h2">Mashhur yo'nalishlar</span></div>
 <div class="routes">${[['Toshkent', 'Moskva', 124], ['Toshkent', 'Olmaota', 86], ['Samarqand', 'Qozon', 41], ['Istanbul', 'Toshkent', 37], ["Farg'ona", 'Toshkent', 65], ['Toshkent', 'Bishkek', 29], ['Buxoro', 'Urumchi', 18]].map(([a, b, n]) => `<a class="hov">${a} ${ic('arrow', 14)} ${b}<span>${n} ta yuk</span></a>`).join('')}</div></div>
<div class="ref"><div><h3>Do'stingizni taklif qiling — e'loningiz 3 kun tepada</h3><p>Har bir taklif qilingan va ro'yxatdan o'tgan do'stingiz uchun e'loningiz bepul ravishda ro'yxat boshida turadi.</p></div><div class="code">${ic('user', 18)}ALI2026</div></div>
${footer}${tabbar(0)}</section>`;

/* 2. E'LON QO'SHISH */
const add = `<section class="screen d" data-s="add">${header(2)}<div class="okov"><div class="okin"><div class="okcard">
 <svg class="okart" width="220" height="120" viewBox="0 0 220 120"><path class="drawline" d="M190 96 C150 70 90 40 30 30" stroke="var(--a)" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="260"/><circle cx="190" cy="96" r="7" fill="var(--p)"/><circle cx="30" cy="30" r="7" fill="#fff" stroke="var(--p)" stroke-width="3"/><g class="okcheck"><circle cx="110" cy="60" r="30" fill="var(--ok)"/><path d="M96 60 l10 10 l18 -20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
 <h3>E'loningiz joylandi!</h3><p class="mu">Toshkent → Moskva · 7 kun faol bo'ladi. Mos tashuvchilar xabar yozishi bilan sizga bildirishnoma keladi.</p>
 <div class="okbtn"><span class="btn" style="color:#229ed9">${ic('tg', 17)}Telegram'da ulashish</span><span class="btn p okclose">E'lonni ko'rish</span></div></div></div></div>
<div class="form-grid"><div>
 <div class="msteps only-m"><span class="on"></span><span class="on"></span><span></span></div>
 <div class="dsteps hide-m"><div class="ring"><svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" stroke="var(--surf2)" stroke-width="6" fill="none"/><circle class="ringp" cx="27" cy="27" r="22" stroke="url(#lgG)" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="138" stroke-dashoffset="46" transform="rotate(-90 27 27)"/></svg><b>2/3</b></div><div><b>Deyarli tayyor</b><span class="mu">Narx va aloqani kiriting — e'lon 2 barobar ko'p javob oladi</span></div></div>
 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;gap:12px;flex-wrap:wrap"><div><span class="h2">Yangi e'lon</span><div class="mu" style="margin-top:4px">E'lon 7 kun faol bo'ladi · bepul</div></div><span class="btn sm">${ic('route', 15)}Oldingi e'lonni takrorlash</span></div>
 <div class="pills" style="margin-bottom:14px"><span class="on">${ic('package', 14)} Yuk e'loni</span><span>${ic('truck', 14)} Transport e'loni</span></div>
 
 <div class="card fs"><h3><span class="n">1</span>Marshrut va sana</h3>
  <div class="g2"><div class="fld"><label>Qayerdan <em>*</em></label><div class="inp focus">${ic('pin', 17)}Toshkent<span class="chip" style="margin-left:auto">+50 km</span></div></div>
  <div class="fld"><label>Qayerga <em>*</em></label><div class="inp">${ic('pin', 17)}Moskva, Rossiya</div></div>
  <div class="fld"><label>Yuklash sanasi <em>*</em></label><div class="inp">${ic('cal', 17)}14 dekabr</div></div>
  <div class="fld"><label>Gacha</label><div class="inp">${ic('cal', 17)}17 dekabr</div></div></div></div>
 <div class="card fs"><h3><span class="n">2</span>Yuk haqida</h3>
  <div class="g3"><div class="fld" style="grid-column:span 1"><label>Yuk nomi <em>*</em></label><div class="inp">Paxta tolasi</div></div>
  <div class="fld"><label>Og'irlik, t <em>*</em></label><div class="inp">20</div></div><div class="fld"><label>Hajm, m³</label><div class="inp">82</div></div></div>
  <div class="fld" style="margin-top:12px"><label>Kuzov turi <em>*</em></label><div class="pills"><span class="on">Tentli</span><span>Refrijerator</span><span>Izoterm</span><span>Konteyner</span><span>Ochiq</span><span>Sisterna</span><span>Avtovoz</span></div></div></div>
 <div class="card fs"><h3><span class="n">3</span>Narx va aloqa</h3>
  <div class="g3"><div class="fld"><label>Narx</label><div class="inp">2 800</div></div>
  <div class="fld"><label>Valyuta</label><div class="pills"><span>so'm</span><span class="on">$</span><span>₽</span></div></div>
  <div class="fld"><label>To'lov</label><div class="pills"><span>Naqd</span><span class="on">O'tkazma</span><span>Karta</span></div></div></div>
  <div class="g2" style="margin-top:12px"><div class="fld"><label>Telefon <em>*</em></label><div class="inp">${ic('phone', 17)}+998 90 123 45 67 <span class="chip ok" style="margin-left:auto">${ic('check', 12)}tasdiqlangan</span></div></div>
  <div class="fld"><label>Izoh</label><div class="inp"><span class="ph">Yuklash joyi, talablar...</span></div></div></div></div>
 <div class="desk-actions" style="display:flex;gap:10px;justify-content:flex-end"><span class="btn lg">Bekor qilish</span><span class="btn a lg mag okopen">${ic('check', 18)}E'lonni joylash</span></div>
</div>
<aside class="sticky"><div class="mu" style="font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;display:flex;align-items:center;gap:8px"><i class="live"></i>Jonli ko'rinish</div>
 <div class="card" style="padding:18px"><div style="display:flex;justify-content:space-between"><div class="dt"><b>14.12</b><small>— 17.12</small></div><div class="pr" style="text-align:right"><b>$2 800</b><span>O'tkazma</span></div></div>
  <div class="rt" style="margin-top:10px;font-size:18px">Toshkent ${ic('arrow', 16)} Moskva</div><div class="sub">${ic('route', 13)}3 360 km · ~4 kun</div>
  <svg class="minimap" viewBox="0 0 320 90" width="100%" height="90"><rect width="320" height="90" rx="12" fill="var(--pl)"/><path class="drawline" d="M270 70 C210 50 140 30 50 22" stroke="var(--p)" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-dasharray="300"/><circle cx="270" cy="70" r="6" fill="var(--p)"/><circle cx="50" cy="22" r="6" fill="#fff" stroke="var(--p)" stroke-width="3"/></svg>
  <div style="margin-top:10px"><b>Paxta tolasi</b> <span class="mu">· 20 t · 82 m³</span></div><div style="margin-top:8px"><span class="chip n">${ic('truck', 12)}Tentli</span></div></div>
 <div class="tip">${ic('zap', 18, 'style="color:var(--p)"')}<div><b>Maslahat:</b> narx ko'rsatilgan e'lonlar 2 barobar ko'p javob oladi.</div></div>
 <div class="tip">${ic('tg', 18, 'style="color:#229ed9"')}<div>Joylagach e'lonni <b>Telegram guruhlarga</b> bitta tugma bilan ulashing.</div></div>
</aside></div><div class="mbar only-m"><span class="btn">Qoralama</span><span class="btn a okopen" style="flex:2">${ic('check', 18)}E'lonni joylash</span></div>${footer}</section>`;

/* 3. E'LON SAHIFASI */
const mapSvg = `<svg viewBox="0 0 800 220" width="100%" height="220" preserveAspectRatio="xMidYMid meet"><defs><pattern id="dd" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="currentColor" opacity=".18"/></pattern></defs><rect width="800" height="220" fill="var(--pl)"/><rect width="800" height="220" fill="url(#dd)" style="color:var(--p)"/><path id="dpath" d="M640 170 C520 120 360 80 150 50" stroke="var(--p)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="900" class="drawline"/><g class="dtruck"><rect x="-16" y="-10" width="32" height="20" rx="6" fill="var(--ink)"/><path d="M-9 -3h11v7h-11zM3 -1h5l3 3v2h-8z" fill="#fff"/><animateMotion dur="10s" begin="1.6s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#dpath"/></animateMotion></g><circle cx="640" cy="170" r="10" fill="var(--p)" stroke="#fff" stroke-width="3"/><circle cx="150" cy="50" r="10" fill="#fff" stroke="var(--p)" stroke-width="4"/><g font-family="Inter" font-weight="700" font-size="14" fill="currentColor"><text x="660" y="175">Toshkent</text><text x="168" y="46">Moskva</text></g></svg>`;
const detail = `<section class="screen d" data-s="detail">${header(0)}
<div class="crumb">Yuklar ${ic('arrow', 12)} Toshkent — Moskva ${ic('arrow', 12)} <b style="color:var(--tx)">Paxta tolasi</b></div>
<div class="det"><div>
 <div class="card dh"><div><div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap"><span class="chip ok">${ic('zap', 12)}Faol · 6 kun qoldi</span><span class="chip n">${ic('eye', 12)}248 ko'rish</span><span class="chip n">${ic('clock', 12)}2 soat oldin</span></div>
  <div class="tl"><span class="dot"></span><span class="city">Toshkent<small>Chirchiq tumani, UZ</small></span><span class="vl"></span><span class="mu" style="font-size:13px">3 360 km · ~4 kun yo'l</span><span class="dot e"></span><span class="city">Moskva<small>Podolsk ombori, RU</small></span></div></div>
  <div style="text-align:right"><div style="font-size:30px;font-weight:800;color:var(--p2);letter-spacing:-.8px">$2 800</div><div class="mu">$0.83/km · O'tkazma</div></div>
  <div class="params" style="grid-column:1/-1"><div><span>Yuk</span><b>Paxta tolasi</b></div><div><span>Og'irlik / hajm</span><b>20 t · 82 m³</b></div><div><span>Kuzov</span><b>Tentli</b></div><div><span>Sana</span><b>14 – 17 dek</b></div></div>
  <div class="mapbox" style="grid-column:1/-1">${mapSvg}</div>
  <p class="mu" style="grid-column:1/-1;line-height:1.6"><b style="color:var(--tx)">Izoh:</b> Yuklash Chirchiq omboridan, ertalab 9:00 dan. Yuk qoplarda, 2 ta yuklovchi bor. CMR tayyor.</p></div>
 <div class="lh" style="margin-top:24px"><span class="h2" style="font-size:20px">O'xshash yuklar</span></div>
 <div class="listing" data-view="cards" data-fixed="1"><div class="rows">${ROWS.slice(1, 4).map((r) => row(r)).join('')}</div></div>
</div>
<aside class="sticky" style="display:flex;flex-direction:column;gap:16px">
 <div class="card" style="padding:20px"><div style="display:flex;gap:12px;align-items:center"><span class="av" style="width:52px;height:52px;font-size:17px">LT</span><div><b style="font-size:17px">LogiTrans Group ${ver}</b><div class="mu" style="font-size:12.5px">Ekspeditor · 2019 yildan</div></div></div>
  <div style="display:flex;gap:10px;align-items:center;margin:14px 0"><b style="font-size:26px">4.9</b>${st()}<span class="mu">128 ta baho</span></div>
  <div class="bars">${[['5★', 88], ['4★', 9], ['3★', 2], ['1★', 1]].map(([k, v]) => `<div class="br"><span>${k}</span><i><b style="width:${v}%"></b></i><span>${v}%</span></div>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px"><span class="btn p">${ic('phone', 16)}+998 90 123 45 67</span><span class="btn">${ic('msg', 16)}Yozish</span><span class="btn" style="color:#229ed9">${ic('tg', 16)}Telegram'da ulashish</span></div>
  <div class="rv" style="margin-top:14px"><div style="display:flex;justify-content:space-between"><b>Ali Trans</b>${st()}</div><p class="mu" style="margin-top:4px;font-size:13px">"To'lov vaqtida, hujjatlar tayyor edi."</p></div>
  <a class="mu" style="font-size:13px;font-weight:600;color:var(--p)">Kompaniya profili ${ic('arrow', 13)}</a></div>
 <div class="mu" style="font-size:12.5px;display:flex;gap:6px;align-items:center">${ic('shield', 14)}Shubhali e'lon? <b style="color:var(--red)">Shikoyat qilish</b></div>
</aside></div><div class="mbar only-m"><span class="btn sq" style="color:#229ed9">${ic('tg', 20)}</span><span class="btn">${ic('msg', 17)}Yozish</span><span class="btn p">${ic('phone', 17)}Qo'ng'iroq</span></div>${footer}</section>`;

/* 4. LOGIN / RO'YXATDAN O'TISH */
const auth = `<section class="screen d" data-s="auth"><div class="auth">
 <div class="abrand"><div><div class="logo" style="color:#fff"><svg class="lmk" width="38" height="38" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#06090f"/><path class="lpath" d="M22 14 V40 Q22 46 28 46 H42" stroke="url(#lgG)" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="22" cy="14" r="4.5" fill="#fff"/><circle class="ldot" cx="46" cy="46" r="5.5" fill="#d4af6a"/></svg>Logi<b style="color:#fff">Task</b></div>
  <h2>Minglab yuk va mashinalar sizni kutmoqda</h2><p>Ro'yxatdan o'tish bepul va 1 daqiqa vaqt oladi. Telefon raqamingiz yetarli.</p>
  <ul><li>${ic('check', 18)}E'lon berish va telefon raqamlarini ko'rish</li><li>${ic('check', 18)}Tashuvchilar bilan chatda kelishish</li><li>${ic('check', 18)}Reyting va sharhlar</li></ul></div>
  <div class="road2" style="position:relative;height:70px"><div style="position:absolute;left:0;right:0;bottom:16px;height:4px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 30px,transparent 30px 56px)"></div><svg class="truckrun" style="bottom:20px" width="110" height="42" viewBox="0 0 170 64"><rect x="0" y="6" width="112" height="44" rx="5" fill="#fff"/><path d="M116 18h26l18 18v14h-44z" fill="#caf0f8"/><circle cx="26" cy="52" r="10" fill="#0a0a0a"/><circle cx="86" cy="52" r="10" fill="#0a0a0a"/><circle cx="140" cy="52" r="10" fill="#0a0a0a"/></svg></div></div>
 <div class="aform"><div class="card acard">
  <div class="atabs"><span>Kirish</span><span class="on">Ro'yxatdan o'tish</span></div>
  <div class="meth"><span class="on">${ic('phone', 16)}Telefon</span><span>${ic('msg', 16)}Email</span></div>
  <div class="fld"><label>Ism va familiya</label><div class="inp">Ali Valiyev</div></div>
  <div class="fld" style="margin-top:12px"><label>Telefon raqam</label><div class="inp"><b>🇺🇿 +998</b><span style="width:1px;height:20px;background:var(--bd)"></span>90 123 45 67<span class="chip ok" style="margin-left:auto">Kod yuborildi</span></div></div>
  <div class="fld" style="margin-top:12px"><label>SMS kod</label><div class="otp"><span>4</span><span>8</span><span>2</span><span class="cur"></span><span></span><span></span></div><span class="mu" style="font-size:12.5px">Kodni 0:42 dan keyin qayta yuborish mumkin</span></div>
  <div class="fld" style="margin-top:12px"><label>Taklif kodi (ixtiyoriy)</label><div class="inp"><span class="ph">Masalan: ALI2026</span></div></div>
  <label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:13px"><span style="width:18px;height:18px;border-radius:5px;background:var(--p);color:#fff;display:grid;place-items:center;flex-shrink:0">${ic('check', 12, 'stroke-width="3"')}</span>Foydalanish shartlari va maxfiylik siyosatiga roziman</label>
  <span class="btn a lg" style="width:100%;margin-top:18px">Ro'yxatdan o'tish</span>
  <p class="mu" style="text-align:center;margin-top:14px;font-size:13px">Hisobingiz bormi? <b style="color:var(--p)">Kirish</b></p></div></div>
</div></section>`;

/* 5. CHAT */
const chat = `<section class="screen d chat-screen" data-s="chat">${header(3)}
<div class="chat"><aside class="cl"><div style="padding:16px 18px;border-bottom:1px solid var(--bd)"><span class="h2" style="font-size:19px">Xabarlar</span><div class="inp" style="margin-top:10px">${ic('search', 16)}<span class="ph">Qidirish...</span></div></div>
 ${[['LT', 'LogiTrans Group', 'Mashina raqamini yuboring', '10:12', 2, 'Toshkent → Moskva', 1], ['AT', 'Ali Trans', 'Kelishdik, ertaga 9:00 da', '09:40', 1, 'Samarqand → Olmaota'], ['MP', 'Mebel Plus', 'Rahmat!', 'kecha', 0, 'Istanbul → Toshkent'], ['KM', 'KazMetall', 'Narx kelishiladimi?', 'dush', 0, 'Qozon → Samarqand'], ['AP', 'AutoParts', 'Yuk hali bormi?', '9 dek', 0, 'Andijon → Bishkek']]
  .map(([a, n, p, t, c, l, on]) => `<div class="cv ${on ? 'on' : ''}"><span class="av" style="width:44px;height:44px;font-size:14px">${a}</span><div class="t"><b>${n}</b><p>${p}</p><div style="font-size:11.5px;color:var(--p);font-weight:600;margin-top:3px">${l}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;font-size:11px;color:var(--mu)">${t}${c ? `<span class="cnt">${c}</span>` : ''}</div></div>`).join('')}</aside>
 <section class="cm"><div class="chd"><span class="only-m" style="color:var(--p)">${ic('arrow', 22, 'style="transform:rotate(180deg)"')}</span><span class="av" style="width:44px;height:44px;font-size:14px">LT</span><div style="flex:1"><b style="font-size:15.5px">LogiTrans Group ${ver}</b><div class="mu" style="font-size:12.5px">${st()} 4.9 · <span style="color:var(--ok);font-weight:600">onlayn</span></div></div><span class="btn sm hide-m">${ic('user', 15)}Profil</span><span class="btn sm">${ic('phone', 15)}</span></div>
  <div class="ctx"><span class="pin">${ic('pin', 13)}</span>${ic('package', 15)}<b>Toshkent → Moskva</b><span class="mu">· Paxta tolasi · 20 t</span><b style="margin-left:auto;color:var(--p2)">$2 800</b></div>
  <div class="msgs"><span style="align-self:center;font-size:12px;color:var(--mu);background:var(--surf);border:1px solid var(--bd);padding:3px 12px;border-radius:999px">Bugun</span>
   <div class="b in">Assalomu alaykum! Paxta yuki hali bormi? Bizda 20 t tentli fura bor.<small>10:02</small></div>
   <div class="b out">Va alaykum assalom! Ha, bor. Yuklash 14-dekabr, 9:00 da Chirchiqda.<small>10:05 ✓✓</small></div>
   <div class="b in">$2 650 ga rozi bo'lasizmi? To'lov o'tkazma orqali.<small>10:08</small></div>
   <div class="b out">$2 700 bo'lsa kelishamiz. Mashina raqamini yuboring.<small>10:12 ✓✓</small></div>
   <div class="typing"><i></i><i></i><i></i></div></div>
  <div class="cin"><span class="mu">${ic('clip', 20)}</span><div class="box">Xabar yozing...</div><span class="send">${ic('send', 19)}</span></div></section></div></section>`;

/* 6. MENING E'LONLARIM */
const mine = `<section class="screen d" data-s="mine">${header(2)}
<div class="my"><div>
 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px"><span class="h2">Mening e'lonlarim</span><span class="btn a">${ic('plus', 17)}Yangi e'lon</span></div>
 <div class="mtabs"><span class="on">Faol · 3</span><span>Muddati tugagan · 5</span><span>Yopilgan · 12</span></div>
 ${[['Toshkent', 'Moskva', 'Paxta tolasi · 20 t · Tentli', '$2 800', 6, 248, 5], ["Farg'ona", 'Toshkent', 'Qurilish mollari · 15 t · Ochiq', "4 500 000 so'm", 3, 96, 2], ['Andijon', 'Bishkek', 'Ehtiyot qismlar · 5 t', 'Kelishiladi', 1, 41, 0]]
  .map(([a, b, d, p, left, v, m]) => `<div class="card hov ml"><div><div class="rt" style="font-size:17px">${a} ${ic('arrow', 16)} ${b}</div><div class="mu" style="margin-top:3px">${d}</div>
   <div style="margin-top:12px;font-size:12.5px;font-weight:600;display:flex;justify-content:space-between;max-width:360px"><span class="${left <= 1 ? '' : 'mu'}" style="${left <= 1 ? 'color:var(--warn)' : ''}">7 kundan ${left} kun qoldi</span></div><div class="life" style="max-width:360px"><i style="width:${(left / 7) * 100}%"></i></div>
   <div class="stats"><span>${ic('eye', 15)}${v} ko'rish <svg class="spk" width="54" height="18" viewBox="0 0 54 18"><polyline points="0,15 9,12 18,13 27,8 36,9 45,4 54,2" fill="none" stroke="var(--a)" stroke-width="2" stroke-linecap="round"/></svg></span><span>${ic('msg', 15)}${m} xabar</span><span>${ic('tg', 15)}12 ulashish</span></div></div>
   <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div class="r7"><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" stroke="var(--surf2)" stroke-width="5" fill="none"/><circle cx="23" cy="23" r="19" stroke="${left <= 1 ? 'var(--warn)' : 'var(--a)'}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="119.4" stroke-dashoffset="${(119.4 * (1 - left / 7)).toFixed(1)}" transform="rotate(-90 23 23)"/></svg><b>${left}k</b></div><b style="font-size:17px;color:var(--p2)">${p}</b></div><div class="acts"><span class="ib" title="Tahrirlash">${ic('file', 16)}</span><span class="ib" title="Takrorlash">${ic('route', 16)}</span><span class="ib tg" title="Telegram">${ic('tg', 16)}</span><span class="ib" title="O'chirish" style="color:var(--red)">${ic('x', 16)}</span></div>${left <= 1 ? `<span class="btn sm p">Muddatni uzaytirish</span>` : ''}</div></div>`).join('')}
</div>
<aside class="sticky" style="display:flex;flex-direction:column;gap:16px">
 <div class="card prof" style="padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Profilingiz 75% to'liq</b><span class="chip">+ ishonch</span></div><div class="life" style="margin:12px 0 14px"><i style="width:75%"></i></div><div class="todo"><span class="d">${ic('check', 14)}Telefon tasdiqlangan</span><span class="d">${ic('check', 14)}Kompaniya nomi</span><span class="d">${ic('check', 14)}Birinchi e'lon</span><span>${ic('camera', 14)}Avatar yuklang <b>→</b></span></div></div>
 <div class="card" style="padding:20px"><b style="font-size:16px">Sizning reytingingiz</b><div style="display:flex;gap:10px;align-items:center;margin-top:10px"><b style="font-size:30px">4.8</b>${st()}</div><div class="mu" style="font-size:13px">46 ta baho · 52 ta bitim</div></div>
 <div class="card" style="padding:20px;background:var(--ink);color:#fff;border-color:var(--ink)"><b style="font-size:16px">Do'st taklif qiling</b><p style="opacity:.75;font-size:13px;margin:6px 0 12px;line-height:1.5">Har bir do'st = e'loningiz 3 kun ro'yxat boshida.</p>
  <div class="code" style="justify-content:space-between">ALI2026 ${ic('file', 16)}</div><div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13px;opacity:.85"><span>Taklif qilinganlar: 2</span><span>Bonus: 6 kun TOP</span></div></div>
</aside></div>${footer}${tabbar(4)}</section>`;

module.exports = [home, add, detail, auth, chat, mine].join('\n');
