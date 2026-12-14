// Dizayn maketlari uchun umumiy: ikonkalar (Lucide uslubida), CSS, sahifa skeleti
const P = {
  truck: '<path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  swap: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.65 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.84.31 1.72.53 2.62.65A2 2 0 0 1 22 16.92z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  up: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  down: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  tg: '<path d="M21.5 4.5 2.8 11.7c-.9.4-.9 1.6.1 1.9l4.7 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.5 4.9 3.6c.6.4 1.4.1 1.6-.6l3.3-15.6c.2-.9-.7-1.6-1.9-1.5z" fill="currentColor" stroke="none"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  fuel: '<path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
};
const ic = (n, s = 18, extra = '') => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${P[n]}</svg>`;
const stars = (n = 5) => `<span class="stars">${Array.from({ length: n }, () => ic('star', 13)).join('')}</span>`;

// Kichik chiziqli grafik (sparkline)
function spark(vals, color = '#0077b6', w = 90, h = 28) {
  const mx = Math.max(...vals), mn = Math.min(...vals);
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 3 - ((v - mn) / (mx - mn || 1)) * (h - 6)}`).join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
:root{--brand:#0077b6;--b6:#00669c;--b7:#023e8a;--b50:#e7f5fc;--b100:#cdeaf8;--sky:#48cae4;--navy:#03396c;--ink:#0b2540;--bg:#f4f9fc;--bd:#dbe8f1;--bd2:#eaf2f8;--tx:#13202f;--mu:#64748b;--ok:#16a34a;--ok50:#e8f7ee;--warn:#d97706;--warn50:#fff5e5;--red:#dc2626;--red50:#feeeee;--tg:#229ed9}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--tx);font-size:14px;-webkit-font-smoothing:antialiased}
.ic{flex-shrink:0;vertical-align:middle}
.stars{display:inline-flex;gap:1px;color:#f5a400}
.lbl{position:fixed;bottom:16px;left:16px;background:var(--ink);color:#fff;padding:7px 16px;border-radius:999px;font-weight:700;font-size:13px;z-index:99;box-shadow:0 8px 24px rgba(0,0,0,.25);letter-spacing:.2px}
.hdr{background:#fff;border-bottom:1px solid var(--bd);height:68px;display:flex;align-items:center;gap:32px;padding:0 56px}
.logo{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:600;letter-spacing:-.4px;color:var(--ink)}
.logo .mk{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--brand),var(--sky));display:grid;place-items:center;color:#fff;box-shadow:0 6px 14px rgba(0,119,182,.3)}
.logo b{color:var(--brand);font-weight:800}
.nav{display:flex;gap:4px;flex:1}
.nav a{padding:8px 14px;border-radius:8px;color:var(--mu);font-weight:600;text-decoration:none;display:flex;gap:7px;align-items:center}
.nav a.on{color:var(--brand);background:var(--b50)}
.hr{display:flex;gap:10px;align-items:center}
.lang{display:flex;border:1px solid var(--bd);border-radius:8px;overflow:hidden;font-size:12.5px;font-weight:700}
.lang span{padding:6px 10px;color:var(--mu)}.lang .on{background:var(--brand);color:#fff}
.ib{width:40px;height:40px;border-radius:10px;border:1px solid var(--bd);background:#fff;display:grid;place-items:center;color:var(--mu);position:relative}
.ib i{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--red);color:#fff;font-style:normal;font-size:10.5px;font-weight:700;display:grid;place-items:center;border:2px solid #fff}
.av{border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;flex-shrink:0;background:linear-gradient(135deg,var(--sky),var(--brand))}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 18px;border-radius:10px;font-weight:700;border:1px solid var(--bd);background:#fff;color:var(--tx);white-space:nowrap;font-size:14px}
.btn.p{background:var(--brand);border-color:var(--brand);color:#fff;box-shadow:0 6px 14px rgba(0,119,182,.25)}
.btn.g{background:linear-gradient(135deg,#0096c7,var(--sky));border:none;color:#fff;box-shadow:0 8px 18px rgba(0,150,199,.3)}
.btn.tg{background:var(--tg);border-color:var(--tg);color:#fff}
.btn.sm{padding:7px 12px;font-size:13px;border-radius:8px}
.btn.lg{padding:14px 24px;font-size:15px}
.card{background:#fff;border:1px solid var(--bd);border-radius:16px;box-shadow:0 1px 2px rgba(11,37,64,.04),0 6px 20px rgba(11,37,64,.04)}
.mu{color:var(--mu)}
.h2{font-size:22px;font-weight:800;letter-spacing:-.4px;color:var(--ink)}
.chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--b50);color:var(--brand);white-space:nowrap}
.chip.ok{background:var(--ok50);color:var(--ok)}.chip.wa{background:var(--warn50);color:var(--warn)}.chip.re{background:var(--red50);color:var(--red)}.chip.n{background:#eef2f6;color:var(--mu)}
.ver{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--brand);color:#fff;vertical-align:-2px}
.ftr{background:var(--ink);color:#9fb7cc;padding:26px 56px;display:flex;justify-content:space-between;font-size:13px}
`;

const verBadge = `<span class="ver">${ic('check', 10, 'stroke-width="3.5"')}</span>`;

function page(title, label, body, extraCss = '', width = 1440) {
  return `<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}body{width:${width}px}${extraCss}</style></head><body><div class="lbl">${label}</div>${body}</body></html>`;
}

function header(active = 0, loggedIn = true) {
  const items = loggedIn
    ? [['search', 'Birja'], ['package', 'Mening e\'lonlarim'], ['route', 'Bitimlar'], ['msg', 'Xabarlar'], ['up', 'Narxlar']]
    : [['package', 'Yuklar'], ['truck', 'Transport'], ['up', 'Narxlar'], ['shield', 'Kompaniyalar'], ['tg', 'Telegram bot']];
  return `<div class="hdr"><div class="logo"><span class="mk">${ic('truck', 20)}</span>Logi<b>Task</b></div>
  <nav class="nav">${items.map(([i, t], k) => `<a class="${k === active && active >= 0 ? 'on' : ''}">${ic(i, 16)}${t}</a>`).join('')}</nav>
  <div class="hr"><div class="lang"><span class="on">UZ</span><span>RU</span></div>
  ${loggedIn ? `<span class="btn g sm">${ic('plus', 16)}E'lon berish</span><div class="ib">${ic('msg', 18)}<i>3</i></div><div class="ib">${ic('bell', 18)}<i>5</i></div><div class="av" style="width:40px;height:40px;font-size:14px">AV</div>`
    : `<span class="btn sm">Kirish</span><span class="btn p sm">Ro'yxatdan o'tish</span>`}</div></div>`;
}

const footer = `<div class="ftr"><span>© 2026 LogiTask · Toshkent</span><span>Savol-javob · Shartlar · Maxfiylik · @logitask_bot</span></div>`;

module.exports = { ic, stars, spark, page, header, footer, verBadge };
