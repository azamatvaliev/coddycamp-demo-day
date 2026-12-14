// build.js va screens.js ga premium sozlamalar va effektlarni qo'shadi
const fs = require('fs');

let s = fs.readFileSync('screens.js', 'utf8');
s = s.split(`<span class="btn a lg">\${ic('check', 18)}E'lonni joylash</span>`).join(`<span class="btn a lg mag">\${ic('check', 18)}E'lonni joylash</span>`);
fs.writeFileSync('screens.js', s);

let b = fs.readFileSync('build.js', 'utf8');
const rep = (a, c) => {
  if (!b.includes(a)) { console.log('TOPILMADI:', a.slice(0, 80)); process.exit(1); }
  b = b.split(a).join(c);
};

rep(`<button data-v="truck" class="on">🚚 Fura va yo'l</button>`, `<button data-v="aurora" class="on">✨ Aurora (premium)</button><button data-v="truck">🚚 Fura va yo'l</button>`);
rep(`<button data-v="Inter" class="on">Inter</button>`, `<button data-v="Sora" class="on">Sora (premium)</button><button data-v="Inter">Inter</button>`);
rep(`<input type="color" data-color="--p" value="#0077b6"><span>Asosiy (okean)</span><code>#0077b6</code>`, `<input type="color" data-color="--p" value="#0b74c8"><span>Asosiy (okean)</span><code>#0b74c8</code>`);
rep(`<input type="color" data-color="--p2" value="#023e8a"><span>To'q okean</span><code>#023e8a</code>`, `<input type="color" data-color="--p2" value="#062a4d"><span>Chuqur okean</span><code>#062a4d</code>`);
rep(`<input type="color" data-color="--a" value="#00b4d8"><span>Yorqin okean</span><code>#00b4d8</code>`, `<input type="color" data-color="--a" value="#2dd4bf"><span>Firuza nur</span><code>#2dd4bf</code>`);
rep(`<input type="color" data-color="--ink" value="#0a0a0a"><span>Qora</span><code>#0a0a0a</code>`, `<input type="color" data-color="--ink" value="#06090f"><span>Qora</span><code>#06090f</code></div>
  <div class="crow"><input type="color" data-color="--gold" value="#d4af6a"><span>Oltin urg'u</span><code>#d4af6a</code>`);
rep(`<div class="opts" data-preset><button data-pal="#0077b6,#023e8a,#00b4d8,#0a0a0a">`, `<div class="opts" data-preset><button data-pal="#0b74c8,#062a4d,#2dd4bf,#06090f"><span class="sw" style="background:linear-gradient(135deg,#2dd4bf,#0b74c8)"></span>Premium okean</button><button data-pal="#0077b6,#023e8a,#00b4d8,#0a0a0a">`);
rep(`const S={theme:'light',style:'mixed',hero:'truck',font:'Inter',`, `const S={theme:'light',style:'mixed',hero:'aurora',font:'Sora',`);
rep(`dev.style.setProperty('--font',S.font);`, `dev.style.setProperty('--fh',S.font);`);
rep(`KEY='logitask-dizayn-v4'`, `KEY='logitask-dizayn-v5'`);
rep(`['waves','grad','tint','white','black','truck']`, `['waves','grad','tint','white','black','truck','aurora']`);
rep(`function save(){ $$('.msheet.open',dev).forEach(m=>m.classList.remove('open'));`,
  `function save(){ $$('.msheet.open',dev).forEach(m=>m.classList.remove('open')); $$('.tilting,.mag',dev).forEach(x=>{x.style.transform='';x.classList.remove('tilting');});`);
rep(`$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; S.screen=b.dataset.s;`,
  `$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; S.screen=b.dataset.s; $$('.screen[data-s="'+S.screen+'"] .rv',dev).forEach(x=>x.classList.remove('in')); $$('.screen[data-s="'+S.screen+'"] [data-to]',dev).forEach(x=>delete x.dataset.done);`);
rep(`async function png(){ try{ await loadH2C();`, `async function png(){ $$('.rv',dev).forEach(x=>x.classList.add('in')); try{ await loadH2C();`);

const FX = String.raw`
// ===== PREMIUM EFFEKTLAR =====
// Sarlavha so'zlarini ajratish (birma-bir ochilish)
function splitWords(){ $$('.hero h1',dev).forEach(h=>{ if(h.querySelector('.w')) return; let i=0;
 const walk=n=>{ [...n.childNodes].forEach(ch=>{ if(ch.nodeType===3){ const fr=document.createDocumentFragment(); ch.textContent.split(/(\s+)/).forEach(w=>{ if(!w) return; if(/^\s+$/.test(w)) fr.appendChild(document.createTextNode(w)); else { const s=document.createElement('span'); s.className='w'; s.style.setProperty('--i',i++); s.textContent=w; fr.appendChild(s);} }); ch.replaceWith(fr); }
  else if(ch.nodeType===1){ if(ch.classList.contains('grad')){ ch.classList.add('w'); ch.style.setProperty('--i',i++); } else walk(ch); } }); };
 walk(h); }); }
// Raqamlarni sanab chiqish
function countUp(el){ const to=+String(el.dataset.to).replace(/\D/g,''); if(!to||el.dataset.done) return; el.dataset.done=1;
 const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/ /g,' ');
 if(S.anim==='off'){ el.textContent=fmt(to); return; }
 const t0=performance.now(), d=1800; const step=t=>{ const k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4); el.textContent=fmt(to*e); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
dev.addEventListener('input',e=>{ const n=e.target.closest&&e.target.closest('[data-to]'); if(n){ n.dataset.to=n.textContent.replace(/\D/g,''); n.dataset.done=1; } });
// Aylantirganda ochilish
const RV=['.sec','.band','.ref','.fs','.ml','.dh','.det aside>.card','.my aside>.card','.modes'];
let io=null;
function setupReveal(){ const els=$$(RV.map(s=>'.screen '+s).join(','),dev); els.forEach(e=>e.classList.add('rv'));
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
`;
rep(`// Manzil orqali:`, FX + `\n// Manzil orqali:`);
rep(`setView(S.style==='modern'?'cards':'table');\napply();`, `setView(S.style==='modern'?'cards':'table');\nsplitWords();\napply();\nsetupReveal();`);
rep(` fit();\n}`, ` fit();\n if(typeof setupReveal==='function' && typeof io!=='undefined') setupReveal();\n}`);

fs.writeFileSync('build.js', b);
console.log('patch OK');
