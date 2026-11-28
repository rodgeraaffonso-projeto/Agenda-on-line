/* ============================================================
   core.js — parte comum às 3 páginas (site, agendar e admin)
   Dados do negócio, banco (Supabase), horários livres e utilitários.
   ============================================================ */
const K='agenda_modelo_v1',$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const DAYS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=p=>+p?'R$ '+(+p).toFixed(2).replace('.',','):'Sem custo';
const tm=s=>{const[h,m]=s.split(':');return +h*60+ +m},ft=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fdate=s=>new Date(s+'T12:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'});
const wa=t=>{t=String(t).replace(/\D/g,'');return t.length<=11?'55'+t:t};
const igUrl=b=>{const u=String(b.ig||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//,'').replace(/^@/,'').replace(/[\/?].*$/,'');return u?'https://instagram.com/'+encodeURIComponent(u):''};
const mapUrl=b=>/^https?:\/\//.test(b.map||'')?b.map:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(b.addr);
const rotaUrl=b=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(b.addr);
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- ícones ---------- */
const IC={
wa:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.5z"/></svg>',
ig:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
pin:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
map:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
route:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 21 3l-8 18-2-8z"/></svg>',
clock:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
cal:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
arrow:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
back:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
img:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 9"/></svg>'};

/* ---------- imagens ---------- */
const imgSrc=v=>v==='demo'?'':(/^data:image\//.test(v||'')||/^img\//.test(v||'')?v:'');
const pic=b=>b.photo==='demo'?'img/hero.jpg':imgSrc(b.photo);
const mpic=b=>b.mapimg==='demo'?'img/mapa.jpg':imgSrc(b.mapimg);
/* comprime a foto enviada (mantém o banco leve) */
function comprimir(file,max=1100,q=.78){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',q))};i.onerror=()=>no(new Error('Não foi possível ler essa imagem.'));i.src=URL.createObjectURL(file)})}

/* ---------- modelos de nicho ---------- */
const GAL_DEMO=()=>[
 {id:'g1',src:'img/galeria-1.jpg',cap:'Degradê baixo com topete texturizado',cat:'Corte'},
 {id:'g2',src:'img/galeria-2.jpg',cap:'Degradê alto com barba cheia alinhada',cat:'Corte + Barba'},
 {id:'g3',src:'img/galeria-3.jpg',cap:'Acabamento de barba com pente e máquina',cat:'Barba'}];
function mk(name,tag,a,item,btn,sv,o,c){return{biz:{name,tag,about:'Atendimento personalizado, ambiente acolhedor e profissionais experientes. Escolha o horário que preferir e venha com tudo organizado.',addr:'R. Ewaldo Jungton, 221 - Serra Alta, São Bento do Sul - SC, 89292-115',tel:'5547999105223',ig:'seu.perfil',map:'https://maps.app.goo.gl/TJgPVKxsFk8wHkS1A',mapimg:'demo',photo:'',a,pin:'1234',item,btn},services:sv.map((s,i)=>({id:'s'+i,n:s[0],d:s[1],p:s[2]})),hours:[0,1,2,3,4,5,6].map(i=>({on:i!=0,o,c:i==6?'17:00':c})),step:30,off:[],blk:[],blkW:[],bk:[],gallery:[]}}
const PRESETS={
barbearia:()=>{const d=mk('Barbearia Navalha','Corte, barba e tempo para você.','#c9a45c','Serviço','Agendar horário',[['Corte masculino',45,45],['Barba',30,35],['Corte + Barba',75,70],['Sobrancelha',15,15]],'09:00','19:00');d.biz.photo='demo';d.gallery=GAL_DEMO();return d},
salao:()=>mk('Studio Bella Hair','Cabelo bem cuidado, do jeito que você imagina.','#d4849b','Serviço','Agendar horário',[['Corte feminino',60,90],['Escova',45,60],['Coloração',120,180],['Hidratação',60,95]],'09:00','19:00'),
manicure:()=>mk('Ateliê das Unhas','Mãos e pés com cuidado e capricho.','#d98fb0','Serviço','Agendar horário',[['Manicure',45,35],['Pedicure',60,40],['Mão + Pé',100,70],['Unhas em gel',90,120]],'09:00','18:00'),
restaurante:()=>mk('Restaurante Sabor & Arte','Reserve sua mesa e aproveite sem espera.','#d9823b','Mesa','Reservar mesa',[['Mesa para 2 pessoas',90,0],['Mesa para 4 pessoas',120,0],['Mesa para 6 pessoas',120,0],['Salão privativo',180,0]],'11:00','23:00')};
const SEED=()=>[{id:3,n:'Carlos M.',s:5,c:'Atendimento excelente e ambiente muito agradável. Pontualidade total, já virei cliente fixo.',d:'2026-11-18',on:true,r:'Obrigado, Carlos! Esperamos você de novo.'},{id:2,n:'Fernanda S.',s:5,c:'Agendei em poucos cliques e fui atendida na hora marcada. Super recomendo!',d:'2026-11-12',on:true,r:''},{id:1,n:'Rafael T.',s:4,c:'Ótimo serviço e preço justo. Voltarei com certeza.',d:'2026-11-05',on:true,r:''}];
const PN={barbearia:['Rafael','Diego'],salao:['Camila','Bruna'],manicure:['Aline','Juliana'],restaurante:[]};
for(const k in PN){const f=PRESETS[k];PRESETS[k]=()=>{const d=f();d.pros=PN[k].map((n,i)=>({id:'p'+i,n}));d.rev=SEED();d.revMod=false;return d}}

function load(){try{const d=JSON.parse(localStorage.getItem(K));if(d&&d.biz){d.biz={...PRESETS.barbearia().biz,...d.biz};if(!d.pros)d.pros=PRESETS.barbearia().pros;if(!d.blk)d.blk=[];if(!d.blkW)d.blkW=[];if(!d.rev){d.rev=SEED();d.revMod=false}
if(!d.gallery)d.gallery=d.biz.name==='Barbearia Navalha'?GAL_DEMO():[];
if(!d.biz.photo&&d.biz.name==='Barbearia Navalha')d.biz.photo='demo';
if(['Rua Exemplo, 123 - Centro','Av. Paulista, 1000 - Bela Vista, São Paulo - SP'].includes(d.biz.addr)){const n=PRESETS.barbearia().biz;Object.assign(d.biz,{addr:n.addr,map:n.map,mapimg:'demo'});if(d.biz.tel==='5500900000000')d.biz.tel=n.tel}return d}}catch(e){}return PRESETS.barbearia()}

/* ---------- banco (Supabase) ---------- */
const CFG=window.AGENDA_CFG||{},SLUG=new URLSearchParams(location.search).get('n')||CFG.slug||'',ON=!!(CFG.url&&CFG.key&&SLUG),SB=(CFG.url||'').replace(/\/$/,'');
let NID='',OWNER='',READY=!ON,ERR='',AU=null,pt,auth=false;
try{AU=JSON.parse(localStorage.getItem('sb_au'))}catch(e){}
function out(){AU=null;auth=false;try{localStorage.removeItem('sb_au')}catch(e){}}
async function tk(){let U=AU;if(U&&U.expires_at*1000-Date.now()<60000){try{const j=await fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:U.refresh_token})}).then(r=>r.json());if(j.access_token){U=AU=j;localStorage.setItem('sb_au',JSON.stringify(j))}else{out();U=null}}catch(e){}}return U?U.access_token:CFG.key}
async function rq(path,o={},a=false){const r=await fetch(SB+path,{method:o.m||'GET',headers:{apikey:CFG.key,'Content-Type':'application/json',Authorization:'Bearer '+(a?await tk():CFG.key),...(o.h||{})},body:o.b?JSON.stringify(o.b):undefined});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description))||'Erro '+r.status);return j}
function flash(m){let e=$('#fl');if(!e){e=document.createElement('div');e.id='fl';document.body.appendChild(e)}e.textContent=m;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),1600)}
function applyCfg(c){const b=PRESETS.barbearia();c=c||{};D={...b,...c,biz:{...b.biz,...(c.biz||{}),pin:''},bk:[],rev:[]};if(!c.gallery&&D.biz.name!=='Barbearia Navalha')D.gallery=[]}
async function loadPub(){const a=new Date();a.setDate(a.getDate()+120);const[oc,rv]=await Promise.all([rq('/rest/v1/rpc/horarios_ocupados',{m:'POST',b:{p_negocio:NID,p_de:iso(new Date()),p_ate:iso(a)}}),rq(`/rest/v1/avaliacoes?negocio_id=eq.${NID}&publicada=eq.true&select=id,nome,nota,comentario,resposta,created_at&order=created_at.desc&limit=100`)]);
D.bk=oc.map(o=>({id:0,date:o.data,time:o.hora,d:o.duracao,pro:o.pro_id||''}));D.rev=rv.map(r=>({id:r.id,n:r.nome,s:r.nota,c:r.comentario||'',d:r.created_at.slice(0,10),on:true,p:false,r:r.resposta||''}))}
async function loadOwn(){const[ag,av]=await Promise.all([rq(`/rest/v1/agendamentos?negocio_id=eq.${NID}&data=gte.${iso(new Date())}&select=*&order=data,hora`,{},true),rq(`/rest/v1/avaliacoes?negocio_id=eq.${NID}&select=*&order=created_at.desc`,{},true)]);
D.bk=ag.map(a=>({id:a.id,date:a.data,time:a.hora,d:a.duracao,sv:a.servico,p:a.preco,pro:a.pro_id||'',pn:a.pro_nome||'',n:a.nome,t:a.telefone}));D.rev=av.map(r=>({id:r.id,n:r.nome,s:r.nota,c:r.comentario||'',d:r.created_at.slice(0,10),on:r.publicada,p:r.pendente,r:r.resposta||''}))}
/* boot(true) = painel ADM (tenta entrar como dono); boot() = páginas públicas */
async function boot(admin){try{const n=await rq(`/rest/v1/negocios?slug=eq.${encodeURIComponent(SLUG)}&select=id,owner,config`);if(!n.length)throw new Error('Estabelecimento não encontrado. Confira o endereço do site.');NID=n[0].id;OWNER=n[0].owner;applyCfg(n[0].config);await loadPub();if(admin){if(AU&&AU.user&&AU.user.id==OWNER){auth=true;await loadOwn()}else if(AU)out()}}catch(e){ERR=e.message||'Sem conexão. Tente novamente.'}READY=true;R()}
function save(){if(ON){if(auth){clearTimeout(pt);pt=setTimeout(async()=>{try{const{bk,rev,...c}=D;c.biz={...c.biz,pin:''};await rq(`/rest/v1/negocios?id=eq.${NID}`,{m:'PATCH',b:{config:c},h:{Prefer:'return=minimal'}},true);flash('Salvo ✓')}catch(e){alert('Não foi possível salvar: '+e.message)}},700)}return}try{localStorage.setItem(K,JSON.stringify(D))}catch(e){flash('Sem espaço para salvar — use fotos menores')}}
let D=load();
function theme(){document.documentElement.style.setProperty('--a',D.biz.a);document.title=D.biz.name+(document.body.dataset.t?' · '+document.body.dataset.t:'')}

/* ---------- horários ---------- */
/* horários bloqueados pelo dono: D.blk = ['AAAA-MM-DD|HH:MM'] (só aquela data) e D.blkW = ['dia|HH:MM'] (toda semana; dia 0=Dom..6=Sáb). Cada bloqueio ocupa um intervalo igual ao "intervalo entre horários". */
const blq=(ds,t,d)=>{const w=String(new Date(ds+'T12:00').getDay());return[...(D.blk||[]),...(D.blkW||[])].some(x=>{const[k,h]=x.split('|');if(k!=ds&&k!=w)return false;const b=tm(h);return t<b+D.step&&b<t+d})};
const free=(ds,t,d,p)=>!D.bk.some(b=>b.date==ds&&(b.pro||'')==p&&t<tm(b.time)+b.d&&tm(b.time)<t+d);
function slots(ds,sv,pro){const pl=D.pros.length?(pro&&pro!='*'?[pro]:D.pros.map(x=>x.id)):[''];const h=D.hours[new Date(ds+'T12:00').getDay()];if(!h.on||D.off.includes(ds))return[];const r=[],n=new Date(),td=iso(n)==ds?n.getHours()*60+n.getMinutes():-1;
for(let t=tm(h.o);t+sv.d<=tm(h.c);t+=D.step){if(t<=td)continue;if(blq(ds,t,sv.d))continue;if(!pl.some(p=>free(ds,t,sv.d,p)))continue;r.push(ft(t))}return r}
/* "Aberto agora" calculado pelos horários do painel */
function aberto(){const n=new Date(),h=D.hours[n.getDay()],m=n.getHours()*60+n.getMinutes(),td=iso(n);
if(h.on&&!D.off.includes(td)&&m>=tm(h.o)&&m<tm(h.c))return{on:true,txt:'Aberto agora · fecha às '+h.c};
for(let i=0;i<8;i++){const d=new Date(n);d.setDate(d.getDate()+i);const x=D.hours[d.getDay()];if(!x.on||D.off.includes(iso(d)))continue;if(i==0&&m>=tm(x.o)&&m>=tm(x.c))continue;if(i==0&&m>=tm(x.o))continue;
return{on:false,txt:'Fechado · abre '+(i==0?'hoje':i==1?'amanhã':DAYS[d.getDay()].toLowerCase())+' às '+x.o}}return{on:false,txt:'Fechado no momento'}}

/* ---------- avaliações (usadas no site) ---------- */
const stars=n=>`<span class="st" role="img" aria-label="${n} de 5 estrelas">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;
const d8=d=>d.split('-').reverse().join('/');
const notaMedia=()=>{const L=D.rev.filter(r=>r.on);return L.length?L.reduce((s,r)=>s+r.s,0)/L.length:0};

/* perfil lembrado só para preencher nome e WhatsApp mais rápido */
const lj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
let PF=lj('cli_perfil',{n:'',t:''});
function lembrar(n,t){PF={n,t};try{localStorage.setItem('cli_perfil',JSON.stringify(PF))}catch(e){}}

/* mensagem enviada ao dono pelo WhatsApp */
function wlink(k){return 'https://wa.me/'+wa(D.biz.tel)+'?text='+encodeURIComponent('Olá! Fiz um agendamento pelo site:\n'+k.sv+(k.pn?' com '+k.pn:'')+'\n'+fdate(k.date)+' às '+k.time+'\nNome: '+k.n+'\nWhatsApp: '+k.t)}
const dt=(ds,m)=>ds.replace(/-/g,'')+'T'+ft(m).replace(':','')+'00';
function gcal(k){const b=D.biz,s=tm(k.time);return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(k.sv+' - '+b.name)+'&dates='+dt(k.date,s)+'/'+dt(k.date,s+k.d)+'&location='+encodeURIComponent(b.addr)}
function ics(k){const b=D.biz,s=tm(k.time),t=['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:'+k.id+'@agenda','DTSTAMP:'+dt(iso(new Date()),0),'DTSTART:'+dt(k.date,s),'DTEND:'+dt(k.date,s+k.d),'SUMMARY:'+k.sv+' - '+b.name,'LOCATION:'+b.addr.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='agendamento.ics';a.click()}

if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
