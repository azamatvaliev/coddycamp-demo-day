const fs = require('fs');
const CSS = require('./css');
const SCREENS = require('./screens');

const panel = `<aside class="panel" id="panel">
 <div class="hint"><b>Qanday ishlatiladi?</b><br>1) Yuqoridan ekranni tanlang.<br>2) Shu panelda rang, fon va uslubni o'zgartiring.<br>3) <b>✏️ Tahrirlash</b> ni yoqib, istalgan matnni bosib yozing.<br>4) <b>Alt + bosish</b> — elementni o'chirish.<br>5) <b>PNG</b> yoki <b>HTML</b> qilib saqlang. O'zgarishlar avtomatik eslab qolinadi.</div>
 <div><h4>Mavzu</h4><div class="opts" data-set="theme"><button data-v="light" class="on"><span class="sw" style="background:#fff"></span>Oq</button><button data-v="dark"><span class="sw" style="background:#0a0a0a"></span>Qora</button></div></div>
 <div><h4>Uslub</h4><div class="opts" data-set="style"><button data-v="mixed" class="on">Aralash (zich ro'yxat)</button><button data-v="modern">Zamonaviy (kartochka)</button></div></div>
 <div><h4>Ranglar</h4>
  <div class="crow"><input type="color" data-color="--p" value="#0b74c8"><span>Asosiy (okean)</span><code>#0b74c8</code></div>
  <div class="crow"><input type="color" data-color="--p2" value="#062a4d"><span>Chuqur okean</span><code>#062a4d</code></div>
  <div class="crow"><input type="color" data-color="--a" value="#2dd4bf"><span>Firuza nur</span><code>#2dd4bf</code></div>
  <div class="crow"><input type="color" data-color="--ink" value="#06090f"><span>Qora</span><code>#06090f</code></div>
  <div class="crow"><input type="color" data-color="--gold" value="#d4af6a"><span>Oltin urg'u</span><code>#d4af6a</code></div>
  <div class="opts" data-preset><button data-pal="#0b74c8,#062a4d,#2dd4bf,#06090f"><span class="sw" style="background:linear-gradient(135deg,#2dd4bf,#0b74c8)"></span>Premium okean</button><button data-pal="#0077b6,#023e8a,#00b4d8,#0a0a0a"><span class="sw" style="background:#0077b6"></span>Okean</button><button data-pal="#0f766e,#134e4a,#2dd4bf,#0a0a0a"><span class="sw" style="background:#0f766e"></span>Dengiz yashil</button><button data-pal="#1d4ed8,#1e3a8a,#60a5fa,#0a0a0a"><span class="sw" style="background:#1d4ed8"></span>Ko'k</button><button data-pal="#0a0a0a,#000000,#00b4d8,#0a0a0a"><span class="sw" style="background:#0a0a0a"></span>Qora+okean</button></div></div>
 <div><h4>Bosh sahifa foni</h4><div class="opts" data-set="hero">
  <button data-v="aurora" class="on">✨ Aurora (premium)</button><button data-v="truck">🚚 Fura va yo'l</button><button data-v="waves">🌊 To'lqinlar</button><button data-v="grad">Okean gradient</button><button data-v="tint">Och okean</button><button data-v="white">Oq</button><button data-v="black">Qora</button><button data-v="custom" id="customBtn">🖼 O'z rasmim</button></div>
  <input type="file" id="bgfile" accept="image/*" hidden></div>
 <div><h4>Burchaklar: <span id="rv">14</span> px</h4><input type="range" id="radius" min="0" max="28" value="14"></div>
 <div><h4>Shrift</h4><div class="opts" data-set="font"><button data-v="Sora" class="on">Sora (premium)</button><button data-v="Inter">Inter</button><button data-v="Montserrat">Montserrat</button><button data-v="Roboto">Roboto</button></div></div>
 <div><h4>Animatsiya</h4><div class="opts" data-set="anim"><button data-v="on" class="on">Yoqilgan</button><button data-v="off">O'chirilgan</button></div>
  <div class="opts" style="margin-top:8px"><button id="simNew">➕ Yangi e'lon (animatsiya)</button><button id="simLoad">⏳ Yuklanish holati</button></div></div>
 <div><h4>Saqlash</h4><div class="opts"><button id="savePng">🖼 PNG (joriy ekran)</button><button id="saveHtml">💾 HTML fayl</button><button id="undoDel">↩ O'chirilganni qaytarish</button><button id="reset" style="color:#dc2626">⟲ Asl holiga</button></div></div>
</aside>`;

const toolbar = `<div class="tb"><div class="brand"><i>🚚</i>LogiTask · Dizayn</div>
 <div class="tabs" id="tabs">${[['home', '1 Bosh sahifa'], ['add', "2 E'lon qo'shish"], ['detail', "3 E'lon sahifasi"], ['auth', '4 Ro\'yxat / Kirish'], ['chat', '5 Chat'], ['mine', "6 Mening e'lonlarim"]].map(([k, t], i) => `<button data-s="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
 <span class="sp"></span>
 <div class="tseg" id="dev"><button data-d="desktop" class="on">🖥 Kompyuter</button><button data-d="tablet">📟 Planshet</button><button data-d="phone">📱 Telefon</button></div>
 <button class="tbtn" id="editBtn">✏️ Tahrirlash</button><button class="tbtn" id="panelBtn">⚙️ Panel</button><button class="tbtn pri" id="savePng2">🖼 PNG</button></div>`;

const JS = `
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const dev=$('#device'), KEY='logitask-dizayn-v6';
const CITIES=["Toshkent","Toshkent viloyati","Toshqo'rg'on","Samarqand","Buxoro","Andijon","Namangan","Farg'ona","Qo'qon","Nukus","Qarshi","Termiz","Navoiy","Jizzax","Guliston","Urganch","Chirchiq","Angren","Moskva","Sankt-Peterburg","Qozon","Yekaterinburg","Novosibirsk","Olmaota","Astana","Chimkent","Bishkek","O'sh","Dushanbe","Xo'jand","Ashxobod","Minsk","Boku","Istanbul","Varshava","Berlin","Riga","Urumchi","Qashqar","Tehron","Dubay"];
const S={theme:'light',style:'mixed',hero:'aurora',font:'Sora',anim:'on',radius:14,colors:{},screen:'home',device:'desktop',himg:''};

function save(){ $$('.msheet.open,.okov.open',dev).forEach(m=>m.classList.remove('open')); $$('.tilting,.mag',dev).forEach(x=>{x.style.transform='';x.classList.remove('tilting');}); try{ localStorage.setItem(KEY, JSON.stringify({S, html: dev.innerHTML})); }catch(e){} }
let t; const saveSoon=()=>{clearTimeout(t);t=setTimeout(save,500);};
function apply(){
 dev.dataset.theme=S.theme; dev.dataset.hero=S.hero; dev.dataset.anim=S.anim; dev.dataset.device=S.device;
 dev.style.setProperty('--r',S.radius+'px'); $('#rv').textContent=S.radius; $('#radius').value=S.radius;
 dev.style.setProperty('--fh',S.font); dev.style.setProperty('--g', S.style==='modern'?1.25:1);
 Object.entries(S.colors).forEach(([k,v])=>{dev.style.setProperty(k,v); const i=$('[data-color="'+k+'"]'); if(i){i.value=v; i.nextElementSibling.nextElementSibling.textContent=v;}});
 if(S.himg) dev.style.setProperty('--himg','url('+S.himg+')');
 $$('.opts[data-set]').forEach(g=>$$('button',g).forEach(b=>b.classList.toggle('on',b.dataset.v===String(S[g.dataset.set]))));
 $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.s===S.screen));
 $$('.screen',dev).forEach(s=>s.classList.toggle('on',s.dataset.s===S.screen));
 $$('#dev button').forEach(b=>b.classList.toggle('on',b.dataset.d===S.device));
 fit();
 if(typeof setupReveal==='function' && typeof io!=='undefined') setupReveal();
}
function setView(v){ $$('.listing:not([data-fixed])',dev).forEach(l=>{l.dataset.view=v; $$('.vseg button',l).forEach(b=>b.classList.toggle('on',b.dataset.v===v));}); }

// Avval saqlangan holatni tiklash
try{ const d=JSON.parse(localStorage.getItem(KEY)||'null'); if(d){ Object.assign(S,d.S); if(d.html) dev.innerHTML=d.html; } }catch(e){}

$$('.opts[data-set]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return;
 if(b.id==='customBtn'){ $('#bgfile').click(); return; }
 S[g.dataset.set]=b.dataset.v; if(g.dataset.set==='style') setView(b.dataset.v==='modern'?'cards':'table'); apply(); save();}));
$('#bgfile').addEventListener('change',e=>{const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{S.himg=r.result; S.hero='custom'; apply(); save();}; r.readAsDataURL(f);});
$$('[data-color]').forEach(i=>i.addEventListener('input',()=>{S.colors[i.dataset.color]=i.value; apply(); saveSoon();}));
$('[data-preset]').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; const [p,p2,a,ink]=b.dataset.pal.split(','); S.colors={'--p':p,'--p2':p2,'--a':a,'--ink':ink}; apply(); save();});
$('#radius').addEventListener('input',e=>{S.radius=+e.target.value; apply(); saveSoon();});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; S.screen=b.dataset.s; $$('.screen[data-s="'+S.screen+'"] .rvl',dev).forEach(x=>x.classList.remove('in')); $$('.screen[data-s="'+S.screen+'"] [data-to]',dev).forEach(x=>delete x.dataset.done); apply(); save(); $('.stage').scrollTo(0,0); window.scrollTo(0,0);});
$('#dev').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; S.device=b.dataset.d; apply(); save();});
$('#panelBtn').addEventListener('click',()=>{$('#panel').classList.toggle('hide'); fit();});

// Ro'yxat ko'rinishi (jadval / kartochka)
dev.addEventListener('click',e=>{const b=e.target.closest('.vseg button'); if(b && !document.body.classList.contains('editing')){ const l=b.closest('.listing'); l.dataset.view=b.dataset.v; $$('.vseg button',l).forEach(x=>x.classList.toggle('on',x===b)); saveSoon(); }});

// Muvaffaqiyat oynasi (e'lon joylandi)
dev.addEventListener('click',e=>{ if(document.body.classList.contains('editing')) return; const ov=$('.screen.on .okov',dev); if(!ov) return;
 if(e.target.closest('.okopen')){ ov.classList.remove('open'); void ov.offsetWidth; ov.classList.add('open'); }
 else if(e.target.closest('.okclose')||(e.target.classList&&e.target.classList.contains('okin'))){ ov.classList.remove('open'); } });

// Filtrlar oynasi (telefon)
dev.addEventListener('click',e=>{ if(document.body.classList.contains('editing')) return; const sh=e.target.closest('.screen')&&e.target.closest('.screen').querySelector('.msheet'); if(!sh) return;
 if(e.target.closest('[data-sheet]')){ sh.classList.add('open'); } else if(e.target.closest('.msheet .dim')||e.target.closest('.shb .btn')){ sh.classList.remove('open'); } });

// Shahar avtomatik takliflari
function acRender(inp){ const box=inp.closest('.f').querySelector('.ac'); const q=inp.value.trim().toLowerCase();
 if(!q){ box.classList.remove('open'); return; }
 const items=CITIES.filter(c=>c.toLowerCase().startsWith(q)).slice(0,5);
 box.innerHTML=items.map(c=>'<div data-c="'+c+'">📍 '+c+'</div>').join('')||'<div>Topilmadi</div>'; box.classList.add('open'); }
dev.addEventListener('input',e=>{ if(e.target.classList.contains('acin')) acRender(e.target); else saveSoon(); });
dev.addEventListener('focusin',e=>{ if(e.target.classList.contains('acin')) acRender(e.target); });
dev.addEventListener('mousedown',e=>{const it=e.target.closest('.ac div[data-c]'); if(it){ const inp=it.closest('.f').querySelector('.acin'); inp.value=it.dataset.c; inp.setAttribute('value',it.dataset.c); it.parentElement.classList.remove('open'); e.preventDefault(); saveSoon(); }});
document.addEventListener('click',e=>{ if(!e.target.closest('.f')) $$('.ac.open',dev).forEach(a=>a.classList.remove('open')); });

// Tahrirlash rejimi
const del=[];
$('#editBtn').addEventListener('click',()=>{ const on=!document.body.classList.contains('editing'); document.body.classList.toggle('editing',on); $('#editBtn').classList.toggle('on',on);
 $$('.screen',dev).forEach(s=>{ if(on) s.setAttribute('contenteditable','true'); else s.removeAttribute('contenteditable'); }); if(!on) save(); });
dev.addEventListener('click',e=>{ if(e.altKey && document.body.classList.contains('editing')){ e.preventDefault(); const el=e.target.closest('.screen *'); if(el){ del.push([el,el.parentNode,el.nextSibling]); el.remove(); save(); } } },true);
$('#undoDel').addEventListener('click',()=>{const d=del.pop(); if(d){ d[1].insertBefore(d[0],d[2]); save(); }});

// Animatsiya namoyishi
const NEW=[['18.12','— 20.12','Navoiy','UZ','Dushanbe','TJ','560 km','Sement','20 t','Tentli','$1 200','Naqd','NC','NavoiyCem','4.8'],['19.12','— 22.12','Toshkent','UZ','Riga','LV','5 120 km','Ip-kalava','22 t · 70 m³','Konteyner','$4 900',"O'tkazma",'UT','UzTextile','4.9']];
let ni=0;
function simNew(){ const l=$('.screen.on .listing .rows',dev)||$('.listing .rows',dev); const tpl=l.querySelector('.row'); if(!tpl)return;
 const r=NEW[ni++%NEW.length]; const c=tpl.cloneNode(true); c.classList.remove('new'); void c.offsetWidth; c.classList.add('new');
 c.querySelector('.dt b').textContent=r[0]; c.querySelector('.dt small').textContent=r[1];
 c.querySelector('.rt').innerHTML=c.querySelector('.rt').innerHTML.replace(/^[^<]+/, r[2]+' ');
 const rt=c.querySelector('.rt'); const sm=rt.querySelectorAll('small'); sm[0].textContent=r[3]; sm[1].textContent=r[5];
 const nodes=[...rt.childNodes]; nodes[nodes.length-3].textContent=r[4]+' ';
 c.querySelector('.sub').lastChild.textContent=r[6]; c.querySelector('.cg b').textContent=r[7]; c.querySelector('.cg span').textContent=r[8];
 c.querySelector('.bd .chip').lastChild.textContent=r[9]; c.querySelector('.pr b').textContent=r[10]; c.querySelector('.pr span').textContent=r[11];
 c.querySelector('.co .av').textContent=r[12]; c.querySelector('.co b').firstChild.textContent=r[13]+' ';
 l.prepend(c); if(l.children.length>8) l.lastElementChild.remove(); }
$('#simNew').addEventListener('click',()=>{ if(S.screen!=='home'){S.screen='home';apply();} simNew(); });
$('#simLoad').addEventListener('click',()=>{ if(S.screen!=='home'){S.screen='home';apply();} const l=$('.listing',dev); l.classList.add('loading'); setTimeout(()=>l.classList.remove('loading'),2200); });
setInterval(()=>{ if(S.anim==='on' && S.screen==='home' && !document.body.classList.contains('editing') && document.visibilityState==='visible') simNew(); },15000);

// Saqlash: PNG va HTML
function loadH2C(){ return new Promise((ok,err)=>{ if(window.html2canvas) return ok(); const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; s.onload=ok; s.onerror=()=>err(new Error('Internet kerak')); document.head.appendChild(s); }); }
async function png(){ $$('.rvl',dev).forEach(x=>x.classList.add('in')); try{ await loadH2C(); const z=$('.zoomwrap'); const old=z.style.zoom; z.style.zoom=1;
  const c=await html2canvas(dev,{scale:2,useCORS:true,backgroundColor:null}); z.style.zoom=old;
  const a=document.createElement('a'); a.download='LogiTask-'+S.screen+'-'+S.device+'.png'; a.href=c.toDataURL('image/png'); a.click(); }
 catch(e){ alert('PNG saqlab bo\\'lmadi: '+e.message+'. Muqobil: macOS\\'da Cmd+Shift+4 bilan skrinshot oling.'); } }
$('#savePng').addEventListener('click',png); $('#savePng2').addEventListener('click',png);
$('#saveHtml').addEventListener('click',()=>{ save(); const doc=document.documentElement.cloneNode(true);
 doc.querySelector('body').classList.remove('editing'); doc.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
 const st=doc.querySelector('#state'); if(st) st.textContent=JSON.stringify(S);
 const blob=new Blob(['<!doctype html>\\n'+doc.outerHTML],{type:'text/html'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='LogiTask-dizayn.html'; a.click(); });
$('#reset').addEventListener('click',()=>{ if(confirm('Barcha o\\'zgarishlar o\\'chadi. Davom etasizmi?')){ try{localStorage.removeItem(KEY);}catch(e){} location.reload(); } });

// Ekranga moslash (masshtab)
function fit(){ const z=$('.zoomwrap'); const w=$('.stage').clientWidth-56; const h=window.innerHeight-120;
 const dw={phone:414,tablet:876,desktop:1440}[S.device]; const dh={phone:892,tablet:1236,desktop:1e9}[S.device]; z.style.zoom=Math.min(1,w/dw,S.device==='desktop'?1:h/dh); }
window.addEventListener('resize',fit);

// ===== PREMIUM EFFEKTLAR =====
// Sarlavha so'zlarini ajratish (birma-bir ochilish)
function splitWords(){ $$('.hero h1',dev).forEach(h=>{ if(h.querySelector('.w')) return; let i=0;
 const walk=n=>{ [...n.childNodes].forEach(ch=>{ if(ch.nodeType===3){ const fr=document.createDocumentFragment(); ch.textContent.split(/(\\s+)/).forEach(w=>{ if(!w) return; if(/^\\s+$/.test(w)) return; else { const s=document.createElement('span'); s.className='w'; s.style.setProperty('--i',i++); s.textContent=w; fr.appendChild(s);} }); ch.replaceWith(fr); }
  else if(ch.nodeType===1){ if(ch.classList.contains('grad')){ ch.classList.add('w'); ch.style.setProperty('--i',i++); } else walk(ch); } }); };
 walk(h); }); }
// Raqamlarni sanab chiqish
function countUp(el){ const to=+String(el.dataset.to).replace(/\\D/g,''); if(!to||el.dataset.done) return; el.dataset.done=1;
 const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/ /g,' ');
 if(S.anim==='off'){ el.textContent=fmt(to); return; }
 const t0=performance.now(), d=1800; const step=t=>{ const k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4); el.textContent=fmt(to*e); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
dev.addEventListener('input',e=>{ const n=e.target.closest&&e.target.closest('[data-to]'); if(n){ n.dataset.to=n.textContent.replace(/\\D/g,''); n.dataset.done=1; } });
// Aylantirganda ochilish
const RV=['.sec','.band','.ref','.fs','.ml','.dh','.det aside>.card','.my aside>.card','.modes'];
let io=null;
function setupReveal(){ const els=$$(RV.map(s=>'.screen '+s).join(','),dev); els.forEach(e=>e.classList.add('rvl'));
 if(io) io.disconnect();
 $$('.screen.on .hero [data-to]',dev).forEach(countUp);
 if(S.anim==='off'||!('IntersectionObserver' in window)){ els.forEach(e=>e.classList.add('in')); $$('[data-to]',dev).forEach(countUp); return; }
 io=new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); $$('[data-to]',x.target).forEach(countUp); io.unobserve(x.target); } }),{root:S.device==='desktop'?null:dev,threshold:.12});
 els.forEach(e=>{ if(!e.classList.contains('in')) io.observe(e); }); }
// Sichqoncha nuri, 3D egilish, magnit tugmalar
dev.addEventListener('pointermove',e=>{
 const h=e.target.closest('.hero'); if(h){ const r=h.getBoundingClientRect(); h.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%'); h.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%'); }
 if(S.anim==='off'||S.device!=='desktop'||document.body.classList.contains('editing')) return;
 const t=e.target.closest('.listing[data-view=cards] .row,.band>div,.det aside>.card,.mode');
 $$('.tilting',dev).forEach(x=>{ if(x!==t){ x.style.transform=''; x.classList.remove('tilting'); } });
 if(t){ const r=t.getBoundingClientRect(); const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5; t.classList.add('tilting','tilt'); t.style.transform='perspective(900px) rotateX('+(-py*6)+'deg) rotateY('+(px*8)+'deg) translateY(-3px)'; }
 $$('.screen.on .mag',dev).forEach(b=>{ const r=b.getBoundingClientRect(); const dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); b.style.transform=Math.hypot(dx,dy)<130?'translate('+dx*.16+'px,'+dy*.22+'px)':''; });
});
dev.addEventListener('pointerleave',()=>{ $$('.tilting,.mag',dev).forEach(x=>{ x.style.transform=''; x.classList.remove('tilting'); }); });

// Manzil orqali: LogiTask-dizayn.html#add&phone&dark
location.hash.slice(1).split('&').forEach(p=>{ if(['home','add','detail','auth','chat','mine'].includes(p)) S.screen=p; if(p==='phone'||p==='desktop'||p==='tablet') S.device=p; if(p==='sheet') setTimeout(()=>{const m=document.querySelector('.msheet'); if(m) m.classList.add('open');},50); if(p==='dark'||p==='light') S.theme=p; if(p==='modern') S.style=p; if(['waves','grad','tint','white','black','truck','aurora'].includes(p)) S.hero=p; if(p==='noanim') S.anim='off'; if(p==='ok') setTimeout(()=>{const o=document.querySelector('.screen.on .okov'); if(o) o.classList.add('open');},300); if(p==='nopanel') document.getElementById('panel').classList.add('hide'); });
setView(S.style==='modern'?'cards':'table');
splitWords();
apply();
setupReveal();
})();`;

const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LogiTask — Dizayn</title><style>${CSS}</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="lgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0b74c8"/></linearGradient></defs></svg>
${toolbar}<div class="layout">${panel}<main class="stage"><div class="zoomwrap"><div class="device" id="device" data-theme="light" data-hero="truck" data-device="desktop" data-anim="on">
${SCREENS}
</div></div></main></div><script id="state" type="application/json">{}</script><script>${JS}</script></body></html>`;

fs.writeFileSync('../LogiTask-dizayn.html', html);
console.log('yozildi:', (html.length / 1024).toFixed(0), 'KB');
