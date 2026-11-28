/* admin.js — painel do dono (ADM). Depende de core.js */
document.body.dataset.t='Painel ADM';
let tab='ag',fd='',rm=null;

function R(){theme();const app=$('#app');
 if(!READY){app.innerHTML='<div class="carr">Carregando…</div>';return}
 if(ERR){app.innerHTML=`<main class="wrap login" style="text-align:center"><h1>Ops!</h1><p class="m" style="margin:10px 0 20px">${esc(ERR)}</p><button class="btn" onclick="location.reload()">Tentar de novo</button></main>`;return}
 app.innerHTML=auth?adm():login();const a=$('.tabs .on');if(a)a.parentElement.scrollLeft=Math.max(0,a.offsetLeft-18)}

/* ---------- entrada ---------- */
function login(){return ON?loginOn():loginPin()}
const loginTopo=t=>`<span class="kick" style="color:var(--a);font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:700">Painel ADM</span><h1 style="margin-top:4px">${esc(D.biz.name)}</h1><p class="m" style="margin:8px 0 20px">${t}</p>`;
function loginOn(){return `<main class="wrap login">${loginTopo('Entre com o e-mail e a senha do estabelecimento.')}<label>E-mail</label><input id="em" type="email" autocomplete="username"><label>Senha</label><input id="pw" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')entrar()"><button class="btn" onclick="entrar()">Entrar</button></main>`}
function loginPin(){return `<main class="wrap login">${loginTopo('Digite seu PIN para gerenciar agenda, preços, fotos e textos. PIN inicial: 1234.')}<input id="pin" type="password" inputmode="numeric" placeholder="PIN" onkeydown="if(event.key=='Enter')pinOk()"><button class="btn" onclick="pinOk()">Entrar</button></main>`}
function pinOk(){if($('#pin').value==D.biz.pin){auth=true;R()}else{alert('PIN incorreto.')}}
async function entrar(){const email=$('#em').value.trim(),password=$('#pw').value;try{const j=await fetch(SB+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({email,password})}).then(r=>r.json());if(!j.access_token)throw new Error('E-mail ou senha incorretos.');if(!j.user||j.user.id!=OWNER)throw new Error('Esta conta não é a dona deste estabelecimento.');AU=j;localStorage.setItem('sb_au',JSON.stringify(j));auth=true;await loadOwn();R()}catch(e){alert(e.message)}}
function sair(){out();R();if(ON)loadPub().catch(()=>{})}

/* ---------- painel ---------- */
function set(p,v){const k=p.split('.');let o=D;while(k.length>1)o=o[k.shift()];o[k[0]]=v;if(ON&&p.startsWith('rev.'))rsync(+p.split('.')[1]);else save();theme()}
function adm(){const T={ag:'Agenda',sv:'Serviços',hr:'Horários',gal:'Galeria',tx:'Textos e visual',rv:'Avaliações'+(D.rev.some(r=>r.p)?' ('+D.rev.filter(r=>r.p).length+')':'')};
 return `<main class="wrap" style="padding-top:20px"><div class="topo"><div><span class="kick">Painel ADM</span><h1 style="font-size:24px">${esc(D.biz.name)}</h1></div><div style="display:flex;gap:8px"><a class="btn g s" href="index.html" target="_blank" rel="noopener">Ver site</a><button class="btn g s" onclick="sair()">Sair</button></div></div><div class="tabs">${Object.entries(T).map(([k,v])=>`<button class="${tab==k?'on':''}" onclick="tab='${k}';R()">${v}</button>`).join('')}</div>${{ag:tAg,sv:tSv,hr:tHr,gal:tGal,tx:tTx,rv:tRv}[tab]()}</main><div id="rmr">${rm?rmBox():''}</div>`}

function wk(up){let m=1,c=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()+i);const ds=iso(d),n=up.filter(b=>b.date==ds).length;m=Math.max(m,n);c.push([ds,n,DAYS[d.getDay()].slice(0,3),d.getDate()])}
 return `<div class="box" style="margin-top:12px"><div class="wk">${c.map(([ds,n,a,dn])=>`<button class="${fd==ds?'on':''}" onclick="fd=fd=='${ds}'?'':'${ds}';R()"><i style="height:${6+n/m*54}px"></i><b>${n}</b><span class="m">${a} ${dn}</span></button>`).join('')}</div><p class="m" style="margin-top:8px">Toque em um dia para ver só os agendamentos dele.</p></div>`}
function tAg(){const td=iso(new Date()),up=D.bk.filter(b=>b.date>=td).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 let h=`<div class="stats"><div class="box"><b>${up.filter(b=>b.date==td).length}</b><span class="m">hoje</span></div><div class="box"><b>${up.length}</b><span class="m">próximos</span></div><div class="box"><b>${money(up.reduce((s,b)=>s+(+b.p||0),0))}</b><span class="m">previsto</span></div></div>`;
 h+=(ON?'<button class="btn g s" style="margin-top:12px" onclick="loadOwn().then(R).catch(e=>alert(e.message))">Atualizar agenda</button>':'')+wk(up);const ls=fd?up.filter(b=>b.date==fd):up;if(!ls.length)return h+`<div class="box m">${fd?'Nenhum agendamento neste dia.':'Nenhum agendamento ainda. Quando um cliente confirmar, ele aparece aqui.'}</div>`;
 return h+ls.map(b=>`<div class="box"><div class="ag"><div><b>${esc(fdate(b.date))} às ${b.time}</b><p>${esc(b.n)} · ${esc(b.sv)}${b.pn?' · '+esc(b.pn):''}</p></div><div><a class="btn g s" href="https://wa.me/${wa(b.t)}" target="_blank" rel="noopener">WhatsApp</a> <button class="btn g s" onclick="remarcar(${b.id})">Remarcar</button> <button class="btn g s" onclick="cancel(${b.id})">Cancelar</button></div></div></div>`).join('')}
async function cancel(id){if(!confirm('Cancelar este agendamento?'))return;if(ON){try{await rq(`/rest/v1/agendamentos?id=eq.${id}`,{m:'DELETE'},true)}catch(e){return alert('Erro ao cancelar: '+e.message)}}D.bk=D.bk.filter(b=>b.id!=id);ON||save();R()}


/* ---------- remarcar agendamento (só horários livres) ---------- */
const bkOf=id=>D.bk.find(b=>b.id==id);
/* horários livres para ESTE agendamento: respeita expediente, dias bloqueados, duração e o mesmo profissional, ignorando ele mesmo */
function rmSlots(b,ds){const h=D.hours[new Date(ds+'T12:00').getDay()];if(!h||!h.on||D.off.includes(ds))return[];
 const n=new Date(),td=iso(n)==ds?n.getHours()*60+n.getMinutes():-1,pr=b.pro||'',r=[];
 for(let t=tm(h.o);t+b.d<=tm(h.c);t+=D.step){if(t<=td)continue;if(blq(ds,t,b.d))continue;
  if(D.bk.some(o=>o.id!=b.id&&o.date==ds&&(o.pro||'')==pr&&t<tm(o.time)+o.d&&tm(o.time)<t+b.d))continue;r.push(ft(t))}
 return r}
function remarcar(id){const b=bkOf(id);if(!b)return;const bd=new Date(b.date+'T12:00'),n=new Date();
 rm={id,date:'',time:'',ok:false,cm:Math.max(0,Math.min(4,(bd.getFullYear()-n.getFullYear())*12+bd.getMonth()-n.getMonth()))};
 document.body.style.overflow='hidden';rmR()}
function rmFecha(){rm=null;document.body.style.overflow='';R()}
function rmR(){const e=$('#rmr');if(!e)return;const o=e.querySelector('.rm'),y=o?o.scrollTop:0;e.innerHTML=rm?rmBox():'';const q=e.querySelector('.rm');if(q)q.scrollTop=y}
function rmMes(d){rm.cm+=d;rmR()}
function rmDia(ds){rm.date=ds;rm.time='';rmR();const l=$('.rm-sl');if(l)l.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'nearest'})}
function rmHora(t){rm.time=t;rmR()}
function rmCal(b){const base=new Date();base.setDate(1);base.setMonth(base.getMonth()+rm.cm);const ano=base.getFullYear(),mes=base.getMonth(),n=new Date(ano,mes+1,0).getDate(),ini=new Date(ano,mes,1).getDay(),td=iso(new Date()),lim=new Date();lim.setDate(lim.getDate()+120);
 let c='<span></span>'.repeat(ini);
 for(let d=1;d<=n;d++){const dd=new Date(ano,mes,d),ds=iso(dd),ok=ds>=td&&dd<=lim&&rmSlots(b,ds).length>0;c+=`<button class="rm-d ${ok?'av':''} ${ds==rm.date?'on':''} ${ds==b.date?'at':''}" ${ok?'':'disabled'} onclick="rmDia('${ds}')" aria-label="${esc(fdate(ds))}">${d}</button>`}
 const nm=base.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
 return `<div class="rm-h"><button class="btn g s" onclick="rmMes(-1)" ${rm.cm<=0?'disabled':''} aria-label="Mês anterior">${IC.back}</button><b>${nm.charAt(0).toUpperCase()+nm.slice(1)}</b><button class="btn g s" onclick="rmMes(1)" ${rm.cm>=4?'disabled':''} aria-label="Próximo mês">${IC.arrow}</button></div><div class="rm-g">${DAYS.map(x=>`<span class="m">${x[0]}</span>`).join('')}${c}</div>`}
function rmBox(){const b=bkOf(rm.id);if(!b){rm=null;document.body.style.overflow='';return''}
 const bg=h=>`<div class="rm-bg" onclick="if(event.target==this)rmFecha()"><div class="rm" role="dialog" aria-modal="true" aria-label="Remarcar agendamento">${h}</div></div>`;
 if(rm.ok){const msg='Olá, '+String(b.n).split(' ')[0]+'! Seu agendamento ('+b.sv+(b.pn?' com '+b.pn:'')+') foi remarcado para '+fdate(b.date)+' às '+b.time+'. Qualquer dúvida é só falar!';
  return bg(`<h2>Remarcado ✓</h2><p style="margin:10px 0 16px"><b>${esc(b.n)}</b><br>${esc(fdate(b.date))} às ${b.time}</p><div class="rm-ac"><a class="btn" href="https://wa.me/${wa(b.t)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${IC.wa}Avisar o cliente no WhatsApp</a><button class="btn g" onclick="rmFecha()">Fechar</button></div>`)}
 if(rm.time&&!rmSlots(b,rm.date).includes(rm.time))rm.time='';
 const L=rm.date?rmSlots(b,rm.date):[];
 return bg(`<div class="ag"><h2>Remarcar</h2><button class="btn g s" onclick="rmFecha()" aria-label="Fechar">✕</button></div><p style="margin-top:8px"><b>${esc(b.n)}</b> · ${esc(b.sv)}${b.pn?' · '+esc(b.pn):''} <span class="m">(${b.d} min)</span></p><p class="m">Marcado para ${esc(fdate(b.date))} às ${b.time}</p><p class="m" style="margin:14px 0 4px">1. Escolha a nova data (só dias com horário livre).</p>${rmCal(b)}${rm.date?`<p class="m" style="margin:14px 0 0">2. Horários livres em ${esc(fdate(rm.date))}</p><div class="rm-sl">${L.map(t=>`<button class="rm-t ${rm.time==t?'on':''}" onclick="rmHora('${t}')">${t}</button>`).join('')}</div>`:''}<button class="btn" id="rmok" style="margin-top:16px" ${rm.time?'':'disabled'} onclick="rmOk()">${rm.time?'Confirmar: '+d8(rm.date).slice(0,5)+' às '+rm.time:'Escolha data e horário'}</button>`)}
async function rmOk(){const b=bkOf(rm.id);if(!b||!rm.date||!rm.time)return;
 if(!rmSlots(b,rm.date).includes(rm.time)){flash('Esse horário não está mais livre.');rm.time='';return rmR()}
 const bt=$('#rmok');if(bt){bt.disabled=true;bt.textContent='Salvando…'}
 if(ON){try{await rq('/rest/v1/rpc/remarcar_agendamento',{m:'POST',b:{p_id:b.id,p_data:rm.date,p_hora:rm.time}},true)}
  catch(e){const m=e.message||'';
   if(/ocupado/.test(m)){flash('Esse horário acabou de ser ocupado. Escolha outro.');rm.time='';try{await loadOwn()}catch(_){}}
   else if(/find the function|remarcar_agendamento/.test(m))alert('Falta atualizar o banco: rode o arquivo supabase.sql atualizado no SQL Editor do Supabase (uma vez) e tente de novo.');
   else alert('Não foi possível remarcar: '+m);
   return rmR()}}
 b.date=rm.date;b.time=rm.time;ON||save();rm.ok=true;fd='';rmR();flash('Remarcado ✓')}
addEventListener('keydown',e=>{if(e.key=='Escape'&&rm)rmFecha()});


/* ---------- bloquear horários específicos (aba Horários) ---------- */
let bs='d',bdd=iso(new Date()),bwd=new Date().getDay();
const grade=dow=>{const h=D.hours[dow],r=[];if(!h||!h.on)return r;for(let t=tm(h.o);t+D.step<=tm(h.c);t+=D.step)r.push(ft(t));return r};
function blkT(k,v){const a=D[k],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);a.sort();save();R()}
function blkBox(){const w=bs=='w',dow=w?bwd:new Date(bdd+'T12:00').getDay(),td=iso(new Date()),n=new Date(),ag0=n.getHours()*60+n.getMinutes(),
 fechado=!D.hours[dow].on||(!w&&D.off.includes(bdd)),L=fechado?[]:grade(dow);
 const cel=t=>{const m=tm(t);
  if(w){const v=bwd+'|'+t;return `<button class="bl-t ${D.blkW.includes(v)?'off':''}" onclick="blkT('blkW','${v}')">${t}</button>`}
  const v=bdd+'|'+t,sem=D.blkW.includes(dow+'|'+t),on=D.blk.includes(v),ag=D.bk.find(b=>b.date==bdd&&tm(b.time)<m+D.step&&m<tm(b.time)+b.d);
  if(ag)return `<button class="bl-t ag" disabled title="${esc(ag.n)}">${t}<small>${esc(String(ag.n).split(' ')[0])}</small></button>`;
  if(sem)return `<button class="bl-t off" disabled title="Bloqueado toda semana">${t}<small>toda semana</small></button>`;
  if(bdd==td&&m<=ag0&&!on)return `<button class="bl-t" disabled style="opacity:.35">${t}</button>`;
  return `<button class="bl-t ${on?'off':''}" onclick="blkT('blk','${v}')">${t}</button>`};
 const ch=[...D.blkW.map(x=>['blkW',x,DAYS[+x.split('|')[0]]+' (toda semana) '+x.split('|')[1]]),...D.blk.filter(x=>x.slice(0,10)>=td).map(x=>['blk',x,d8(x.slice(0,10)).slice(0,5)+' às '+x.split('|')[1]])];
 return `<div class="box"><b>Bloquear horários</b><p class="m" style="margin:4px 0 0">Toque no horário que você quer bloquear. Os outros continuam livres para o cliente. Horários já agendados aparecem tracejados.</p>
 <div class="bl-sc"><button class="${w?'':'on'}" onclick="bs='d';R()">Uma data</button><button class="${w?'on':''}" onclick="bs='w';R()">Toda semana</button></div>
 ${w?`<div class="bl-sc">${[1,2,3,4,5,6,0].map(i=>`<button class="${bwd==i?'on':''}" onclick="bwd=${i};R()">${DAYS[i].slice(0,3)}</button>`).join('')}</div>`:`<input type="date" value="${bdd}" min="${td}" onchange="bdd=this.value||bdd;R()"><p class="m" style="margin:-6px 0 8px">${esc(cap1d(fdate(bdd)))}</p>`}
 ${L.length?`<div class="bl-g">${L.map(cel).join('')}</div>`:`<p class="m">${w?'Dia fechado no expediente.':'Estabelecimento fechado neste dia.'}</p>`}
 ${ch.length?`<p class="m" style="margin:14px 0 6px">Bloqueios ativos (toque para remover):</p><div class="bl-ch">${ch.map(([k,v,t])=>`<button onclick="blkT('${k}','${v}')">${esc(t)} ✕</button>`).join('')}</div>`:''}</div>`}
const cap1d=t=>t.charAt(0).toUpperCase()+t.slice(1);

function tSv(){return D.services.map((s,i)=>`<div class="box"><label>Nome</label><input value="${esc(s.n)}" onchange="set('services.${i}.n',this.value)"><div class="row" style="grid-template-columns:1fr 1fr 44px"><div><label>Duração (min)</label><input type="number" min="5" step="5" value="${s.d}" onchange="set('services.${i}.d',+this.value)"></div><div><label>Valor (R$)</label><input type="number" min="0" step="0.01" value="${s.p}" onchange="set('services.${i}.p',+this.value)"></div><button class="btn g s" style="margin-bottom:12px" onclick="D.services.splice(${i},1);save();R()" aria-label="Remover">✕</button></div></div>`).join('')+`<button class="btn" onclick="D.services.push({id:'s'+Date.now(),n:'Novo item',d:30,p:0});save();R()">Adicionar item</button><h2>Equipe</h2><p class="m">Profissionais que o cliente pode escolher. Deixe vazio se não precisar (ex.: restaurante).</p>${D.pros.map((p,i)=>`<div class="box" style="display:flex;gap:8px;align-items:center"><input style="margin:0" value="${esc(p.n)}" onchange="set('pros.${i}.n',this.value)"><button class="btn g s" onclick="D.pros.splice(${i},1);save();R()" aria-label="Remover">✕</button></div>`).join('')}<button class="btn g" onclick="D.pros.push({id:'p'+Date.now(),n:'Novo profissional'});save();R()">Adicionar profissional</button>`}
function tHr(){return blkBox()+`<div class="box"><b>Expediente da semana</b><p class="m" style="margin:4px 0 8px">Dias e horários em que o cliente pode agendar. O site usa isso para mostrar "Aberto agora".</p>${D.hours.map((h,i)=>`<div class="hr"><label style="display:flex;align-items:center;color:var(--t)"><input type="checkbox" ${h.on?'checked':''} onchange="set('hours.${i}.on',this.checked)">${DAYS[i]}</label><input type="time" value="${h.o}" onchange="set('hours.${i}.o',this.value)"><input type="time" value="${h.c}" onchange="set('hours.${i}.c',this.value)"></div>`).join('')}</div>
<div class="box"><label>Intervalo entre horários</label><select onchange="set('step',+this.value)">${[15,30,45,60].map(v=>`<option value="${v}" ${D.step==v?'selected':''}>${v} minutos</option>`).join('')}</select></div>
<div class="box"><b>Dias bloqueados</b><p class="m">Feriados, folgas ou férias.</p><div style="display:flex;gap:8px;margin-top:8px"><input type="date" id="bd" style="margin:0"><button class="btn s" onclick="const v=$('#bd').value;if(v&&!D.off.includes(v)){D.off.push(v);D.off.sort();save();R()}">Bloquear</button></div>${D.off.map(d=>`<p style="margin-top:8px">${esc(fdate(d))} <a href="#" style="color:var(--a)" onclick="D.off=D.off.filter(x=>x!='${d}');save();R();return false">remover</a></p>`).join('')}</div>`}

/* ---------- galeria de trabalhos ---------- */
const GMAX=24;
function tGal(){const G=D.gallery,cats=[...new Set(G.map(g=>g.cat).filter(Boolean))];
 return `<div class="box"><b>Fotos dos seus trabalhos</b><p class="m">Aparecem na galeria do site, com ampliação ao tocar. Você pode enviar várias de uma vez (até ${GMAX}). Dê um nome de categoria igual para agrupar (ex.: Corte, Barba) — o site cria os filtros sozinho.</p><label class="up" id="up" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');galAdd(event.dataTransfer)">${IC.img}<b>Enviar fotos</b><span class="m">${G.length} de ${GMAX} fotos · toque ou arraste aqui</span><input type="file" accept="image/*" multiple onchange="galAdd(this)"></label></div>
 <datalist id="cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`+
 (G.length?G.map((g,i)=>`<div class="box gp"><img src="${esc(imgSrc(g.src))}" alt=""><div><label>Legenda</label><input value="${esc(g.cap||'')}" maxlength="80" placeholder="Ex.: Degradê com barba" onchange="set('gallery.${i}.cap',this.value)"><label>Categoria</label><input value="${esc(g.cat||'')}" maxlength="24" list="cats" placeholder="Ex.: Corte" onchange="set('gallery.${i}.cat',this.value)"><div class="ac"><button class="btn g s" ${i?'':'disabled'} onclick="galMove(${i},-1)" aria-label="Mover para cima">↑</button><button class="btn g s" ${i<G.length-1?'':'disabled'} onclick="galMove(${i},1)" aria-label="Mover para baixo">↓</button><button class="btn g s" onclick="galDel(${i})">Excluir</button></div></div></div>`).join(''):`<div class="box m">Nenhuma foto ainda. O site só mostra a seção "Galeria" quando houver fotos.</div>`)}
async function galAdd(src){const fs=[...(src.files||[])].filter(f=>/^image\//.test(f.type));if(!fs.length)return;const vaga=GMAX-D.gallery.length;if(vaga<=0)return alert('Limite de '+GMAX+' fotos. Exclua alguma para enviar outra.');
 if(fs.length>vaga)alert('Só cabem mais '+vaga+' foto(s). As demais foram ignoradas.');flash('Preparando fotos…');
 for(const f of fs.slice(0,vaga)){try{D.gallery.push({id:'g'+Date.now()+Math.random().toString(36).slice(2,6),src:await comprimir(f,1000,.74),cap:'',cat:''})}catch(e){alert(e.message)}}
 save();R();if(src.value!==undefined)src.value=''}
function galMove(i,d){const g=D.gallery,j=i+d;if(j<0||j>=g.length)return;[g[i],g[j]]=[g[j],g[i]];save();R()}
function galDel(i){if(!confirm('Excluir esta foto da galeria?'))return;D.gallery.splice(i,1);save();R()}

/* ---------- textos e visual ---------- */
function fld(l,p,v,t='text'){return `<label>${l}</label><input type="${t}" value="${esc(v)}" onchange="set('${p}',this.value)">`}
async function foto(inp,key='photo'){const f=inp.files[0];if(!f)return;try{D.biz[key]=await comprimir(f,1200,.8);save();R()}catch(e){alert(e.message)}}
function tTx(){const b=D.biz;return `<div class="box"><label>Foto da página inicial</label>${pic(b)?`<img src="${pic(b)}" alt="" style="width:100%;border-radius:8px;margin:4px 0 8px;max-height:160px;object-fit:cover"><button class="btn g s" style="margin-bottom:12px" onclick="D.biz.photo='';save();R()">Remover foto</button>`:''}<input type="file" accept="image/*" onchange="foto(this)"></div><div class="box"><label>Imagem do mapa (print do Google Maps)</label>${mpic(b)?`<img src="${mpic(b)}" alt="" style="width:100%;border-radius:8px;margin:4px 0 8px;max-height:140px;object-fit:cover"><button class="btn g s" style="margin-bottom:12px" onclick="D.biz.mapimg='';save();R()">Remover (usar mapa interativo)</button>`:`<p class="m">Sem imagem: a página mostra o mapa interativo do Google.</p>`}<input type="file" accept="image/*" onchange="foto(this,'mapimg')"></div><div class="box">${fld('Nome do negócio','biz.name',b.name)}${fld('Frase de destaque','biz.tag',b.tag)}<label>Sobre</label><input value="${esc(b.about)}" onchange="set('biz.about',this.value)">${fld('Endereço','biz.addr',b.addr)}${fld('Instagram (@perfil)','biz.ig',b.ig)}${fld('Link do Google Maps (opcional)','biz.map',b.map)}${fld('WhatsApp do negócio (com DDD)','biz.tel',b.tel,'tel')}${fld('Nome do que é agendado (Serviço, Mesa...)','biz.item',b.item)}${fld('Texto do botão principal','biz.btn',b.btn)}${fld('Cor do tema','biz.a',b.a,'color')}${ON?'':fld('PIN de acesso ao painel','biz.pin',b.pin)}</div>
<div class="box"><label>Aplicar modelo de nicho (troca textos, serviços e horários)</label><select onchange="if(this.value&&confirm('Trocar textos, serviços e horários? Os agendamentos e a galeria são mantidos.')){const p=PRESETS[this.value]();D.biz={...p.biz,pin:D.biz.pin,tel:D.biz.tel,ig:D.biz.ig,map:D.biz.map,addr:D.biz.addr,mapimg:D.biz.mapimg,photo:D.biz.photo&&D.biz.photo!=='demo'?D.biz.photo:p.biz.photo};D.services=p.services;D.hours=p.hours;D.pros=p.pros;save();R()}"><option value="">Escolher...</option><option value="barbearia">Barbearia</option><option value="salao">Salão de beleza</option><option value="manicure">Manicure</option><option value="restaurante">Restaurante</option></select></div>
${ON?'':`<div class="box"><button class="btn g" onclick="const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='backup-agenda.json';a.click()">Baixar backup</button><label style="display:block;margin-top:12px">Restaurar backup</label><input type="file" accept=".json" onchange="const f=this.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.biz)throw 0;D=d;D.pros=D.pros||[];D.rev=D.rev||[];D.gallery=D.gallery||[];save();R()}catch(e){alert('Arquivo inválido.')}};r.readAsText(f)"><button class="btn g" onclick="if(confirm('Apagar tudo e voltar ao modelo inicial?')){localStorage.removeItem(K);D=PRESETS.barbearia();R()}">Restaurar modelo inicial</button></div>`}`}

/* ---------- avaliações ---------- */
async function rsync(i){const r=D.rev[i];if(!ON||!r)return;try{await rq(`/rest/v1/avaliacoes?id=eq.${r.id}`,{m:'PATCH',b:{nome:r.n,nota:r.s,comentario:r.c,resposta:r.r||'',publicada:r.on,pendente:!!r.p},h:{Prefer:'return=minimal'}},true);flash('Salvo ✓')}catch(e){alert('Não foi possível salvar: '+e.message)}}
function revT(i){D.rev[i].on=!D.rev[i].on;D.rev[i].p=false;ON?rsync(i):save();R()}
async function revD(i){if(!confirm('Excluir esta avaliação?'))return;if(ON){try{await rq(`/rest/v1/avaliacoes?id=eq.${D.rev[i].id}`,{m:'DELETE'},true)}catch(e){return alert('Erro ao excluir: '+e.message)}}D.rev.splice(i,1);ON||save();R()}
async function revA(){let id=Date.now();if(ON){try{const j=await rq('/rest/v1/avaliacoes',{m:'POST',b:{negocio_id:NID,nome:'Cliente',nota:5,comentario:'',publicada:true},h:{Prefer:'return=representation'}},true);id=j[0].id}catch(e){return alert('Erro ao adicionar: '+e.message)}}D.rev.unshift({id,n:'Cliente',s:5,c:'',d:iso(new Date()),on:true,p:false,r:''});ON||save();R()}
function tRv(){return `<div class="box"><label style="display:flex;align-items:center;color:var(--t)"><input type="checkbox" ${D.revMod?'checked':''} onchange="D.revMod=this.checked;save()">Aprovar avaliações antes de publicar</label></div>`+D.rev.map((r,i)=>`<div class="box"><div class="ag"><b>${r.on?'Publicada':(r.p?'Aguardando aprovação':'Oculta')}</b><div><button class="btn g s" onclick="revT(${i})">${r.on?'Ocultar':(r.p?'Aprovar':'Publicar')}</button> <button class="btn g s" onclick="revD(${i})">Excluir</button></div></div><label>Nome</label><input value="${esc(r.n)}" onchange="set('rev.${i}.n',this.value)"><label>Estrelas</label><select onchange="set('rev.${i}.s',+this.value)">${[5,4,3,2,1].map(v=>`<option ${r.s==v?'selected':''}>${v}</option>`).join('')}</select><label>Comentário</label><input value="${esc(r.c)}" onchange="set('rev.${i}.c',this.value)"><label>Sua resposta (aparece abaixo da avaliação)</label><input value="${esc(r.r||'')}" onchange="set('rev.${i}.r',this.value)"></div>`).join('')+`<button class="btn" onclick="revA()">Adicionar avaliação manualmente</button>`}

setInterval(()=>{if(ON&&auth&&tab=='ag'&&!rm)loadOwn().then(R).catch(()=>{})},45000);
ON?boot(true):R();
