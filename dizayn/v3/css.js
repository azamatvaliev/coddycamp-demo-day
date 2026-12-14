module.exports = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@500;600;700;800&family=Roboto:wght@400;500;700;900&family=Sora:wght@500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:Inter,system-ui,sans-serif;background:#e9eef3;color:#0a0a0a;font-size:14px;-webkit-font-smoothing:antialiased}
.ic{flex-shrink:0;vertical-align:middle}
button{font:inherit;color:inherit;cursor:pointer;border:none;background:none}
input,select,textarea{font:inherit;color:inherit}

/* ===== Asbob paneli (dizayn muharriri) ===== */
.tb{position:sticky;top:0;z-index:50;background:#0a0a0a;color:#fff;display:flex;align-items:center;gap:10px;padding:10px 16px;flex-wrap:wrap}
.tb .brand{font-weight:800;display:flex;align-items:center;gap:8px;margin-right:8px}
.tb .brand i{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#0077b6,#00b4d8);display:grid;place-items:center;font-style:normal}
.tabs{display:flex;gap:4px;flex-wrap:wrap}
.tabs button,.tseg button{padding:7px 12px;border-radius:8px;color:#bfc7d0;font-weight:600;font-size:13px}
.tabs button.on,.tseg button.on{background:#fff;color:#0a0a0a}
.tseg{display:flex;background:#1d1d1d;border-radius:10px;padding:3px}
.tb .sp{flex:1}
.tbtn{display:inline-flex;gap:6px;align-items:center;padding:8px 12px;border-radius:9px;background:#1d1d1d;color:#fff;font-weight:600;font-size:13px}
.tbtn.on{background:#00b4d8;color:#0a0a0a}
.tbtn.pri{background:#0077b6}
.layout{display:flex;align-items:flex-start}
.panel{width:290px;flex-shrink:0;background:#fff;border-right:1px solid #dde3ea;height:calc(100vh - 52px);position:sticky;top:52px;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:18px;font-size:13px}
.panel.hide{display:none}
.panel h4{font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;color:#667085;margin-bottom:8px}
.opts{display:flex;flex-wrap:wrap;gap:6px}
.opts button{padding:7px 10px;border-radius:8px;border:1px solid #dde3ea;font-weight:600;font-size:12.5px;display:flex;align-items:center;gap:6px}
.opts button.on{border-color:#0077b6;background:#e6f3fb;color:#0077b6}
.sw{width:16px;height:16px;border-radius:5px;border:1px solid rgba(0,0,0,.15)}
.crow{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.crow input[type=color]{width:38px;height:30px;border:1px solid #dde3ea;border-radius:8px;padding:2px;background:#fff}
.crow span{flex:1;font-weight:600}
.crow code{font-size:11.5px;color:#667085}
.panel input[type=range]{width:100%}
.hint{background:#f4f7fa;border-radius:10px;padding:10px 12px;line-height:1.55;color:#475467}
.hint b{color:#0a0a0a}
.stage{flex:1;padding:28px;display:flex;justify-content:center;min-width:0;overflow:auto}
.zoomwrap{transform-origin:top center}

/* ===== Qurilma ===== */
.device{--p:#0077b6;--p2:#023e8a;--a:#00b4d8;--ink:#0a0a0a;--r:14px;--g:1;
 --bg:#f5f8fb;--surf:#fff;--surf2:#f1f6fa;--bd:#e1e8ef;--tx:#0a0a0a;--mu:#5f6b7a;--ok:#16a34a;--warn:#d97706;--red:#dc2626;
 --pl:color-mix(in srgb,var(--p) 10%,var(--surf));
 container-type:inline-size;container-name:dev;width:1440px;background:var(--bg);color:var(--tx);border-radius:14px;overflow:hidden;box-shadow:0 30px 80px rgba(10,10,10,.18);font-family:var(--font,Inter),system-ui,sans-serif;position:relative}
.device[data-theme=dark]{--bg:#0a0a0a;--surf:#141618;--surf2:#1b1e21;--bd:#2a2e33;--tx:#f4f6f8;--mu:#9aa3ad;--pl:color-mix(in srgb,var(--p) 22%,var(--surf))}
.device[data-device=phone]{width:390px;border-radius:46px;border:12px solid #0a0a0a;box-shadow:0 30px 80px rgba(10,10,10,.3),0 0 0 2px #333}
.device[data-device=phone]:before{content:'';position:sticky;display:block;top:0;margin:0 auto -30px;width:120px;height:30px;background:#0a0a0a;border-radius:0 0 18px 18px;z-index:30}
.screen{display:none}.screen.on{display:block;animation:fadeUp .35s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.device[data-anim=off] *,.device[data-anim=off] *:before,.device[data-anim=off] *:after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.device *{animation:none!important;transition:none!important}}

/* Tahrirlash rejimi */
body.editing .device [contenteditable]:hover{outline:2px dashed var(--a);outline-offset:2px;cursor:text}
body.editing .device [contenteditable]:focus{outline:2px solid var(--p);outline-offset:2px}
body.editing .device *:hover{cursor:text}

/* ===== Sayt elementlari ===== */
.d .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:calc(10px*var(--g)) 18px;border-radius:calc(var(--r)*.75);font-weight:700;border:1px solid var(--bd);background:var(--surf);color:var(--tx);white-space:nowrap;transition:transform .18s,box-shadow .18s,background .18s}
.d .btn:hover{transform:translateY(-1px)}
.d .btn.p{background:var(--p);border-color:var(--p);color:#fff;box-shadow:0 6px 16px color-mix(in srgb,var(--p) 30%,transparent)}
.d .btn.p:hover{box-shadow:0 10px 22px color-mix(in srgb,var(--p) 40%,transparent)}
.d .btn.a{background:linear-gradient(135deg,var(--p),var(--a));border:none;color:#fff}
.d .btn.k{background:var(--ink);border-color:var(--ink);color:#fff}
.device[data-theme=dark] .btn.k{background:#fff;color:#0a0a0a;border-color:#fff}
.d .btn.sm{padding:7px 12px;font-size:13px}
.d .btn.lg{padding:14px 26px;font-size:15.5px}
.d .card{background:var(--surf);border:1px solid var(--bd);border-radius:var(--r);transition:transform .2s,box-shadow .2s,border-color .2s}
.d .hov:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(10,10,10,.08);border-color:color-mix(in srgb,var(--p) 35%,var(--bd))}
.d .mu{color:var(--mu)}
.d .chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--pl);color:var(--p);white-space:nowrap}
.d .chip.ok{background:color-mix(in srgb,var(--ok) 12%,var(--surf));color:var(--ok)}
.d .chip.n{background:var(--surf2);color:var(--mu)}
.d .chip.w{background:color-mix(in srgb,var(--warn) 14%,var(--surf));color:var(--warn)}
.d .h2{font-size:24px;font-weight:800;letter-spacing:-.5px}
.d .stars{display:inline-flex;gap:1px;color:#f5a400}
.d .ver{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--p);color:#fff;vertical-align:-2px}
.d .av{border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;flex-shrink:0;background:linear-gradient(135deg,var(--a),var(--p))}
.d .wrap{padding:0 56px}
.d .sec{padding:calc(36px*var(--g)) 56px 0}

/* Header */
.d .hdr{background:var(--surf);border-bottom:1px solid var(--bd);height:70px;display:flex;align-items:center;gap:30px;padding:0 56px;position:relative;z-index:5}
.d .logo{display:flex;align-items:center;gap:10px;font-size:21px;font-weight:600;letter-spacing:-.4px}
.d .logo .mk{width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,var(--p),var(--a));display:grid;place-items:center;color:#fff}
.d .logo b{color:var(--p);font-weight:800}
.d .nav{display:flex;gap:4px;flex:1}
.d .nav a{padding:9px 14px;border-radius:9px;color:var(--mu);font-weight:600;display:flex;gap:7px;align-items:center;position:relative}
.d .nav a.on{color:var(--p);background:var(--pl)}
.d .nav a i{font-style:normal;background:var(--red);color:#fff;font-size:10.5px;font-weight:700;border-radius:9px;padding:1px 6px}
.d .hr{display:flex;gap:10px;align-items:center}
.d .lang{display:flex;border:1px solid var(--bd);border-radius:9px;overflow:hidden;font-size:12.5px;font-weight:700}
.d .lang span{padding:6px 10px;color:var(--mu)}.d .lang .on{background:var(--ink);color:#fff}
.device[data-theme=dark] .lang .on{background:#fff;color:#0a0a0a}
.d .burger,.d .tabbar{display:none}

/* Hero foni variantlari */
.d .hero{position:relative;overflow:hidden;--htx:var(--tx);color:var(--htx)}
.device[data-hero=white] .hero{background:var(--surf)}
.device[data-hero=tint] .hero{background:linear-gradient(180deg,var(--pl),var(--bg))}
.device[data-hero=grad] .hero{background:linear-gradient(120deg,var(--p2),var(--p) 55%,var(--a));--htx:#fff}
.device[data-hero=black] .hero{background:#0a0a0a;--htx:#fff}
.device[data-hero=waves] .hero{background:linear-gradient(160deg,var(--p2),var(--p));--htx:#fff}
.device[data-hero=truck] .hero{background:linear-gradient(180deg,#023e8a 0%,#0077b6 60%,#48cae4 100%);--htx:#fff}
.device[data-hero=custom] .hero{background:linear-gradient(rgba(10,10,10,.55),rgba(10,10,10,.55)),var(--himg,#333) center/cover;--htx:#fff}
.d .hero .waves,.d .hero .scene{display:none;position:absolute;inset:0;pointer-events:none}
.device[data-hero=waves] .hero .waves{display:block}
.device[data-hero=truck] .hero .scene{display:block}
.d .waves svg{position:absolute;bottom:0;left:0;width:200%;height:100%;animation:wave 18s linear infinite}
@keyframes wave{to{transform:translateX(-50%)}}
.d .scene .road{position:absolute;left:0;right:0;bottom:0;height:70px;background:#1b2533}
.d .scene .road:before{content:'';position:absolute;left:0;right:0;top:32px;height:5px;background:repeating-linear-gradient(90deg,#f5f5f5 0 40px,transparent 40px 80px)}
.d .scene .hills{position:absolute;left:0;right:0;bottom:70px;height:120px}
.d .truckrun{position:absolute;bottom:22px;left:-200px;animation:drive 14s linear infinite}
.device[data-anim=off] .truckrun{left:62%}
@keyframes drive{to{left:110%}}
.d .hin{position:relative;z-index:2;padding:calc(54px*var(--g)) 56px calc(90px*var(--g))}
.device[data-hero=truck] .hin{padding-bottom:150px}
.d .hero h1{font-size:46px;line-height:1.08;letter-spacing:-1.5px;font-weight:800;max-width:820px}
.d .hero .lead{font-size:17px;opacity:.85;margin-top:12px;max-width:640px;line-height:1.5}
.d .proof{display:flex;gap:22px;margin-top:18px;font-weight:600;font-size:14px;opacity:.95}
.d .proof span{display:flex;gap:8px;align-items:center}
.d .live{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:pulse 1.8s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}

/* Qidiruv paneli */
.d .sp{margin-top:26px;background:var(--surf);color:var(--tx);border-radius:calc(var(--r) + 4px);padding:14px;box-shadow:0 24px 60px rgba(10,10,10,.18);max-width:1328px}
.d .sptabs{display:flex;gap:6px;margin-bottom:12px}
.d .sptabs span{display:flex;gap:8px;align-items:center;padding:10px 16px;border-radius:10px;font-weight:700;color:var(--mu)}
.d .sptabs .on{background:var(--ink);color:#fff}
.device[data-theme=dark] .sptabs .on{background:#fff;color:#0a0a0a}
.d .sprow{display:grid;grid-template-columns:1.35fr 44px 1.35fr .9fr 1fr;gap:8px;align-items:center}
.d .sprow2{display:grid;grid-template-columns:1fr 1fr 1.3fr 1fr auto;gap:8px;margin-top:8px;align-items:center}
.d .f{border:1px solid var(--bd);border-radius:calc(var(--r)*.8);padding:8px 13px;display:flex;gap:10px;align-items:center;background:var(--surf);position:relative;min-width:0}
.d .f small{display:block;font-size:10.5px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.4px}
.d .f b,.d .f input{font-size:14.5px;font-weight:700;border:none;outline:none;background:none;width:100%;padding:0}
.d .f .ic{color:var(--p)}
.d .f .rad{margin-left:auto;font-size:11.5px;font-weight:700;color:var(--p);background:var(--pl);padding:2px 8px;border-radius:999px;white-space:nowrap}
.d .swp{width:44px;height:44px;border-radius:50%;border:1px solid var(--bd);display:grid;place-items:center;color:var(--p);background:var(--surf);transition:transform .3s}
.d .swp:hover{transform:rotate(180deg)}
.d .sprow2 .btn{height:54px;padding:0 30px;font-size:15.5px}
.d .ac{position:absolute;left:-1px;right:-1px;top:calc(100% + 6px);background:var(--surf);border:1px solid var(--bd);border-radius:12px;box-shadow:0 18px 40px rgba(10,10,10,.14);z-index:20;padding:6px;display:none;animation:dropIn .18s ease}
.d .ac.open{display:block}
@keyframes dropIn{from{opacity:0;transform:translateY(-4px)}}
.d .ac div{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:8px;font-weight:600}
.d .ac div:first-child,.d .ac div:hover{background:var(--pl)}
.d .ac small{margin-left:auto;color:var(--mu);font-size:11.5px}

/* E'lonlar ro'yxati */
.d .lh{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:12px}
.d .vseg{display:flex;background:var(--surf);border:1px solid var(--bd);border-radius:10px;padding:3px}
.d .vseg button{padding:7px 12px;border-radius:8px;font-weight:700;font-size:13px;color:var(--mu);display:flex;gap:6px;align-items:center}
.d .vseg button.on{background:var(--ink);color:#fff}
.device[data-theme=dark] .vseg button.on{background:#fff;color:#0a0a0a}
.d .thead{display:grid;grid-template-columns:var(--cols);gap:14px;padding:0 18px 8px;font-size:11.5px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.4px}
.d .listing{--cols:84px 1.6fr 1.2fr .9fr 1fr 1.25fr 170px;position:relative}
.d .rows{display:flex;flex-direction:column;gap:calc(8px*var(--g))}
.d .row{display:grid;grid-template-columns:var(--cols);gap:14px;align-items:center;padding:calc(13px*var(--g)) 18px}
.d .row.new{animation:slideIn .5s ease,glow 2.4s ease}
@keyframes slideIn{from{opacity:0;transform:translateY(-14px)}}
@keyframes glow{0%,40%{box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 55%,transparent);background:color-mix(in srgb,var(--a) 8%,var(--surf))}}
.d .dt b{font-size:15px;display:block}.d .dt small{color:var(--mu);font-size:11.5px;font-weight:600}
.d .rt{font-weight:800;font-size:15.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.d .rt .ic{color:var(--a)}
.d .rt small{font-weight:700;font-size:10.5px;color:var(--mu);border:1px solid var(--bd);border-radius:4px;padding:0 4px}
.d .sub{font-size:12.5px;color:var(--mu);margin-top:3px;display:flex;gap:6px;align-items:center}
.d .cg b{display:block;font-size:14px}.d .cg span{font-size:12.5px;color:var(--mu)}
.d .pr b{font-size:16.5px;font-weight:800;color:var(--p2);display:block}
.device[data-theme=dark] .pr b{color:var(--a)}
.d .pr span{font-size:12px;color:var(--mu)}
.d .co{display:flex;gap:9px;align-items:center}.d .co b{font-size:13.5px;display:block}.d .co .rl{font-size:12px;color:var(--mu)}
.d .acts{display:flex;gap:6px;justify-content:flex-end}
.d .ib{width:36px;height:36px;border-radius:10px;border:1px solid var(--bd);display:grid;place-items:center;color:var(--mu);background:var(--surf);transition:color .15s,border-color .15s}
.d .ib:hover{color:var(--p);border-color:var(--p)}
.d .ib.tg{color:#229ed9}
.d .lock{font-size:12px;color:var(--mu);display:flex;gap:5px;align-items:center}
/* Kartochka ko'rinishi */
.d .listing[data-view=cards] .thead{display:none}
.d .listing[data-view=cards] .rows{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.d .listing[data-view=cards] .row{grid-template-columns:1fr auto;grid-template-areas:"dt pr" "rt rt" "cg cg" "bd bd" "co co" "acts acts";gap:10px;padding:18px}
.d .listing[data-view=cards] .dt{grid-area:dt}.d .listing[data-view=cards] .rt-c{grid-area:rt}.d .listing[data-view=cards] .cg{grid-area:cg}
.d .listing[data-view=cards] .bd{grid-area:bd}.d .listing[data-view=cards] .pr{grid-area:pr;text-align:right}.d .listing[data-view=cards] .co{grid-area:co;border-top:1px solid var(--bd);padding-top:10px}
.d .listing[data-view=cards] .acts{grid-area:acts;justify-content:stretch}.d .listing[data-view=cards] .acts .btn{flex:1}
.d .listing[data-view=cards] .rt{font-size:18px}
/* Skelet */
.d .skel{display:none;flex-direction:column;gap:8px}
.d .listing.loading .rows{display:none}.d .listing.loading .skel{display:flex}
.d .sk{height:64px;border-radius:var(--r);background:linear-gradient(90deg,var(--surf) 25%,var(--surf2) 50%,var(--surf) 75%);background-size:200% 100%;animation:shim 1.2s infinite;border:1px solid var(--bd)}
@keyframes shim{to{background-position:-200% 0}}

/* Bloklar */
.d .routes{display:flex;flex-wrap:wrap;gap:10px}
.d .routes a{display:flex;gap:8px;align-items:center;padding:10px 14px;border-radius:12px;border:1px solid var(--bd);background:var(--surf);font-weight:700}
.d .routes a span{color:var(--mu);font-weight:600;font-size:12.5px}
.d .ref{margin:calc(36px*var(--g)) 56px 0;border-radius:calc(var(--r) + 8px);background:var(--ink);color:#fff;display:grid;grid-template-columns:1fr auto;gap:24px;align-items:center;padding:30px 36px;position:relative;overflow:hidden}
.d .ref:after{content:'';position:absolute;right:-60px;top:-60px;width:240px;height:240px;border-radius:50%;background:radial-gradient(var(--a),transparent 70%);opacity:.35}
.d .ref h3{font-size:24px;letter-spacing:-.5px}
.d .ref p{opacity:.75;margin-top:6px;max-width:620px;line-height:1.5}
.d .code{display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.08);border:1px dashed rgba(255,255,255,.35);padding:12px 16px;border-radius:12px;font-weight:800;letter-spacing:2px;font-size:18px;position:relative;z-index:1}
.d .ftr{background:var(--ink);color:#a3acb6;margin-top:calc(40px*var(--g));padding:32px 56px 24px}
.device[data-theme=dark] .ftr{background:#000;border-top:1px solid var(--bd)}
.d .ftr .cols{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:30px}
.d .ftr h5{color:#fff;font-size:14px;margin-bottom:10px}
.d .ftr p,.d .ftr a{display:block;font-size:13px;margin-bottom:7px;line-height:1.5}
.d .ftr .bot{border-top:1px solid #222;margin-top:20px;padding-top:16px;display:flex;justify-content:space-between;font-size:12.5px}

/* Forma */
.d .form-grid{display:grid;grid-template-columns:1fr 400px;gap:24px;padding:28px 56px 0;align-items:start}
.d .fs{padding:22px;margin-bottom:16px}
.d .fs h3{font-size:16px;display:flex;gap:10px;align-items:center;margin-bottom:14px}
.d .fs h3 .n{width:26px;height:26px;border-radius:8px;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:13px}
.device[data-theme=dark] .fs h3 .n{background:#fff;color:#0a0a0a}
.d .g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.d .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
.d .fld{display:flex;flex-direction:column;gap:6px}
.d .fld label{font-size:12.5px;font-weight:700}
.d .fld label em{color:var(--red);font-style:normal}
.d .inp{border:1px solid var(--bd);border-radius:calc(var(--r)*.75);padding:11px 13px;background:var(--surf);font-weight:600;display:flex;gap:8px;align-items:center;min-height:44px}
.d .inp.focus{border-color:var(--p);box-shadow:0 0 0 4px color-mix(in srgb,var(--p) 15%,transparent)}
.d .inp .ph{color:var(--mu);font-weight:500}
.d .pills{display:flex;flex-wrap:wrap;gap:8px}
.d .pills span{padding:8px 13px;border-radius:999px;border:1px solid var(--bd);font-weight:600;font-size:13px;background:var(--surf)}
.d .pills .on{background:var(--ink);color:#fff;border-color:var(--ink)}
.device[data-theme=dark] .pills .on{background:#fff;color:#0a0a0a}
.d .modes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
.d .mode{padding:14px 16px;border:2px solid var(--bd);border-radius:var(--r);display:flex;gap:12px;align-items:center;background:var(--surf)}
.d .mode.on{border-color:var(--p);background:var(--pl)}
.d .mode b{display:block}.d .mode small{color:var(--mu)}
.d .sticky{position:sticky;top:20px}
.d .tip{display:flex;gap:10px;padding:12px 14px;border-radius:12px;background:var(--surf2);font-size:13px;line-height:1.5;margin-top:12px}

/* E'lon sahifasi */
.d .crumb{padding:18px 56px 0;color:var(--mu);font-size:13px;display:flex;gap:8px;align-items:center}
.d .det{display:grid;grid-template-columns:1fr 380px;gap:24px;padding:16px 56px 0;align-items:start}
.d .dh{padding:24px;display:grid;grid-template-columns:1fr auto;gap:16px}
.d .tl{display:grid;grid-template-columns:18px 1fr;gap:4px 12px;align-items:center}
.d .dot{width:14px;height:14px;border-radius:50%;border:3px solid var(--p);background:var(--surf);justify-self:center}
.d .dot.e{background:var(--p)}
.d .vl{width:2px;height:22px;background:repeating-linear-gradient(var(--bd) 0 4px,transparent 4px 8px);justify-self:center}
.d .city{font-size:22px;font-weight:800;letter-spacing:-.4px}.d .city small{font-size:13px;color:var(--mu);font-weight:600;margin-left:8px}
.d .params{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px}
.d .params div{background:var(--surf2);border-radius:12px;padding:12px 14px}
.d .params span{font-size:12px;color:var(--mu);font-weight:600}.d .params b{display:block;font-size:15px;margin-top:2px}
.d .mapbox{margin-top:16px;border-radius:var(--r);overflow:hidden;border:1px solid var(--bd)}
.d .rv{padding:14px 0;border-top:1px solid var(--bd)}
.d .bars{display:flex;flex-direction:column;gap:6px}
.d .br{display:grid;grid-template-columns:34px 1fr 34px;gap:8px;align-items:center;font-size:12px;color:var(--mu);font-weight:600}
.d .br i{height:7px;border-radius:4px;background:var(--surf2);display:block;overflow:hidden}.d .br i b{display:block;height:100%;background:#f5a400}

/* Auth */
.d .auth{display:grid;grid-template-columns:1fr 1fr;min-height:880px}
.d .abrand{background:linear-gradient(150deg,var(--p2),var(--p) 55%,var(--a));color:#fff;padding:56px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between}
.d .abrand h2{font-size:40px;line-height:1.1;letter-spacing:-1.2px;margin-top:60px}
.d .abrand p{opacity:.88;font-size:16px;margin-top:14px;max-width:460px;line-height:1.5}
.d .abrand ul{list-style:none;margin-top:26px;display:flex;flex-direction:column;gap:12px;font-weight:600}
.d .abrand li{display:flex;gap:10px;align-items:center}
.d .aform{display:grid;place-items:center;padding:40px;background:var(--bg)}
.d .acard{width:440px;padding:32px;border-radius:calc(var(--r) + 8px)}
.d .atabs{display:grid;grid-template-columns:1fr 1fr;border-bottom:2px solid var(--bd);margin-bottom:20px}
.d .atabs span{text-align:center;padding:12px;font-weight:700;color:var(--mu);margin-bottom:-2px}
.d .atabs .on{color:var(--tx);border-bottom:2px solid var(--p)}
.d .meth{display:grid;grid-template-columns:1fr 1fr;background:var(--surf2);border-radius:12px;padding:4px;margin-bottom:18px}
.d .meth span{display:flex;gap:7px;align-items:center;justify-content:center;padding:9px;border-radius:9px;font-weight:700;color:var(--mu)}
.d .meth .on{background:var(--surf);color:var(--tx);box-shadow:0 2px 8px rgba(0,0,0,.06)}
.d .otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.d .otp span{height:54px;border:1px solid var(--bd);border-radius:12px;display:grid;place-items:center;font-size:22px;font-weight:800;background:var(--surf)}
.d .otp .cur{border-color:var(--p);box-shadow:0 0 0 4px color-mix(in srgb,var(--p) 15%,transparent)}
.d .otp .cur:after{content:'';width:2px;height:24px;background:var(--p);animation:blink 1s infinite}
@keyframes blink{50%{opacity:0}}

/* Chat */
.d .chat{display:grid;grid-template-columns:340px 1fr;height:820px;border-bottom:1px solid var(--bd)}
.d .cl{background:var(--surf);border-right:1px solid var(--bd)}
.d .cv{display:flex;gap:11px;padding:14px 18px;border-bottom:1px solid var(--bd);align-items:flex-start}
.d .cv.on{background:var(--pl);box-shadow:inset 3px 0 0 var(--p)}
.d .cv .t{flex:1;min-width:0}.d .cv p{color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.d .cnt{background:var(--p);color:#fff;border-radius:9px;min-width:18px;height:18px;font-size:11px;font-weight:700;display:grid;place-items:center;padding:0 5px}
.d .cm{display:flex;flex-direction:column;background:var(--bg)}
.d .chd{background:var(--surf);border-bottom:1px solid var(--bd);padding:12px 22px;display:flex;gap:12px;align-items:center}
.d .ctx{background:var(--surf);border-bottom:1px solid var(--bd);padding:10px 22px;display:flex;gap:10px;align-items:center;font-size:13px}
.d .msgs{flex:1;padding:22px 26px;display:flex;flex-direction:column;gap:12px}
.d .b{max-width:60%;padding:11px 15px;border-radius:18px;font-size:14.5px;line-height:1.5}
.d .b.in{background:var(--surf);border:1px solid var(--bd);border-bottom-left-radius:6px}
.d .b.out{background:var(--p);color:#fff;align-self:flex-end;border-bottom-right-radius:6px}
.d .b small{display:block;text-align:right;font-size:10.5px;opacity:.6;margin-top:2px}
.d .typing{display:flex;gap:4px;padding:14px 16px;background:var(--surf);border:1px solid var(--bd);border-radius:18px;border-bottom-left-radius:6px;width:fit-content}
.d .typing i{width:7px;height:7px;border-radius:50%;background:var(--mu);animation:tdot 1.2s infinite}
.d .typing i:nth-child(2){animation-delay:.15s}.d .typing i:nth-child(3){animation-delay:.3s}
@keyframes tdot{0%,60%,100%{transform:none;opacity:.4}30%{transform:translateY(-5px);opacity:1}}
.d .cin{background:var(--surf);border-top:1px solid var(--bd);padding:14px 22px;display:flex;gap:10px;align-items:center}
.d .cin .box{flex:1;border:1px solid var(--bd);background:var(--surf2);border-radius:12px;padding:12px 14px;color:var(--mu)}
.d .send{width:46px;height:46px;border-radius:12px;background:var(--p);color:#fff;display:grid;place-items:center}

/* Mening e'lonlarim */
.d .my{display:grid;grid-template-columns:1fr 340px;gap:24px;padding:24px 56px 0;align-items:start}
.d .mtabs{display:flex;gap:6px;margin-bottom:14px}
.d .mtabs span{padding:9px 16px;border-radius:999px;font-weight:700;border:1px solid var(--bd);background:var(--surf);color:var(--mu)}
.d .mtabs .on{background:var(--ink);color:#fff;border-color:var(--ink)}
.device[data-theme=dark] .mtabs .on{background:#fff;color:#0a0a0a}
.d .ml{padding:18px;margin-bottom:12px;display:grid;grid-template-columns:1fr auto;gap:12px}
.d .life{height:6px;border-radius:3px;background:var(--surf2);overflow:hidden;margin-top:6px}.d .life i{display:block;height:100%;background:linear-gradient(90deg,var(--p),var(--a));border-radius:3px}
.d .stats{display:flex;gap:16px;font-size:13px;color:var(--mu);font-weight:600;margin-top:10px}
.d .stats span{display:flex;gap:6px;align-items:center}

/* ===== Faqat telefon/planshet elementlari (kompyuterda yashirin) ===== */
.d .only-m,.d .only-mt,.d .msheet{display:none}

/* ===== Qurilma ramkalari: haqiqiy ekran o'lchami, ichida aylantirish ===== */
.device[data-device=phone],.device[data-device=tablet]{overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
.device[data-device=phone]::-webkit-scrollbar,.device[data-device=tablet]::-webkit-scrollbar{display:none}
.device[data-device=phone]{height:868px}
.device[data-device=tablet]{width:848px;height:1208px;border-radius:36px;border:14px solid #0a0a0a;box-shadow:0 30px 80px rgba(10,10,10,.3),0 0 0 2px #333}

/* ===== PLANSHET (701–1100 px) ===== */
@container dev (min-width:701px) and (max-width:1100px){
 .d .hdr{position:sticky;top:0;padding:0 28px;gap:16px}
 .d .nav{gap:0}.d .nav a{padding:8px 9px;font-size:13.5px;white-space:nowrap}.d .nav a .ic{display:none}.d .hdr{gap:12px}.d .hr{gap:8px}.d .hr .btn{padding:8px 12px}
 .d .hr .lang,.d .hr .hide-m{display:none}
 .d .wrap,.d .sec{padding-left:28px;padding-right:28px}
 .d .hin{padding:40px 28px 70px}
 .device[data-hero=truck] .hin{padding-bottom:130px}
 .d .hero h1{font-size:36px}
 .d .sprow{grid-template-columns:1fr 44px 1fr}
 .d .sprow>:nth-child(5){grid-column:2/4}
 .d .sprow2{grid-template-columns:1fr 1fr}
 .d .sprow2 .btn{grid-column:1/-1}
 .d .thead,.d .vseg,.d .lock{display:none}
 .d .listing .rows{display:grid;grid-template-columns:1fr 1fr;gap:14px}
 .d .listing .row{grid-template-columns:1fr auto;grid-template-areas:"rt rt" "dt pr" "cg bd" "co acts";gap:10px 12px;padding:16px}
 .d .listing .rt-c{grid-area:rt}.d .listing .dt{grid-area:dt}.d .listing .cg{grid-area:cg}.d .listing .bd{grid-area:bd;justify-self:end}
 .d .listing .pr{grid-area:pr;text-align:right}.d .listing .co{grid-area:co;border-top:1px solid var(--bd);padding-top:10px}
 .d .listing .acts{grid-area:acts;align-self:end}
 .d .listing .rt{font-size:17px}
 .d .ref{margin:28px 28px 0}
 .d .ftr{padding:28px}.d .ftr .cols{grid-template-columns:1fr 1fr}
 .d .form-grid,.d .det,.d .my{grid-template-columns:1fr;padding:22px 28px 0}
 .d .crumb{padding:16px 28px 0}
 .d .sticky{position:static}
 .d .chat{grid-template-columns:300px 1fr;height:1040px}
 .d .auth{grid-template-columns:1fr;min-height:1180px}
 .d .abrand{min-height:0;padding:40px}.d .abrand h2{margin-top:24px;font-size:32px}.d .abrand .road2{display:none}
 .d .aform{align-items:start;padding:40px}
 .d .only-mt{display:flex}
}

/* ===== TELEFON (≤700 px) ===== */
@container dev (max-width:700px){
 .d .wrap,.d .sec{padding-left:16px;padding-right:16px}
 .d .sec{padding-top:22px}
 /* Header: status-bar joyi + yopishqoq */
 .d .hdr{position:sticky;top:0;padding:30px 16px 0;height:88px;gap:8px}
 .d .nav,.d .hr .lang,.d .hr .btn,.d .hr .hide-m{display:none}
 .d .hr{gap:8px;margin-left:auto}.d .hr .av{width:36px!important;height:36px!important;font-size:12.5px!important}
 .d .ib{width:40px;height:40px;border-radius:12px}
 .d .logo{font-size:18px}.d .logo .mk{width:34px;height:34px}
 .d .only-m{display:flex}.d .only-mt{display:flex}
 .d .hide-m{display:none!important}
 .d .h2{font-size:20px}

 /* Hero */
 .d .hin{padding:20px 16px 22px}
 .device[data-hero=truck] .hin{padding-bottom:96px}
 .d .scene .road{height:54px}.d .scene .road:before{top:24px}.d .scene .hills{bottom:54px;height:70px}
 .d .truckrun{bottom:14px;transform:scale(.7);transform-origin:left bottom}
 .d .hero h1{font-size:26px;letter-spacing:-.7px;line-height:1.15}
 .d .hero .lead{display:none}
 .d .proof{gap:14px;font-size:12px;margin-top:10px;flex-wrap:wrap}
 .d .proof span:nth-child(3){display:none}
 .d .sp{display:none}

 /* Mobil qidiruv */
 .d .msearch{display:block;margin-top:16px;background:var(--surf);color:var(--tx);border-radius:20px;padding:10px;box-shadow:0 18px 40px rgba(10,10,10,.2)}
 .d .mseg{display:grid;grid-template-columns:1fr 1fr;background:var(--surf2);border-radius:12px;padding:3px;margin-bottom:10px}
 .d .mseg span{display:flex;gap:6px;align-items:center;justify-content:center;padding:10px;border-radius:10px;font-weight:700;font-size:13.5px;color:var(--mu)}
 .d .mseg .on{background:var(--ink);color:#fff}
 .device[data-theme=dark] .mseg .on{background:#fff;color:#0a0a0a}
 .d .mroute{border:1px solid var(--bd);border-radius:14px;position:relative}
 .d .mroute .f{border:none;border-radius:0;padding:12px 14px;min-height:58px}
 .d .mroute .f+.f{border-top:1px solid var(--bd)}
 .d .mroute .swp{position:absolute;right:14px;top:50%;transform:translateY(-50%) rotate(90deg);width:38px;height:38px;z-index:2;box-shadow:0 4px 10px rgba(10,10,10,.08)}
 .d .mrow{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
 .d .mrow .f{min-height:54px}
 .d .msearch>.btn{width:100%;height:52px;margin-top:10px;font-size:15.5px;border-radius:14px}
 .d .mchips{display:flex;gap:8px;overflow-x:auto;margin:14px -16px 0;padding:0 16px 2px;scrollbar-width:none}
 .d .mchips::-webkit-scrollbar{display:none}
 .d .mchips span{flex-shrink:0;display:flex;gap:6px;align-items:center;padding:9px 13px;border-radius:999px;font-weight:600;font-size:13px;background:rgba(255,255,255,.14);color:var(--htx);border:1px solid rgba(255,255,255,.25)}
 .device[data-hero=white] .mchips span,.device[data-hero=tint] .mchips span{background:var(--surf);border-color:var(--bd)}
 .d .mchips span.on{background:#fff;color:#0a0a0a;border-color:#fff}
 .d .mchips b{background:var(--p);color:#fff;border-radius:9px;padding:0 6px;font-size:11px}

 /* Natijalar paneli */
 .d .lh{position:sticky;top:88px;z-index:4;background:var(--bg);margin:0 -16px 10px;padding:10px 16px;border-bottom:1px solid var(--bd)}
 .d .lh .h2{font-size:17px}.d .lh .mu{font-size:12.5px}
 .d .vseg,.d .lock{display:none!important}
 .d .msort{display:flex;gap:6px;align-items:center;font-weight:700;font-size:13px;color:var(--p)}
 .d .thead{display:none}

 /* Mobil kartochka */
 .d .listing .rows,.d .listing[data-view=cards] .rows{display:flex;flex-direction:column;gap:10px}
 .d .listing .row{grid-template-columns:1fr auto;grid-template-areas:"rt rt" "dt pr" "cg bd" "co acts";gap:8px 10px;padding:14px;border-radius:18px}
 .d .listing .rt-c{grid-area:rt}.d .listing .dt{grid-area:dt;display:flex;gap:6px;align-items:baseline}.d .listing .dt b{font-size:13.5px}
 .d .listing .cg{grid-area:cg;font-size:13px}.d .listing .cg b{display:inline;font-size:13px}.d .listing .cg span{display:inline;margin-left:4px}
 .d .listing .bd{grid-area:bd;justify-self:end;align-self:center}
 .d .listing .pr{grid-area:pr;text-align:right}.d .listing .pr b{font-size:17px}.d .listing .pr span{display:none}
 .d .listing .co{grid-area:co;border-top:1px solid var(--bd);padding-top:10px}
 .d .listing .co .av{width:30px!important;height:30px!important;font-size:11px!important}
 .d .listing .acts{grid-area:acts;align-self:end;border-top:1px solid var(--bd);padding-top:10px;gap:6px}
 .d .listing .acts .btn{padding:9px 14px}
 .d .listing .rt{font-size:17px;gap:5px}
 .d .listing .hov:hover{transform:none}
 .d .listing .row:active{transform:scale(.99)}

 .d .routes{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px;padding:0 16px 4px;scrollbar-width:none}
 .d .routes a{flex-shrink:0;padding:9px 12px;font-size:13px}
 .d .ref{margin:22px 16px 0;grid-template-columns:1fr;padding:20px;gap:14px}
 .d .ref h3{font-size:18px}.d .ref p{font-size:13px}
 .d .ftr{padding:22px 16px 24px;margin-top:24px}
 .d .ftr .cols>div:not(:first-child){display:none}
 .d .ftr .fmini{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px}.d .ftr .fmini a{margin:0;color:#cfd6dd}
 .d .ftr .bot{flex-direction:column;gap:4px;font-size:11.5px}

 /* Pastki menyu */
 .d .tabbar{display:grid;grid-template-columns:repeat(5,1fr);position:sticky;bottom:0;background:color-mix(in srgb,var(--surf) 92%,transparent);backdrop-filter:blur(12px);border-top:1px solid var(--bd);padding:8px 4px 22px;z-index:20}
 .d .tabbar span{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.5px;font-weight:600;color:var(--mu);position:relative}
 .d .tabbar .on{color:var(--p)}
 .d .tabbar .on:before{content:'';position:absolute;top:-8px;width:22px;height:3px;border-radius:2px;background:var(--p)}
 .d .tabbar i{position:absolute;top:-4px;right:calc(50% - 18px);background:var(--red);color:#fff;font-style:normal;font-size:9.5px;font-weight:700;border-radius:8px;padding:0 5px}
 .d .tabbar .fab{width:52px;height:52px;border-radius:17px;background:linear-gradient(135deg,var(--p),var(--a));color:#fff;display:grid;place-items:center;margin-top:-26px;box-shadow:0 10px 20px color-mix(in srgb,var(--p) 40%,transparent);border:4px solid var(--bg)}

 /* Pastki harakat paneli */
 .d .mbar{display:flex;gap:10px;position:sticky;bottom:0;background:color-mix(in srgb,var(--surf) 94%,transparent);backdrop-filter:blur(12px);border-top:1px solid var(--bd);padding:12px 16px 24px;z-index:20;margin-top:16px}
 .d .mbar .btn{flex:1;height:50px;border-radius:14px;font-size:15px}
 .d .mbar .btn.sq{flex:0 0 50px;padding:0}

 /* Bottom sheet (filtrlar) */
 .d .msheet{display:block;position:sticky;top:0;height:0;z-index:40}
 .d .msheet .dim{position:absolute;left:0;right:0;top:0;height:844px;background:rgba(10,10,10,.45);opacity:0;pointer-events:none;transition:opacity .25s}
 .d .msheet .sh{position:absolute;left:0;right:0;top:844px;transform:translateY(0);background:var(--surf);border-radius:26px 26px 0 0;padding:10px 18px 22px;transition:transform .3s cubic-bezier(.2,.8,.2,1);box-shadow:0 -14px 40px rgba(10,10,10,.2)}
 .d .msheet.open .dim{opacity:1;pointer-events:auto}
 .d .msheet.open .sh{transform:translateY(-100%)}
 .d .grab{width:40px;height:5px;border-radius:3px;background:var(--bd);margin:0 auto 12px}
 .d .sh h4{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:var(--mu);margin:14px 0 8px}
 .d .rng{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--bd) 15%,var(--p) 15% 75%,var(--bd) 75%);position:relative;margin:16px 6px 8px}
 .d .rng:before,.d .rng:after{content:'';position:absolute;top:50%;width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid var(--p);transform:translate(-50%,-50%);left:15%}
 .d .rng:after{left:75%}
 .d .shb{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:18px}.d .shb .btn{height:50px;border-radius:14px}

 /* Forma */
 .d .form-grid,.d .det,.d .my{grid-template-columns:1fr;padding:14px 16px 0;gap:14px}
 .d .form-grid>*,.d .det>*,.d .my>*,.d .fs,.d .fld,.d .ml>*{min-width:0}
 .d .g2,.d .g3,.d .modes{grid-template-columns:1fr}
 .d .g3.keep{grid-template-columns:1fr 1fr}
 .d .sticky{position:static}
 .d .fs{padding:16px;border-radius:18px}
 .d .inp{min-height:50px;border-radius:12px}
 .d .pills{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px;padding:0 16px 2px;scrollbar-width:none}
 .d .pills span{flex-shrink:0;padding:10px 14px}
 .d .msteps{display:flex;gap:6px;margin-bottom:14px}
 .d .msteps span{flex:1;height:4px;border-radius:2px;background:var(--bd)}.d .msteps span.on{background:var(--p)}
 .d .desk-actions{display:none!important}
 .d .form-grid aside{display:none}
 .d .mode{padding:12px 14px}

 /* E'lon sahifasi */
 .d .crumb{display:none}
 .d .dh{grid-template-columns:1fr;padding:16px;border-radius:18px;gap:12px}
 .d .dh>div:nth-child(2){text-align:left!important;display:flex;gap:10px;align-items:baseline}
 .d .city{font-size:19px}
 .d .params{grid-template-columns:1fr 1fr}
 .d .mapbox svg{height:auto;aspect-ratio:800/220}.d .mapbox text{font-size:34px}
 .d .det aside .btn.p,.d .det aside .btn+.btn{display:none}

 /* Auth */
 .d .auth{grid-template-columns:1fr;min-height:844px;background:var(--bg)}
 .d .abrand{padding:46px 20px 26px;min-height:0;border-radius:0 0 28px 28px}
 .d .abrand h2{font-size:23px;margin-top:16px}.d .abrand p{font-size:13.5px}.d .abrand ul,.d .abrand .road2{display:none}
 .d .aform{padding:16px 14px 30px;place-items:start stretch}.d .acard{width:100%;padding:20px;border-radius:22px}
 .d .otp span{height:52px}

 /* Chat */
 .d .chat{grid-template-columns:1fr;height:auto}.d .cl{display:none}
 .d .chd{position:sticky;top:88px;z-index:4;padding:10px 12px}
 .d .msgs{padding:14px 12px;min-height:520px}.d .b{max-width:84%;font-size:14px}
 .d .ctx{padding:8px 12px;font-size:12.5px}
 .d .cin{position:sticky;bottom:0;padding:10px 12px 24px}
 .d.chat-screen .hdr{display:none}
 .d.chat-screen .chd{top:0;padding-top:38px}

 /* Mening e'lonlarim */
 .d .ml{grid-template-columns:1fr;padding:14px;border-radius:18px}
 .d .ml>div:last-child{flex-direction:row!important;justify-content:space-between;align-items:center!important;border-top:1px solid var(--bd);padding-top:10px}
 .d .stats{gap:12px;font-size:12px}
 .d .mtabs{overflow-x:auto;scrollbar-width:none;margin:0 -16px 12px;padding:0 16px}.d .mtabs span{flex-shrink:0;padding:8px 13px;font-size:13px}
}
`;
module.exports += `
/* ================= PREMIUM QATLAM ================= */
.device{--p:#0b74c8;--p2:#062a4d;--a:#2dd4bf;--gold:#d4af6a;--ink:#06090f;--bg:#f4f7fb;--fh:Sora}
.device[data-theme=dark]{--bg:#05080d;--surf:#0d131c;--surf2:#131b26;--bd:#1f2a38}
.d h1,.d .h2,.d h3,.d .rt,.d .city,.d .logo,.d .pr b,.d .counter b,.d .band b{font-family:var(--fh),Inter,sans-serif}
.d .h2{letter-spacing:-.6px}
.d .eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--a);margin-bottom:16px}
.d .eyebrow i{width:7px;height:7px;border-radius:50%;background:var(--a);box-shadow:0 0 12px var(--a)}
.ease{transition-timing-function:cubic-bezier(.2,.8,.2,1)}

/* Aurora hero */
.d .hero .aur,.d .hero .hgrid,.d .hero .spot,.d .hero .hmap{display:none;position:absolute;pointer-events:none}
.device[data-hero=aurora] .hero{background:#050b14;--htx:#fff}
.device[data-hero=aurora] .hero .aur,.device[data-hero=aurora] .hero .hgrid,.device[data-hero=aurora] .hero .spot,.device[data-hero=aurora] .hero .hmap{display:block}
.d .aur{inset:-30%;background:radial-gradient(32% 30% at 22% 28%,color-mix(in srgb,var(--a) 55%,transparent),transparent 70%),radial-gradient(30% 34% at 70% 22%,color-mix(in srgb,var(--p) 75%,transparent),transparent 70%),radial-gradient(36% 30% at 55% 80%,rgba(99,102,241,.32),transparent 70%);filter:blur(30px);animation:aur 20s ease-in-out infinite alternate}
@keyframes aur{0%{transform:translate(0,0) rotate(0) scale(1)}50%{transform:translate(-4%,3%) rotate(6deg) scale(1.08)}100%{transform:translate(3%,-2%) rotate(-4deg) scale(1.03)}}
.d .hgrid{inset:0;background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(80% 70% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 70% at 60% 30%,#000,transparent)}
.d .spot{inset:0;background:radial-gradient(420px circle at var(--mx,70%) var(--my,30%),rgba(255,255,255,.09),transparent 60%);transition:background .1s}
.d .hmap{right:40px;top:30px;width:560px;height:330px;opacity:.95}
.d .hmap .rl{stroke-dasharray:6 10;animation:dash 2.6s linear infinite}
@keyframes dash{to{stroke-dashoffset:-32}}
.d .hero h1 .grad{background:linear-gradient(90deg,var(--a),#7dd3fc,var(--gold),var(--a));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 8s linear infinite}
@keyframes shine{to{background-position:300% 0}}
.d .hero h1 .w{display:inline-block;margin-right:.24em;opacity:0;transform:translateY(22px);filter:blur(8px);animation:wIn .9s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i)*70ms + 150ms)}
@keyframes wIn{to{opacity:1;transform:none;filter:none}}
.d .proof b{font-family:var(--fh)}

/* Shisha qidiruv paneli */
.device[data-hero=aurora] .sp{background:rgba(255,255,255,.07);color:#fff;border:1px solid rgba(255,255,255,.16);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)}
.device[data-hero=aurora] .sp .f{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12);color:#fff}
.device[data-hero=aurora] .sp .f small{color:rgba(255,255,255,.55)}
.device[data-hero=aurora] .sp .f .ic{color:var(--a)}
.device[data-hero=aurora] .sp .f .rad{background:rgba(45,212,191,.15);color:var(--a)}
.device[data-hero=aurora] .sp .f input::placeholder{color:rgba(255,255,255,.45)}
.device[data-hero=aurora] .sptabs span{color:rgba(255,255,255,.6)}
.device[data-hero=aurora] .sptabs .on{background:#fff;color:#06090f}
.device[data-hero=aurora] .sp .swp{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.16);color:#fff}
.device[data-hero=aurora] .ac{color:var(--tx)}

/* Premium tugmalar: yaltirash + nur */
.d .btn.a,.d .btn.p{position:relative;overflow:hidden}
.d .btn.a{background:linear-gradient(135deg,var(--a),var(--p));box-shadow:0 10px 30px color-mix(in srgb,var(--a) 35%,transparent)}
.d .btn.a:hover{box-shadow:0 14px 40px color-mix(in srgb,var(--a) 55%,transparent)}
.d .btn.a:after,.d .btn.p:after{content:'';position:absolute;top:0;left:-80%;width:50%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);transition:left .7s cubic-bezier(.2,.8,.2,1)}
.d .btn.a:hover:after,.d .btn.p:hover:after{left:130%}
.d .mag{transition:transform .25s cubic-bezier(.2,.8,.2,1)}

/* Statistika tasmasi */
.d .band{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:-46px 56px 0;position:relative;z-index:3;background:var(--surf);border:1px solid var(--bd);border-radius:22px;box-shadow:0 24px 60px rgba(6,9,15,.10)}
.d .band>div{padding:24px 28px;display:flex;gap:16px;align-items:center}
.d .band>div+div{border-left:1px solid var(--bd)}
.d .band .bi{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,color-mix(in srgb,var(--a) 18%,var(--surf)),color-mix(in srgb,var(--p) 14%,var(--surf)));color:var(--p)}
.d .band b{display:block;font-size:28px;letter-spacing:-.8px;line-height:1.1}
.d .band span{font-size:13px;color:var(--mu)}
.d .band .gold{color:var(--gold)}

/* Kartochkalar: nafis soyalar va nur chegarasi */
.d .card{box-shadow:0 1px 2px rgba(6,9,15,.04),0 8px 24px rgba(6,9,15,.04)}
.d .hov{transition:transform .45s cubic-bezier(.2,.8,.2,1),box-shadow .45s,border-color .3s}
.d .hov:hover{box-shadow:0 22px 50px rgba(6,9,15,.12),0 0 0 1px color-mix(in srgb,var(--a) 40%,transparent);border-color:transparent}
.d .listing .row{position:relative}
.d .listing .row:before{content:'';position:absolute;left:0;top:16%;bottom:16%;width:3px;border-radius:3px;background:linear-gradient(var(--a),var(--p));opacity:0;transition:opacity .3s}
.d .listing .row:hover:before{opacity:1}
.d .tilt{transform-style:preserve-3d;will-change:transform}
.d .ver{background:linear-gradient(135deg,var(--a),var(--p))}

/* Aylantirganda ochilish */
.d .rvl{opacity:0;transform:translateY(28px);filter:blur(6px);transition:opacity .9s cubic-bezier(.2,.8,.2,1),transform .9s cubic-bezier(.2,.8,.2,1),filter .9s}
.d .rvl.in{opacity:1;transform:none;filter:none}
.device[data-anim=off] .rvl{opacity:1!important;transform:none!important;filter:none!important}
.device[data-anim=off] .hero h1 .w{opacity:1;transform:none;filter:none}

/* Ekran almashishi */
.screen.on{animation:scrIn .6s cubic-bezier(.2,.8,.2,1)}
@keyframes scrIn{from{opacity:0;transform:translateY(10px) scale(.995);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}

/* Taklif bloki va footer: oltin urg'u */
.d .ref{background:radial-gradient(120% 140% at 100% 0%,#0f2a47 0%,#06090f 60%)}
.d .ref:after{background:radial-gradient(var(--gold),transparent 70%);opacity:.25}
.d .ref .code{border-color:color-mix(in srgb,var(--gold) 60%,transparent);color:var(--gold)}
.d .ftr{background:linear-gradient(180deg,#06090f,#03060a);position:relative}
.d .ftr:before{content:'';position:absolute;left:56px;right:56px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--a),var(--gold),transparent);opacity:.6}
.d .ftr h5{color:var(--gold);letter-spacing:1px;text-transform:uppercase;font-size:12px}
.d .hdr{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);background:color-mix(in srgb,var(--surf) 88%,transparent)}

@container dev (min-width:701px) and (max-width:1100px){
 .d .hmap{display:none!important}
 .d .band{margin:-30px 28px 0;grid-template-columns:1fr 1fr}.d .band>div:nth-child(3){border-left:none}.d .band>div:nth-child(n+3){border-top:1px solid var(--bd)}
}
@container dev (max-width:700px){
 .d .hmap{display:none!important}
 .d .eyebrow{font-size:10.5px;letter-spacing:1.4px;margin-bottom:10px}
 .d .band{margin:16px 16px 0;grid-template-columns:1fr 1fr;border-radius:18px}
 .d .band>div{padding:14px;gap:10px}.d .band .bi{width:38px;height:38px;border-radius:11px}
 .d .band b{font-size:20px}.d .band span{font-size:11.5px}
 .d .band>div:nth-child(3){border-left:none}.d .band>div:nth-child(n+3){border-top:1px solid var(--bd)}
 .device[data-hero=aurora] .mchips span{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18)}
 .device[data-hero=aurora] .mchips span.on{background:#fff;color:#06090f;border-color:#fff}
 .d .rvl{transform:translateY(16px)}
}
`;

module.exports += `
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
.d .hero h1 .grad.w{animation:wIn .9s cubic-bezier(.2,.8,.2,1) forwards,shine 14s linear infinite;animation-delay:calc(var(--i)*70ms + 150ms),0s}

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
`;
