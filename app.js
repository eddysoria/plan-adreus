/* Plan Bíblico ADReus · app sin conexión. Datos en el teléfono (localStorage). */
'use strict';
(()=>{
const APPV='1.1.3';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={
 home:'<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
 book:'<path d="M3 6.4c3-1.5 6-1.4 9 .7 3-2.1 6-2.2 9-.7v12.4c-3-1.4-6-1.3-9 .7-3-2-6-2.1-9-.7z"/><path d="M12 7.1v12.4"/>',
 hp:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',chevl:'<path d="m15 6-6 6 6 6"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="m5 12 4.5 4.5L19 7"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pause:'<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>',
 aa:'<path d="M3 18 7.5 6 12 18M4.6 14h5.8"/><path d="M14.5 18l3.2-8.5L21 18M15.6 15.2h4.3"/>',
 dl:'<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/>',sprout:'<path d="M4 20h16"/><path d="M12 20v-6.5"/><path d="M12 15c0-2.6-1.9-4.4-4.8-4.4 0 2.7 2 4.4 4.8 4.4z"/><path d="M12 14c0-2.3 1.7-4 4.3-4 0 2.4-1.8 4-4.3 4z"/>',
 share:'<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>'};
const ic=(n,s=20,w=1.8)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const DIAS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- almacenamiento ---------- */
const KEY='adreus.v1';
let ST={settings:{theme:'auto',fs:20,rate:1,voice:'',wake:true},done:{},dismissInstall:false,lastRead:null};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){ST.settings=Object.assign(ST.settings,s.settings||{});ST.done=s.done||{};ST.dismissInstall=!!s.dismissInstall;ST.lastBackup=s.lastBackup||0;ST.backupSnooze=s.backupSnooze||0;ST.firstUse=s.firstUse||0;ST.lastRead=s.lastRead||null}}catch(e){}
if(!ST.firstUse){ST.firstUse=Date.now();try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};

/* ---------- fechas ---------- */
const now=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fromIso=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const isLeap=y=>(y%4===0&&y%100!==0)||y%400===0;
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const longDate=d=>`${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
let PLAN=null,BYMD={};
const entry=d=>{if(d.getMonth()===1&&d.getDate()===29)return {leap:true};return BYMD[(d.getMonth()+1)+'-'+d.getDate()]};
const dkey=d=>(d.getMonth()+1)+'-'+d.getDate();
const isDone=d=>!!(ST.done[d.getFullYear()]||{})[dkey(d)];
function setDone(d,v){const y=d.getFullYear();ST.done[y]=ST.done[y]||{};if(v)ST.done[y][dkey(d)]=Date.now();else delete ST.done[y][dkey(d)];save()}
function yearDays(y){const out=[];for(let d=new Date(y,0,1);d.getFullYear()===y;d=addDays(d,1))out.push(d);return out}
function pending(){const t=now(),y=t.getFullYear();return yearDays(y).filter(d=>d<t&&!entry(d).leap&&!isDone(d))}
function stats(){const t=now(),y=t.getFullYear();const upto=yearDays(y).filter(d=>d<=t&&!entry(d).leap);return {done:upto.filter(isDone).length,total:upto.length,all:Object.keys(ST.done[y]||{}).length}}

/* ---------- tema ---------- */
function applyTheme(){let t=ST.settings.theme;if(t==='auto')t=matchMedia('(prefers-color-scheme: dark)').matches?'noche':'claro';document.documentElement.dataset.theme=t;
 const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#FFFFFF';
 document.documentElement.style.setProperty('--fs',ST.settings.fs+'px')}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(ST.settings.theme==='auto')applyTheme()});

/* ---------- utilidades UI ---------- */
function toast(m){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>`;clearTimeout(t._t);t._t=setTimeout(()=>t.innerHTML='',2600)}
function sheet(html,onClose){const L=$('#layer');L.innerHTML=`<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true"><div class="handle"></div>${html}</div>`;
 L._close=()=>{L.innerHTML='';onClose&&onClose()};L.querySelector('[data-close]').onclick=L._close;return L.querySelector('.sheet')}
const closeSheet=()=>{const L=$('#layer');if(L._close)L._close()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#layer').innerHTML)closeSheet();else if(R.open)closeReader()}});

/* ---------- instalación ---------- */
let deferred=null,UNDO=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(route().v==='hoy')render()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installHelp(){sheet(`<h2 style="margin:4px 0 8px">Instalar en el teléfono</h2><div class="help t15">
 <p style="margin:0 0 6px"><b>Android (Chrome)</b></p><ol><li>Toca el menú ⋮ arriba a la derecha.</li><li>Elige «Instalar aplicación» o «Añadir a pantalla de inicio».</li></ol>
 <p style="margin:12px 0 6px"><b>iPhone (Safari)</b></p><ol><li>Toca el botón Compartir (cuadrado con flecha).</li><li>Elige «Añadir a pantalla de inicio».</li></ol>
 <p class="t14" style="margin:12px 0 0">Después ábrela desde su icono. Funciona sin conexión.</p></div>
 <div class="btns"><button class="prim" data-close2>Entendido</button></div>`).querySelector('[data-close2]').onclick=closeSheet}
async function doInstall(){if(deferred){deferred.prompt();const r=await deferred.userChoice.catch(()=>null);deferred=null;if(r&&r.outcome==='accepted'){toast('Instalada');}render()}else installHelp()}

/* ---------- rutas ---------- */
function route(){const h=location.hash.replace(/^#\/?/,'').split('/');return {v:h[0]||'hoy',a:h[1]||'',b:h[2]||'',c:h[3]||''}}
const isReaderRoute=r=>r.v==='leer'||(r.v==='biblia'&&!!r.a);
window.addEventListener('hashchange',()=>{if(R.open&&!isReaderRoute(route()))closeReader(true);render()});
const go=h=>{location.hash=h};
function tabs(){const v=route().v;$('#tabs').innerHTML=[['hoy','home','Hoy'],['plan','cal','Plan'],['biblia','book','Biblia'],['ajustes','gear','Ajustes']].map(([k,i,l])=>`<button class="${v===k?'on':''}" data-go="#/${k}" aria-current="${v===k?'page':'false'}">${ic(i,22,1.7)}${l}</button>`).join('')}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go)}});

function render(){const r=route();tabs();
 if(r.v==='leer'){const d=fromIso(r.a)||now();openReader(d,r.b==='escuchar');return}
 if(r.v==='biblia'&&r.a){openReader(null,r.c==='escuchar',{b:+r.a||1,c:+r.b||1});return}
 const V=$('#view');const vk=r.v+'/'+r.a+'/'+r.b;const fresh=vk!==V._v;const top=fresh?0:V.scrollTop;V._v=vk;
 V.innerHTML=`<div class="wrap">${r.v==='plan'?vPlan(r):r.v==='ajustes'?vAjustes():r.v==='biblia'?vBiblia():vHoy(r)}</div>`;V.scrollTop=top;bind(r,fresh)}

/* ---------- Hoy ---------- */
const logo=`<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#1B2B39"/><path d="M14 22c6-3 12-2.8 18 1.4 6-4.2 12-4.4 18-1.4v24c-6-2.8-12-2.6-18 1.4-6-4-12-4.2-18-1.4z" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 23.4v24" stroke="#fff" stroke-width="3.2"/><path d="M40 18v14l3.5-2.6L47 32V18z" fill="#5CC2B4"/></svg>`;
function vHoy(r){const t=now();const d=fromIso(r.a)||t;const isT=iso(d)===iso(t);const e=entry(d);const y=d.getFullYear();
 const head=`<div class="brand">${logo}<b>Plan Bíblico ADReus</b></div>
 <div class="dnav"><button class="ib" data-go="#/hoy/${iso(addDays(d,-1))}" aria-label="Día anterior">${ic('chevl',22,2)}</button>
 <div class="d"><b>${isT?'Hoy, ':''}${longDate(d)}${isT?'':' '+(y!==t.getFullYear()?y:'')}</b><span>${e.leap?'Día extra de año bisiesto':`Día ${e.day}`}${!isT?` · <a href="#/hoy" style="color:var(--acc);font-weight:600;text-decoration:none">Volver a hoy</a>`:''}</span></div>
 <button class="ib" data-go="#/hoy/${iso(addDays(d,1))}" aria-label="Día siguiente">${ic('chev',22,2)}</button></div>`;
 if(e.leap){const p=pending();return head+`<div class="today"><div class="kick">29 de febrero</div><div class="ref" style="font-size:30px">Día para ponerte al día</div>
  <p class="desc">Este día no tiene lectura nueva. Aprovéchalo para leer lo que tengas pendiente. Mañana seguimos con el plan.</p>
  <div class="btns">${p.length?`<button class="prim" data-go="#/plan/pendientes">Ver mis ${p.length} pendientes</button>`:`<p class="t15" style="margin:0;display:flex;gap:8px;align-items:center;color:var(--acc);font-weight:600">${ic('check',20,2.4)} ¡Vas al día!</p>`}</div></div>`+progress()}
 const m=PLAN.months[e.month-1];const dn=isDone(d);const p=isT?pending():[];
 let ins='';if(isT&&!standalone()&&!ST.dismissInstall&&(deferred||isIOS()))ins=`<div class="install">${ic('dl',22)}<span style="flex:1"><b class="t15" style="display:block">Instala la app</b><span class="t13">Tenla en tu pantalla de inicio. Funciona sin conexión.</span></span><button class="chip" data-a="install">${deferred?'Instalar':'Cómo'}</button><button class="ib" data-a="noinstall" aria-label="Cerrar aviso">${ic('close',18,2)}</button></div>`;
 return head+`<article class="today">
  <div class="kick">${isT?'Lectura del día':'Lectura del '+d.getDate()+' de '+MESES[d.getMonth()]}</div>
  <h1 class="ref" style="${e.title.length>22?'font-size:28px':''}">${e.title.split('; ').map(x=>`<span style="white-space:nowrap">${esc(x)}</span>`).join('; ')}</h1>
  <p class="desc">${esc(e.text)}</p>
  <div class="btns"><button class="prim" data-go="#/leer/${iso(d)}">${ic('book',20)} Leer</button><button class="sec" data-go="#/leer/${iso(d)}/escuchar">${ic('hp',20)} Escuchar</button></div>
  <button class="done" data-a="toggle" data-d="${iso(d)}" aria-pressed="${dn}"><span class="chk ${dn?'on':''}">${ic('check',18,2.6)}</span>${dn?'Leída':'Marcar como leída'}</button>
 </article>
 <p class="t13" style="margin:10px 4px 0">${cap(MESES[e.month-1])} · ${esc(m.theme)}</p>
 ${p.length?`<button class="note" data-go="#/plan/pendientes"><span class="col"><b class="t15" style="display:block">Tienes ${p.length} ${p.length>1?'lecturas pendientes':'lectura pendiente'}</b><span class="t13">Ponte al día cuando puedas</span></span>${ic('chev',20)}</button>`:''}
 ${isT?progress():''}${isT?backupNote():''}${ins}<div style="height:12px"></div>`}
const DAY=864e5;
function totalMarks(){return Object.values(ST.done).reduce((s,y)=>s+Object.keys(y).length,0)}
function backupNote(){const n=Date.now();if(totalMarks()<7)return '';if(n-(ST.lastBackup||ST.firstUse)<30*DAY)return '';if(n-ST.backupSnooze<30*DAY)return '';
 return `<div class="install">${ic('dl',22)}<span style="flex:1"><b class="t15" style="display:block">Guarda una copia de tu progreso</b><span class="t13">${ST.lastBackup?'Tu última copia es de hace '+Math.floor((n-ST.lastBackup)/DAY)+' días':'Aún no has guardado ninguna'}. Así no lo pierdes si cambias de teléfono.</span></span><button class="chip" data-a="backup">Guardar</button><button class="ib" data-a="snooze" aria-label="Recordar más tarde">${ic('close',18,2)}</button></div>`}
function ago(t){if(!t)return 'Nunca';const d=Math.floor((Date.now()-t)/DAY);return d<1?'Hoy':d===1?'Ayer':'Hace '+d+' días'}
async function doBackup(){const t=now();const data={app:'plan-biblico-adreus',format:1,saved:new Date().toISOString(),version:APPV,done:ST.done,settings:ST.settings};
 const name=`progreso-adreus-${iso(t)}.json`;const blob=new Blob([JSON.stringify(data)],{type:'application/json'});let ok=false;
 try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Copia de Plan Bíblico ADReus',text:'Mi progreso del Plan Bíblico ADReus'});ok=true}}catch(e){if(e&&e.name==='AbortError')return}
 if(!ok){try{const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok=true}catch(e){}}
 if(ok){ST.lastBackup=Date.now();save();render();toast('Copia guardada: '+name)}else toast('No se pudo guardar la copia')}
function restorePick(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let d=null;try{d=JSON.parse(r.result)}catch(e){}
  if(!d||d.app!=='plan-biblico-adreus'||typeof d.done!=='object'){toast('Ese archivo no es una copia de esta app');return}
  const ys=Object.keys(d.done).filter(y=>/^\d{4}$/.test(y)).sort();const tot=ys.reduce((s,y)=>s+Object.keys(d.done[y]||{}).length,0);
  const sh=sheet(`<h2 style="margin:4px 0 6px">¿Recuperar esta copia?</h2><p class="t15" style="margin:0 0 8px">Copia del ${esc(new Date(d.saved).toLocaleDateString('es-ES'))}: ${tot} días leídos${ys.length?' ('+ys.map(y=>y+': '+Object.keys(d.done[y]).length).join(', ')+')':''}.</p><p class="t14" style="margin:0">Se suma a lo que ya tienes marcado en este teléfono. No se borra nada.</p><div class="btns"><button class="prim" id="rok">Recuperar</button><button class="sec on-fill" data-close2>Cancelar</button></div>`);
  sh.querySelector('#rok').onclick=()=>{let added=0;ys.forEach(y=>{ST.done[y]=ST.done[y]||{};Object.entries(d.done[y]||{}).forEach(([k,v])=>{if(/^\d{1,2}-\d{1,2}$/.test(k)&&!ST.done[y][k]){ST.done[y][k]=typeof v==='number'?v:Date.now();added++}})});save();closeSheet();render();toast(added?`Recuperados ${added} días`:'Ya tenías todo marcado')};sh.querySelector('[data-close2]').onclick=closeSheet};r.readAsText(f)};i.click()}
function progress(){const s=stats();const pct=s.total?Math.round(s.done/s.total*100):0;return `<div class="prog"><div style="display:flex;justify-content:space-between;align-items:baseline"><b class="t15">Tu año ${now().getFullYear()}</b><span class="t14">${s.done} de ${s.total} días · ${pct} %</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>`}

/* ---------- Plan ---------- */
function vPlan(r){if(/^\d{4}$/.test(r.a)&&+r.a!==now().getFullYear())return vPast(+r.a,+r.b||1);const t=now(),y=t.getFullYear();const pend=r.a==='pendientes';const mo=pend?null:(+r.a||t.getMonth()+1);
 const days=yearDays(y);const row=d=>{const e=entry(d);const isT=iso(d)===iso(t),fut=d>t,dn=!e.leap&&isDone(d);
  if(e.leap)return `<div class="row"><span class="chk" style="box-shadow:inset 0 0 0 2px var(--line)"></span><span class="col"><span class="r1">Día para ponerte al día</span><span class="t13">Sábado 29 de febrero · sin lectura nueva</span></span></div>`.replace('Sábado',DIAS[d.getDay()]);
  return `<div class="row ${isT?'today-row':''} ${fut?'future':''}"><button class="chk ${dn?'on':''}" data-a="toggle" data-d="${iso(d)}" aria-label="${dn?'Desmarcar':'Marcar'} ${esc(e.title)}" aria-pressed="${dn}">${ic('check',18,2.6)}</button><button class="col" data-go="#/hoy/${iso(d)}"><span class="r1">${esc(e.title)}</span><span class="t13">${isT?'Hoy · ':''}${DIAS[d.getDay()]} ${d.getDate()} · Día ${e.day}</span></button>${ic('chev',18)}</div>`};
 let body='';
 if(pend){const p=pending();body=p.length?`<p class="t14" style="margin:14px 0 4px">${p.length} ${p.length>1?'lecturas':'lectura'} sin marcar, de la más antigua a la más reciente.</p>`+p.map(row).join(''):`<div class="today" style="text-align:center"><div style="color:var(--acc);display:flex;justify-content:center">${ic('sprout',44,1.6)}</div><p class="t15" style="margin:8px 0 0;font-weight:600">¡Vas al día!</p><p class="t14" style="margin:4px 0 0">No tienes lecturas pendientes.</p></div>`}
 else{const md=days.filter(d=>d.getMonth()+1===mo);const ed=md.filter(d=>!entry(d).leap);const dn=ed.filter(isDone).length;
  body=`<div class="monthhead"><h2>${cap(MESES[mo-1])}</h2><span class="t14">${dn} de ${ed.length}</span></div><p class="t14" style="margin:0 0 6px">${esc(PLAN.months[mo-1].theme)}</p>`+md.map(row).join('')}
 const np=pending().length;
 return `<div class="brand"><h1 class="h1" style="flex:1">Plan ${y}</h1></div>
 <div class="seg" style="margin-top:6px"><button class="${pend?'':'on'}" data-go="#/plan/${t.getMonth()+1}">Por meses</button><button class="${pend?'on':''}" data-go="#/plan/pendientes">Pendientes${np?' · '+np:''}</button></div>
 ${pend?'':`<div class="chips" id="mchips">${MESES.map((m,i)=>`<button class="chip ${i+1===mo?'on':''}" data-go="#/plan/${i+1}">${cap(m.slice(0,3))}</button>`).join('')}</div>`}
 ${body}${pastYears()}<div style="height:16px"></div>`}
function pastYears(){const y=now().getFullYear();const ys=Object.keys(ST.done).map(Number).filter(x=>x<y&&Object.keys(ST.done[x]).length).sort((a,b)=>b-a);if(!ys.length)return '';
 return `<span class="lbl" style="margin-top:28px">Años anteriores</span>${ys.map(x=>{const n=Object.keys(ST.done[x]).length;return `<button class="row" data-go="#/plan/${x}/1"><span class="chk on">${ic('check',18,2.6)}</span><span class="col"><span class="r1">${x}</span><span class="t13">${n} de 365 días leídos · ${Math.round(n/365*100)} %</span></span>${ic('chev',18)}</button>`}).join('')}`}
function vPast(y,mo){const md=yearDays(y).filter(d=>d.getMonth()+1===mo);const ed=md.filter(d=>!entry(d).leap);const n=Object.keys(ST.done[y]||{}).length;
 const row=d=>{const e=entry(d);if(e.leap)return `<div class="row"><span class="chk" style="box-shadow:inset 0 0 0 2px var(--line)"></span><span class="col"><span class="r1">Día para ponerte al día</span><span class="t13">${DIAS[d.getDay()]} 29 · sin lectura nueva</span></span></div>`;const dn=isDone(d);return `<div class="row"><span class="chk ${dn?'on':''}" aria-label="${dn?'Leída':'No leída'}">${ic('check',18,2.6)}</span><span class="col"><span class="r1">${esc(e.title)}</span><span class="t13">${DIAS[d.getDay()]} ${d.getDate()} · Día ${e.day}</span></span></div>`};
 return `<div class="brand"><button class="ib" data-go="#/plan" aria-label="Volver" style="margin-left:-10px">${ic('chevl',22,2)}</button><h1 class="h1" style="flex:1">Plan ${y}</h1></div>
 <p class="t14" style="margin:0">Solo consulta · ${n} de 365 días leídos (${Math.round(n/365*100)} %)</p>
 <div class="chips" id="mchips" style="margin-top:10px">${MESES.map((m,i)=>`<button class="chip ${i+1===mo?'on':''}" data-go="#/plan/${y}/${i+1}">${cap(m.slice(0,3))}</button>`).join('')}</div>
 <div class="monthhead"><h2>${cap(MESES[mo-1])}</h2><span class="t14">${ed.filter(isDone).length} de ${ed.length}</span></div><p class="t14" style="margin:0 0 6px">${esc(PLAN.months[mo-1].theme)}</p>${md.map(row).join('')}<div style="height:16px"></div>`}

/* ---------- Biblia libre ---------- */
let BT=null;
const bkName=(b,c)=>{const n=BIBLE.books[b-1].n;return b===19&&c?'Salmo':n};
function adj(fr,dir){const B=BIBLE.books;let b=fr.b,c=fr.c+dir;if(c<1){b--;if(b<1)return null;c=B[b-1].c.length}else if(c>B[b-1].c.length){b++;if(b>B.length)return null;c=1}return {b,c}}
function vBiblia(){if(!BIBLE){loadBible().then(()=>{if(route().v==='biblia'&&!route().a)render()}).catch(()=>{});return `<div class="brand"><h1 class="h1" style="flex:1">Biblia</h1></div><p class="t14" style="margin-top:30vh;text-align:center">Cargando la Biblia…</p>`}
 const lr=ST.lastRead;const L=lr&&BIBLE.books[lr.b-1]?lr:{b:1,c:1};if(BT===null)BT=L.b>39?'N':'A';
 const list=BIBLE.books.map((bk,i)=>({bk,b:i+1})).filter(x=>BT==='N'?x.b>39:x.b<=39);
 return `<div class="brand"><h1 class="h1" style="flex:1">Biblia</h1><span class="t14">Reina-Valera 1960</span></div>
 <article class="today"><div class="kick">${lr?'Seguir leyendo':'Empieza a leer'}</div><h2 class="ref">${esc(bkName(L.b,1))} ${L.c}</h2>
  <div class="btnrow" style="margin-top:6px"><button class="prim" data-go="#/biblia/${L.b}/${L.c}">${ic('book',20)} Leer</button><button class="sec" data-go="#/biblia/${L.b}/${L.c}/escuchar">${ic('hp',20)} Escuchar</button></div></article>
 <div class="seg" style="margin-top:22px">${[['A','Antiguo Testamento'],['N','Nuevo Testamento']].map(([k,l])=>`<button class="${BT===k?'on':''}" data-a="bt" data-k="${k}">${l}</button>`).join('')}</div>
 <div style="margin-top:6px">${list.map(x=>`<button class="row" data-a="book" data-b="${x.b}"><span class="col"><span class="r1">${esc(x.bk.n)}</span><span class="t13">${x.bk.c.length} ${x.bk.c.length>1?'capítulos':'capítulo'}</span></span>${ic('chev',18)}</button>`).join('')}</div><div style="height:16px"></div>`}
function chapterGrid(b,cur){const bk=BIBLE.books[b-1];const n=bk.c.length;if(n===1){go(`#/biblia/${b}/1`);return}
 const s=sheet(`<h2 style="margin:4px 0 2px">${esc(bk.n)}</h2><p class="t14" style="margin:0 0 4px">Elige el capítulo</p><div class="cgrid">${Array.from({length:n},(_,i)=>`<button class="${i+1===cur?'on':''}" data-c="${i+1}">${i+1}</button>`).join('')}</div>`);
 s.onclick=e=>{const x=e.target.closest('[data-c]');if(!x)return;closeSheet();go(`#/biblia/${b}/${x.dataset.c}`)}}

/* ---------- Ajustes ---------- */
const RATES=[.75,.85,1,1.25,1.5];const fmtRate=r=>String(r).replace('.',',')+'×';
function vAjustes(){const s=ST.settings;const y=now().getFullYear();
 return `<div class="brand"><h1 class="h1" style="flex:1">Ajustes</h1></div>
 <span class="lbl">Tema</span><div class="seg">${[['auto','Automático'],['claro','Claro'],['sepia','Sepia'],['noche','Noche']].map(([k,l])=>`<button class="${s.theme===k?'on':''}" data-a="theme" data-k="${k}">${l}</button>`).join('')}</div>
 <span class="lbl">Tamaño de la letra</span><input type="range" id="fs" min="16" max="30" step="1" value="${s.fs}" aria-label="Tamaño de la letra">
 <p id="fsprev" style="font-family:Newsreader,serif;font-size:${s.fs}px;line-height:1.6;margin:4px 0 0;color:var(--text)">Lámpara es a mis pies tu palabra, y lumbrera a mi camino.</p>
 <span class="lbl">Lectura en voz alta</span>
 <div class="seg" role="group" aria-label="Velocidad">${RATES.map(r=>`<button class="${s.rate===r?'on':''}" data-a="rate" data-r="${r}">${fmtRate(r)}</button>`).join('')}</div>
 <button class="row" data-a="voices"><span class="col"><span class="r1">Voz</span><span class="t13">Usa las voces de tu teléfono</span></span><span class="t14" style="text-align:right;max-width:45%">${esc(voiceName())}</span>${ic('chev',18)}</button>
 <div class="row"><span class="col"><span class="r1">Mantener la pantalla encendida</span><span class="t13">Mientras escuchas. Evita que la voz se corte</span></span><button class="sw ${s.wake?'on':''}" data-a="wake" aria-label="Mantener la pantalla encendida" aria-pressed="${s.wake}"></button></div>
 <span class="lbl">Copia de seguridad</span>
 <button class="row" data-a="backup"><span class="col"><span class="r1">Guardar copia</span><span class="t13">Envíatela por WhatsApp o guárdala en Drive o Descargas. Última: ${ago(ST.lastBackup)}</span></span>${ic('dl',20)}</button>
 <button class="row" data-a="restore"><span class="col"><span class="r1">Recuperar copia</span><span class="t13">Elige el archivo progreso-adreus-….json</span></span>${ic('chev',18)}</button>
 <span class="lbl">App</span>
 ${standalone()?'':`<button class="row" data-a="install"><span class="col"><span class="r1">Instalar en el teléfono</span><span class="t13">Icono en la pantalla de inicio y uso sin conexión</span></span>${ic('chev',18)}</button>`}
 <button class="row" data-a="markall"><span class="col"><span class="r1">Marcar como leído hasta hoy</span><span class="t13">Si ya vas al día, marca de una vez desde el 1 de enero</span></span>${ic('chev',18)}</button>
 ${UNDO?`<button class="row" data-a="undo"><span class="col"><span class="r1" style="color:var(--acc)">Deshacer el último marcado</span><span class="t13">Vuelve a como estaba antes</span></span>${ic('chev',18)}</button>`:''}
 <button class="row" data-a="reset"><span class="col"><span class="r1">Borrar mi progreso de ${y}</span><span class="t13">Quita todas las marcas de «leída» de este año</span></span>${ic('chev',18)}</button>
 <div class="row"><span class="col"><span class="r1">Acerca de</span><span class="t13">Biblia Reina-Valera 1960 · Plan de lectura anual de la iglesia ADReus · Uso interno · Versión ${APPV}. Tus datos se guardan solo en este teléfono.</span></span></div>
 <div style="height:16px"></div>`}

/* ---------- acciones de vistas ---------- */
function bind(r,fresh){const V=$('#view');
 V.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
  if(k==='toggle'){const d=fromIso(a.dataset.d);const v=!isDone(d);setDone(d,v);if(v)toast('¡Lectura marcada como leída!');render()}
  if(k==='install')doInstall();
  if(k==='noinstall'){ST.dismissInstall=true;save();render()}
  if(k==='theme'){ST.settings.theme=a.dataset.k;save();applyTheme();render()}
  if(k==='rate'){ST.settings.rate=+a.dataset.r;save();render();sayTest()}
  if(k==='wake'){ST.settings.wake=!ST.settings.wake;save();render()}
  if(k==='voices')voiceSheet();
  if(k==='bt'){BT=a.dataset.k;render()}
  if(k==='book')chapterGrid(+a.dataset.b,0);
  if(k==='backup')doBackup();
  if(k==='restore')restorePick();
  if(k==='snooze'){ST.backupSnooze=Date.now();save();render()}
  if(k==='markall'){const t=now(),y=t.getFullYear();const todo=yearDays(y).filter(d=>d<=t&&!entry(d).leap&&!isDone(d));if(!todo.length){toast('Ya tienes todo marcado hasta hoy');return}
   const s=sheet(`<h2 style="margin:4px 0 6px">¿Marcar hasta hoy?</h2><p class="t15" style="margin:0">Se marcarán como leídos ${todo.length} ${todo.length>1?'días':'día'}, del 1 de enero al ${t.getDate()} de ${MESES[t.getMonth()]}. Podrás deshacerlo.</p><div class="btns"><button class="prim" id="ma">Marcar ${todo.length} ${todo.length>1?'días':'día'}</button><button class="sec on-fill" data-close2>Cancelar</button></div>`);
   s.querySelector('#ma').onclick=()=>{UNDO={y,keys:todo.map(dkey)};todo.forEach(d=>setDone(d,true));closeSheet();render();toast('¡Listo! '+todo.length+' días marcados')};s.querySelector('[data-close2]').onclick=closeSheet}
  if(k==='undo'&&UNDO){const u=UNDO;UNDO=null;u.keys.forEach(k2=>{delete (ST.done[u.y]||{})[k2]});save();render();toast('Marcado deshecho')}
  if(k==='reset'){const y=now().getFullYear();const s=sheet(`<h2 style="margin:4px 0 6px">¿Borrar tu progreso de ${y}?</h2><p class="t15" style="margin:0">Se quitarán ${Object.keys(ST.done[y]||{}).length} marcas. No se puede deshacer.</p><div class="btns"><button class="prim" id="rs">Borrar</button><button class="sec on-fill" data-close2>Cancelar</button></div>`);
   s.querySelector('#rs').onclick=()=>{delete ST.done[y];save();closeSheet();render();toast('Progreso borrado')};s.querySelector('[data-close2]').onclick=closeSheet}};
 const fs=$('#fs');if(fs)fs.oninput=()=>{ST.settings.fs=+fs.value;$('#fsprev').style.fontSize=fs.value+'px';applyTheme();save()};
 const ch=$('#mchips'),mc=$('#mchips .on');if(ch&&mc)ch.scrollLeft=Math.max(0,mc.offsetLeft-(ch.clientWidth-mc.offsetWidth)/2);
 if(fresh&&r.v==='plan'&&!r.a){const tr=$('.today-row');if(tr){const V=$('#view');V.scrollTop=Math.max(0,tr.getBoundingClientRect().top-V.getBoundingClientRect().top+V.scrollTop-V.clientHeight/2)}}}

/* ---------- voz ---------- */
const synth=window.speechSynthesis;let VOICES=[];
const vlang=v=>String(v.lang||'').replace('_','-');
const isEs=v=>/^es(-|$)/i.test(vlang(v))||/espa(ñ|n)ol|spanish/i.test(v.name);
let DN=null;try{DN={l:new Intl.DisplayNames(['es'],{type:'language'}),r:new Intl.DisplayNames(['es'],{type:'region'})}}catch(e){}
function langName(v){const L=vlang(v);if(!L)return 'Idioma sin indicar';const [l,r]=L.split('-');let n=l;try{n=DN?DN.l.of(l):l}catch(e){}let rn='';try{rn=r&&DN?DN.r.of(r.toUpperCase()):(r||'')}catch(e){rn=r||''}return cap(n)+(rn?' ('+rn+')':'')}
function loadVoices(){if(!synth)return;const seen=new Set();VOICES=synth.getVoices().filter(v=>{const k=v.voiceURI+'|'+v.name+'|'+v.lang;if(seen.has(k))return false;seen.add(k);return true});
 const rank=v=>isEs(v)?(vlang(v).toLowerCase()==='es-es'?0:1):2;
 VOICES.sort((a,b)=>rank(a)-rank(b)||langName(a).localeCompare(langName(b),'es')||(b.localService-a.localService)||a.name.localeCompare(b.name,'es'))}
if(synth){loadVoices();synth.onvoiceschanged=()=>{loadVoices();if(route().v==='ajustes')render()};setTimeout(loadVoices,800)}
const vid=v=>v.voiceURI||v.name;
const curVoice=()=>VOICES.find(v=>vid(v)===ST.settings.voice)||VOICES.find(isEs)||null;
const shortName=v=>cap(v.name.replace(/^(Google|Microsoft|Apple)\s*/,'').replace(/\s*\(.*?\)\s*$/,''))||v.name;
const voiceName=()=>{if(!synth)return 'No disponible';const v=curVoice();return v?shortName(v)+' · '+langName(v):'La del sistema'};
/* att 0: voz elegida · 1: voz del sistema · 2: voz del sistema a velocidad normal */
function utter(t,att){const u=new SpeechSynthesisUtterance(t);const v=att?null:curVoice();if(v){u.voice=v;u.lang=vlang(v)||'es-ES'}else u.lang='es-ES';u.rate=att>1?1:ST.settings.rate;return u}
/* En Android, hablar justo después de cancel() puede fallar: se espera un momento. */
function speakSoon(u,ok){const go=()=>{if(!ok())return;synth.speak(u);if(synth.paused)synth.resume()};if(synth.speaking||synth.pending){synth.cancel();setTimeout(go,150)}else go()}
function sayTest(){if(!synth||R.playing)return;const u=utter('Lámpara es a mis pies tu palabra.',0);u.onerror=ev=>{const er=ev.error||'';if(er==='interrupted'||er==='canceled')return;toast(`Esta voz no suena${er?` (${er})`:''}. Actualiza Chrome en la Play Store y vuelve a abrir la app`)};speakSoon(u,()=>!R.playing)}
function voiceSheet(showAll){if(!synth){toast('Este navegador no tiene voces');return}loadVoices();
 const es=VOICES.filter(isEs),ot=VOICES.filter(v=>!isEs(v));const cv=curVoice();const all=showAll||(cv&&!isEs(cv));
 const row=v=>`<button class="row" data-v="${esc(vid(v))}"><span class="col"><span class="r1">${esc(shortName(v))}</span><span class="t13">${esc(langName(v))}${v.localService?' · sin conexión':' · necesita internet'}</span></span>${cv===v?`<span style="color:var(--acc)">${ic('check',22,2.4)}</span>`:''}</button>`;
 const groups=list=>{let h='',last='';list.forEach(v=>{const g=langName(v);if(g!==last){h+=`<span class="lbl" style="margin:14px 0 2px">${esc(g)}</span>`;last=g}h+=row(v)});return h};
 const s=sheet(`<h2 style="margin:4px 0 4px">Voz</h2><p class="t14" style="margin:0 0 4px">${VOICES.length} voces instaladas en este teléfono. Toca una para elegirla y oírla.</p>
 <div class="voices" style="max-height:52vh">${es.length?groups(es):'<p class="t15">No hay voces en español. Instálalas como se explica abajo.</p>'}
 ${ot.length?(all?`<span class="lbl" style="margin-top:22px;color:var(--warn)">Otros idiomas · leerán el texto en español con su acento</span>${groups(ot)}`:`<button class="row" data-more><span class="col"><span class="r1">Mostrar otros idiomas (${ot.length})</span><span class="t13">Inglés, portugués… Leen el español con otro acento</span></span>${ic('chev',18)}</button>`):''}</div>
 <details style="margin-top:12px"><summary class="t14" style="cursor:pointer;font-weight:600;color:var(--ui);min-height:40px;display:flex;align-items:center">¿Echas de menos alguna voz?</summary><div class="t14" style="line-height:1.5">
 <p style="margin:6px 0"><b>Android:</b> el navegador muestra una voz por idioma, la que tengas elegida en el teléfono. Para cambiarla o añadir más: Ajustes › Accesibilidad (o Sistema) › Texto a voz › motor de Google › ⚙ › Instalar datos de voz › Español (España) › elige la voz. Luego cierra y abre la app.</p>
 <p style="margin:6px 0"><b>iPhone:</b> Ajustes › Accesibilidad › Contenido leído › Voces › Español. Descarga voces «Mejorada» o «Premium»; aparecerán aquí.</p></div></details>`);
 s.onclick=e=>{if(e.target.closest('[data-more]')){closeSheet();voiceSheet(true);return}const b=e.target.closest('[data-v]');if(!b)return;ST.settings.voice=b.dataset.v;R.safe=0;save();$$('[data-v]',s).forEach(x=>{const ck=x.querySelector('span[style*="--acc"]');if(ck)ck.remove()});b.insertAdjacentHTML('beforeend',`<span style="color:var(--acc)">${ic('check',22,2.4)}</span>`);sayTest();if(route().v==='ajustes'){const vr=$('[data-a="voices"] .t14');if(vr)vr.textContent=voiceName()}}}

/* ---------- Biblia ---------- */
let BIBLE=null;
async function loadBible(){if(BIBLE)return BIBLE;const r=await fetch('data/rvr1960.json');BIBLE=await r.json();return BIBLE}

/* ---------- Lector ---------- */
const R={gest:0,open:false,d:null,list:[],chs:[],i:0,playing:false,free:false,hid:false,prog:0,lastTouch:0,lastScroll:0,lastY:0,cd:0,tok:0,wake:null,timer:null};
function buildList(e){const B=BIBLE.books;const list=[],chs=[];
 e.ranges.forEach(rg=>{const bk=B[rg.book-1];for(let c=rg.from.c;c<=rg.to.c;c++){const ch=bk.c[c-1];if(!ch)continue;const v1=c===rg.from.c?rg.from.v:1;const v2=(c===rg.to.c&&rg.to.v)?Math.min(rg.to.v,ch.length):ch.length;
  chs.push({b:rg.book,name:bk.n,ab:bk.a,c,v1,v2,full:v1===1&&v2===ch.length,start:list.length});
  for(let v=v1;v<=v2;v++)list.push({b:rg.book,ab:bk.a,name:bk.n,c,v,t:ch[v-1],ci:chs.length-1})}});
 return {list,chs}}
async function openReader(d,autoplay,fr){const RD=$('#reader');const key=fr?`b${fr.b}-${fr.c}`:'d'+iso(d);
 if(!fr){const e0=entry(d);if(!e0||e0.leap){go('#/hoy');return}}
 if(R.open&&R.key===key){if(autoplay&&!R.playing)play();return}
 RD.classList.add('open');RD.innerHTML=`<p class="t14" style="padding-top:40vh;text-align:center">Abriendo la Biblia…</p>`;
 stop();R.open=true;R.key=key;R.d=d;R.fr=fr||null;R.free=false;R.hid=false;R.i=0;
 try{await loadBible()}catch(err){RD.innerHTML=`<div class="wrap" style="padding-top:30vh;text-align:center"><p class="t15">No se pudo abrir la Biblia. Comprueba la conexión la primera vez que abres la app.</p><button class="prim" onclick="location.hash='#/hoy'">Volver</button></div>`;return}
 if(R.key!==key)return;
 let e;if(fr){const B=BIBLE.books;fr.b=Math.min(Math.max(1,fr.b),B.length);fr.c=Math.min(Math.max(1,fr.c),B[fr.b-1].c.length);ST.lastRead={b:fr.b,c:fr.c};save();e={title:`${bkName(fr.b,1)} ${fr.c}`,ranges:[{book:fr.b,from:{c:fr.c,v:1},to:{c:fr.c,v:null}}]}}else e=entry(d);
 const {list,chs}=buildList(e);R.list=list;R.chs=chs;const dn=!fr&&isDone(d);const nx=fr&&adj(fr,1);
 let html='';chs.forEach((c,ci)=>{html+=`<h2 class="chh" data-ci="${ci}">${esc(c.b===19?'Salmo':c.name)} ${c.c}${c.full?'':`<small>Versículos ${c.v1}–${c.v2}</small>`}</h2><div>`;
  for(let k=c.start;k<list.length&&list[k].ci===ci;k++){const x=list[k];const lines=x.t.split('\n');
   html+=lines.length>1?`<span class="v" data-i="${k}">${lines.map((l,j)=>`<span class="poe">${j===0?`<sup>${x.v}</sup>`:''}${esc(l)}</span>`).join('')}</span>`:`<span class="v" data-i="${k}"><sup>${x.v}</sup>${esc(x.t)}</span> `}
  html+='</div>'});
 RD.innerHTML=`<div class="rd" id="rd"><div class="rtxt">${html}</div>
  <div class="endcard"><div class="in">${fr?`<p class="t14" style="margin:0 0 4px">Fin de ${esc(e.title)}</p>${nx?`<button class="prim" data-go="#/biblia/${nx.b}/${nx.c}">Siguiente: ${esc(bkName(nx.b,1))} ${nx.c} ${ic('chev',18,2)}</button>`:'<p class="t15" style="margin:8px 0">Has llegado al final de la Biblia.</p>'}<button class="sec" style="margin-top:8px" data-go="#/biblia">Libros de la Biblia</button>`:`<div style="color:var(--acc);display:flex;justify-content:center">${ic('sprout',40,1.6)}</div><p style="font-size:18px;font-weight:700;margin:8px 0 4px">Has llegado al final de la lectura</p><p class="t14" style="margin:0 0 16px">${esc(e.title)}</p>
  <button class="prim" id="mark">${dn?ic('check',20,2.4)+' Leída':'Marcar como leída'}</button><button class="sec" style="margin-top:8px" data-go="#/hoy">Volver a Hoy</button>`}</div></div></div>
 <div class="topb"><button class="ib" id="rclose" aria-label="Cerrar">${ic('close',22,2)}</button><span class="tt">${esc(e.title)}</span><button class="ib" id="raa" aria-label="Letra y tema">${ic('aa',22)}</button></div>
 <div class="ctr"><div class="pill"><button class="ch" id="pv" aria-label="Capítulo anterior">${ic('chevl',20,2)}</button><button class="lb" id="lb"></button><button class="ch" id="nx" aria-label="Capítulo siguiente">${ic('chev',20,2)}</button></div><button class="spd" id="spd" aria-label="Velocidad de la voz">${fmtRate(ST.settings.rate)}</button><button class="play" id="pp" aria-label="Escuchar">${ic('play',22)}</button></div>`;
 RD.className='reader open';const rd=$('#rd');R.lastY=0;
 rd.addEventListener('scroll',onScroll,{passive:true});
 ['pointerdown','wheel','touchstart','keydown'].forEach(ev=>RD.addEventListener(ev,()=>{R.lastTouch=Date.now();R.cd=0},{passive:true}));
 ['wheel','touchmove'].forEach(ev=>rd.addEventListener(ev,()=>{R.gest=Date.now()},{passive:true}));rd.addEventListener('keydown',e=>{if(/Arrow|Page|Home|End|Space/.test(e.key)||e.key===' ')R.gest=Date.now()});
 $('#rclose').onclick=()=>closeReader();$('#raa').onclick=aaSheet;
 $('#pp').onclick=()=>R.playing?pause():play();
 $('#spd').onclick=()=>{const i=RATES.indexOf(ST.settings.rate);ST.settings.rate=RATES[(i+1)%RATES.length];save();$('#spd').textContent=fmtRate(ST.settings.rate);if(R.playing){synth.cancel();speakCur()}};
 $('#lb').onclick=()=>{if(R.free&&R.playing)backToVoice();else chapterSheet()};
 $('#pv').onclick=()=>jumpCh(-1);$('#nx').onclick=()=>jumpCh(1);
 if($('#mark'))$('#mark').onclick=()=>{const v=!isDone(d);setDone(d,v);$('#mark').innerHTML=v?ic('check',20,2.4)+' Leída':'Marcar como leída';toast(v?'¡Lectura marcada como leída!':'Marca quitada')};
 rd.onclick=e=>{const v=e.target.closest('.v');if(!v)return;const i=+v.dataset.i;if(R.playing){R.i=i;synth.cancel();follow(true);speakCur()}else{R.i=i;mark();toast('Toca ▶ para escuchar desde aquí')}};
 paint();R.timer=setInterval(tick,250);if(autoplay)setTimeout(play,250)}
function closeReader(fromHash){const wasFree=!!R.fr;stop();R.key=null;R.open=false;clearInterval(R.timer);const RD=$('#reader');RD.className='reader';RD.innerHTML='';if(!fromHash){if(wasFree){go('#/biblia');return}const d=R.d;go(d&&iso(d)!==iso(now())?'#/hoy/'+iso(d):'#/hoy')}}
function viewCi(){const rd=$('#rd');if(!rd)return 0;const hs=$$('.chh',rd);let ci=0;const lim=rd.getBoundingClientRect().top+140;hs.forEach(h=>{if(h.getBoundingClientRect().top<lim)ci=+h.dataset.ci});return ci}
function jumpCh(dir){if(R.fr){const n=adj(R.fr,dir);if(n)go(`#/biblia/${n.b}/${n.c}`+(R.playing?'/escuchar':''));return}const ci=Math.max(0,Math.min(R.chs.length-1,viewCi()+dir));const h=$(`.chh[data-ci="${ci}"]`);if(!h)return;if(R.playing)R.free=true;R.prog=0;R.lastTouch=Date.now();$('#rd').scrollTo({top:h.offsetTop-70,behavior:smooth()});setTimeout(paint,400)}
const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function curEl(){return $(`.v[data-i="${R.i}"]`)}
function follow(sm=true,pulse=false){const el=curEl(),rd=$('#rd');if(!el||!rd)return;R.prog=Date.now();const top=el.getBoundingClientRect().top-rd.getBoundingClientRect().top+rd.scrollTop;rd.scrollTo({top:top-rd.clientHeight*.35,behavior:sm?smooth():'auto'});if(pulse){el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')}}
function mark(){$$('.v.now').forEach(e=>e.classList.remove('now'));const el=curEl();if(el&&(R.playing||R.i>0))el.classList.add('now')}
function onScroll(){const rd=$('#rd');const y=rd.scrollTop;const user=Date.now()-R.gest<1000;
 if(user){if(!R.free&&R.playing&&Math.abs(y-R.lastY)>8)R.free=true;if(y>R.lastY+6&&y>80)R.hid=true;else if(y<R.lastY-6)R.hid=false;R.lastScroll=Date.now();R.lastTouch=Date.now();R.cd=0}
 R.lastY=y;paint()}
function backToVoice(){R.free=false;R.cd=0;R.hid=false;follow(true,true);paint()}
function tick(){if(!R.open)return;if(!(R.free&&R.playing)){if(R.cd){R.cd=0;paint()}return}
 if($('#layer').innerHTML){R.lastTouch=Date.now();R.cd=0;paint();return}
 const el=curEl(),rd=$('#rd');if(!el||!rd)return;const rel=(el.getBoundingClientRect().top-rd.getBoundingClientRect().top)/rd.clientHeight;
 if(R.lastScroll&&Date.now()-R.lastScroll>1500&&rel>.2&&rel<.7){R.free=false;R.lastScroll=0;R.cd=0;follow(true);paint();return}
 const lim=30000,idle=Date.now()-R.lastTouch,warn=8000;if(idle>=lim){backToVoice();return}R.cd=idle>lim-warn?(idle-(lim-warn))/warn:0;paint()}
function paint(){const RD=$('#reader');if(!RD||!R.open)return;const ret=R.free&&R.playing;RD.classList.toggle('free',ret);RD.classList.toggle('hid',R.hid);
 const lb=$('#lb');if(!lb)return;const vci=viewCi();const vc=R.chs[vci];const x=R.list[R.i];
 let label,key;if(ret&&x){const el=curEl(),rd=$('#rd');const up=el&&el.getBoundingClientRect().top<rd.getBoundingClientRect().top+rd.clientHeight*.35;const same=x.ci===vci;
  const narrow=innerWidth<341;const txt=narrow?`Volver · ${x.c}:${x.v}`:same?`Volver a ${x.c}:${x.v}`:`Volver a ${x.ab} ${x.c}:${x.v}`;
  label=`<span class="in">${ic('hp',17,2)}${esc(txt)}${ic(up?'up':'down',16,2.2)}</span>`;key='r'+txt+up;lb.setAttribute('aria-label',`Volver al versículo que suena, ${x.name} ${x.c}, versículo ${x.v}`)}
 else{label=`<span class="in">${esc(vc.b===19?'Salmo':vc.name)} ${vc.c}</span>`;key='n'+vci;lb.setAttribute('aria-label',`${vc.name} ${vc.c}. Elegir capítulo de la lectura`)}
 if(lb.dataset.k!==key){lb.dataset.k=key;lb.innerHTML=label}
 if(R.fr){$('#pv').disabled=!adj(R.fr,-1);$('#nx').disabled=!adj(R.fr,1)}else{$('#pv').disabled=vci===0;$('#nx').disabled=vci===R.chs.length-1}
 const pill=$('.pill',RD);let cd=$('svg.cd',pill);if(ret&&R.cd>0){const w=pill.offsetWidth,L=2*(w-48)+Math.PI*48;if(!cd){pill.insertAdjacentHTML('beforeend',`<svg class="cd" viewBox="0 0 ${w} 48"><rect x="1" y="1" width="${w-2}" height="46" rx="23" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-dasharray="${L}" stroke-dashoffset="${L}"/></svg>`);cd=$('svg.cd',pill)}$('rect',cd).setAttribute('stroke-dashoffset',L*(1-R.cd))}else if(cd)cd.remove();
 const pp=$('#pp');const k2=R.playing?'p':'s';if(pp.dataset.k!==k2){pp.dataset.k=k2;pp.innerHTML=ic(R.playing?'pause':'play',22);pp.setAttribute('aria-label',R.playing?'Pausar':'Escuchar')}}
function chapterSheet(){if(R.fr){chapterGrid(R.fr.b,R.fr.c);return}if(R.chs.length<2)return;const vci=viewCi();const s=sheet(`<h2 style="margin:4px 0 8px">Capítulos de la lectura</h2>${R.chs.map((c,i)=>`<button class="row" data-ci="${i}"><span class="col"><span class="r1">${esc(c.name)} ${c.c}</span>${c.full?'':`<span class="t13">Versículos ${c.v1}–${c.v2}</span>`}</span>${i===vci?`<span style="color:var(--acc)">${ic('check',20,2.4)}</span>`:''}</button>`).join('')}`);
 s.onclick=e=>{const b=e.target.closest('[data-ci]');if(!b)return;closeSheet();const h=$(`.chh[data-ci="${b.dataset.ci}"]`);if(R.playing)R.free=true;R.prog=0;R.lastTouch=Date.now();$('#rd').scrollTo({top:h.offsetTop-70,behavior:smooth()});setTimeout(paint,400)}}
function aaSheet(){const s=ST.settings;const sh=sheet(`<h2 style="margin:4px 0 4px">Letra y tema</h2><span class="lbl">Tamaño</span><input type="range" id="fs2" min="16" max="30" step="1" value="${s.fs}" aria-label="Tamaño de la letra"><span class="lbl">Tema</span><div class="seg">${[['auto','Auto'],['claro','Claro'],['sepia','Sepia'],['noche','Noche']].map(([k,l])=>`<button class="${s.theme===k?'on':''}" data-k="${k}">${l}</button>`).join('')}</div><button class="row" data-voz style="margin-top:10px"><span class="col"><span class="r1">Voz</span><span class="t13">${esc(voiceName())}</span></span>${ic('chev',18)}</button><div style="height:8px"></div>`);
 sh.querySelector('[data-voz]').onclick=()=>{if(R.playing)pause();voiceSheet()};
 const f=sh.querySelector('#fs2');f.oninput=()=>{ST.settings.fs=+f.value;applyTheme();save()};
 sh.querySelector('.seg').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;ST.settings.theme=b.dataset.k;save();applyTheme();$$('.seg button',sh).forEach(x=>x.classList.toggle('on',x===b))}}
/* reproducción */
async function wakeOn(){try{if(ST.settings.wake&&'wakeLock' in navigator&&!R.wake)R.wake=await navigator.wakeLock.request('screen')}catch(e){}}
function wakeOff(){try{R.wake&&R.wake.release()}catch(e){}R.wake=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&R.playing)wakeOn()});
function play(){if(!synth){toast('Este navegador no puede leer en voz alta');return}if(!R.list.length)return;if(R.i>=R.list.length)R.i=0;R.playing=true;R.free=false;R.cd=0;wakeOn();follow(true);speakCur();paint()}
function pause(){R.playing=false;R.tok++;try{synth.cancel()}catch(e){}wakeOff();paint()}
function stop(){R.playing=false;R.tok++;try{synth&&synth.cancel()}catch(e){}wakeOff()}
function speakCur(){const x=R.list[R.i];if(!x){finish();return}const tok=++R.tok;const first=R.i===R.chs[x.ci].start;
 let txt=x.t.replace(/\n/g,' ');if(first)txt=`${x.name}, capítulo ${x.c}. `+txt;
 mark();sayVerse(txt,tok,R.safe||0)}
/* Lee un versículo. Si la voz falla o no arranca, reintenta con la voz del sistema y luego a velocidad normal. */
function sayVerse(txt,tok,att){const u=utter(txt,att);let started=false,settled=false;const live=()=>tok===R.tok&&R.playing;
 const fail=er=>{if(settled||!live())return;settled=true;try{synth.cancel()}catch(e){}
  if(att<2){setTimeout(()=>{if(live())sayVerse(txt,tok,att+1)},250);return}
  R.playing=false;wakeOff();paint();toast('Esta voz no suena'+(er?` (${er})`:'')+'. Actualiza Chrome en la Play Store y vuelve a abrir la app')};
 u.onstart=()=>{started=true;if(att)R.safe=att};
 u.onend=()=>{if(settled||!live())return;settled=true;R.i++;if(R.i>=R.list.length){finish();return}mark();if(!R.free)follow(true);paint();speakCur()};
 u.onerror=ev=>fail(ev.error||'');
 setTimeout(()=>{if(!started&&!synth.speaking)fail('sin respuesta')},6000);
 speakSoon(u,live)}
function finish(){if(R.fr){const n=adj(R.fr,1);if(n){toast(`Sigue: ${bkName(n.b,1)} ${n.c}`);go(`#/biblia/${n.b}/${n.c}/escuchar`);return}}R.playing=false;R.free=false;wakeOff();R.i=0;$$('.v.now').forEach(e=>e.classList.remove('now'));paint();const ec=$('.endcard');if(ec)ec.scrollIntoView({behavior:smooth(),block:'center'});toast('Lectura terminada')}

/* ---------- arranque ---------- */
async function boot(){applyTheme();
 try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist().catch(()=>{})})}}catch(e){}
 try{PLAN=await (await fetch('data/plan.json')).json()}catch(e){$('#view').innerHTML='<div class="wrap"><p class="t15" style="padding-top:30vh;text-align:center">No se pudo cargar el plan. Abre la app con conexión la primera vez.</p></div>';return}
 PLAN.days.forEach(d=>{BYMD[d.month+'-'+d.date]=d});render();
 let last=iso(now());setInterval(()=>{if(iso(now())!==last){last=iso(now());if(!R.open&&route().v!=='ajustes')render()}},60000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&iso(now())!==last){last=iso(now());if(!R.open)render()}});
 setTimeout(()=>{loadBible().catch(()=>{})},1500)}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
boot();
})();
