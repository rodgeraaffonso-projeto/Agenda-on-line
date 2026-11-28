/* agendar.js — fluxo de agendamento em página própria. Depende de core.js */
document.body.dataset.t='Agendar';
const Q=new URLSearchParams(location.search);
let pa=0,S={sv:Q.get('sv')||'',pro:Q.get('pro')||'',date:'',time:'',done:null},st=0,dir=1,cm=0,vistos={};

/* etapas dependem de haver equipe cadastrada */
const etapas=()=>['sv',...(D.pros.length?['pro']:[]),'dia','hora','dados'];
const svAtual=()=>D.services.find(x=>x.id==S.sv);
const proAtual=()=>S.pro&&S.pro!='*'?D.pros.find(x=>x.id==S.pro):null;
const nomePro=()=>S.pro=='*'?'Sem preferência':(proAtual()?proAtual().n:'');
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const mesNome=o=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+o);return d};

function R(){theme();const app=$('#app');
 if(!READY){app.innerHTML='<div class="carr">Carregando…</div>';return}
 if(ERR){app.innerHTML=`<div class="erro"><h1>Ops!</h1><p class="m" style="margin:10px 0 20px">${esc(ERR)}</p><button class="btn" style="max-width:260px;margin:auto" onclick="location.reload()">Tentar de novo</button></div>`;return}
 if(!ligado)primeiraVez();
 desenha()}

/* valida o que veio pela URL e decide em que passo começar */
let ligado=false;
function primeiraVez(){ligado=true;const E=etapas();
 if(S.sv&&!svAtual())S.sv='';
 if(S.pro&&S.pro!='*'&&!proAtual())S.pro='';
 if(!D.pros.length)S.pro='';
 if(S.sv)st=Math.min(1,E.length-1);   // serviço já escolhido: vai direto para o passo seguinte
 if(S.sv&&D.pros.length&&S.pro)st=E.indexOf('dia');
 history.replaceState({st},'');
 addEventListener('popstate',e=>{const n=e.state&&typeof e.state.st=='number'?e.state.st:0;dir=n<st?-1:1;st=n;desenha()});
 document.addEventListener('visibilitychange',()=>{if(ON&&!document.hidden&&!S.done&&['dia','hora'].includes(etapas()[st]))loadPub().then(desenha).catch(()=>{})})}

function ir(n,d=1){if(n<0)return;dir=d;st=n;history.pushState({st},'');desenha();scrollTo({top:0,behavior:reduced()?'auto':'smooth'})}
function voltar(){if(S.done)return;if(st==0)location.href='index.html';else history.back()}

/* ---------- resumo (ingresso) ---------- */
function linhas(k){const sv=k?{n:k.sv,p:k.p}:svAtual(),b=D.biz;
 const L=[[b.item,sv?sv.n:''],...(D.pros.length?[['Profissional',k?k.pn||'Sem preferência':nomePro()]]:[]),['Dia',(k?k.date:S.date)?fdate(k?k.date:S.date):''],['Horário',k?k.time:S.time]];
 return {L,tot:sv?money(sv.p):'—'}}
function tkt(k){const {L,tot}=linhas(k);const id=k?'':'id="tk"';
 return `<div class="tkt" ${id}><h3>${k?'Seu agendamento':'Seu agendamento'}</h3>${L.map(([a,v])=>`<div class="ln ${v?'':'vz'}"><span>${esc(a)}</span><b>${v?esc(v):'—'}</b></div>`).join('')}<div class="tot"><span>Valor</span><b>${tot}</b></div></div>`}

/* ---------- desenho ---------- */
function desenha(){const b=D.biz,E=etapas(),P=pic(b),fim=!!S.done,e=fim?'ok':E[st];
 if(!fim&&!E[st]){st=0;return desenha()}
 // garante que não pula passos sem dados anteriores
 if(!fim){const need={pro:()=>!!S.sv,dia:()=>!!S.sv&&(!D.pros.length||!!S.pro),hora:()=>!!S.date,dados:()=>!!S.time};if(need[e]&&!need[e]()){st=Math.max(0,st-1);return desenha()}}
 const pct=fim?100:Math.round(st/E.length*100+ (st<E.length?100/E.length*.35:0));
 const ch=[];if(!fim){if(S.sv&&svAtual())ch.push([E.indexOf('sv'),svAtual().n]);if(D.pros.length&&S.pro&&st>E.indexOf('pro'))ch.push([E.indexOf('pro'),nomePro()]);if(S.date&&st>E.indexOf('dia'))ch.push([E.indexOf('dia'),new Date(S.date+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'})]);if(S.time&&st>E.indexOf('hora'))ch.push([E.indexOf('hora'),S.time])}
 const ant=$('#tk');const antes=ant?[...ant.querySelectorAll('.ln b')].map(x=>x.textContent):[];
 $('#app').innerHTML=`<div class="app"><aside class="side"><div class="sbg" ${P?`style="background-image:url('${P}')"`:''}></div><a class="sv-back" href="index.html">${IC.back}<span>Voltar ao site</span></a><div class="sid"><h1>${esc(b.name)}</h1><p class="tag">${esc(b.tag)}</p></div>${fim?'':tkt()}<p class="mini">${IC.pin}<span>${esc(b.addr)}</span></p></aside><main class="stage"><div class="top"><button class="bk" id="bk" onclick="voltar()" aria-label="Voltar" ${fim?'hidden':''}>${IC.back}</button><div class="prg" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="pf" id="pf" style="width:${pa}%"></div></div><span class="pn">${fim?'Pronto!':'Passo '+(st+1)+' de '+E.length}</span></div>${ch.length?`<div class="chips">${ch.map(([i,t],k)=>`<button style="animation-delay:${k*60}ms" onclick="ir(${i},-1)" title="Alterar">${esc(t)}</button>`).join('')}</div>`:''}<section class="step ${dir<0?'vl':''}" id="stp">${passo(e)}</section></main></div>`;
 // anima a barra e destaca as linhas do resumo que mudaram
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const pf=$('#pf');if(pf)pf.style.width=pct+'%'}));pa=pct;
 $$('#tk .ln').forEach((l,i)=>{if(antes.length&&antes[i]!==l.querySelector('b').textContent)l.classList.add('nv')});
 if(fim&&!S.fx){S.fx=1;confete()}}

function passo(e){const b=D.biz;
 if(e=='sv')return `<h2>Qual ${esc(b.item.toLowerCase())} você quer?</h2><span class="m">Toque em uma opção para continuar.</span>`+D.services.map((s,i)=>`<button class="opt ${S.sv==s.id?'on':''}" style="--i:${i}" onclick="pSv('${s.id}')"><div><b>${esc(s.n)}</b><span class="m">${IC.clock}${s.d} min</span></div><div class="l"><span class="pv">${money(s.p)}</span><span class="ck">✓</span></div></button>`).join('')+cont('sv');
 if(e=='pro')return `<h2>Com quem?</h2><span class="m">Escolha o profissional ou deixe a gente decidir.</span>`+[{id:'*',n:'Sem preferência'},...D.pros].map((p,i)=>`<button class="opt ${S.pro==p.id?'on':''}" style="--i:${i}" onclick="pPro('${p.id}')"><div class="l"><span class="av">${p.id=='*'?'★':esc((p.n.trim()[0]||'?').toUpperCase())}</span><div><b>${esc(p.n)}</b>${p.id=='*'?'<span class="m">Pega o primeiro horário livre</span>':''}</div></div><span class="ck">✓</span></button>`).join('')+cont('pro');
 if(e=='dia')return `<h2>Escolha o dia</h2><span class="m">Os dias com ponto têm horário livre.</span>`+calendario()+`<button class="btn g prox" onclick="proximo()">⚡ Primeiro horário livre</button>`+cont('dia');
 if(e=='hora')return horas();
 if(e=='dados'){const sv=svAtual();return `<h2>Quase pronto!</h2><span class="m">Confira e informe seus dados.</span><div class="fm"><label for="nm">Seu nome</label><input id="nm" autocomplete="name" value="${esc(PF.n)}" placeholder="Como podemos te chamar?"><p class="err">Informe seu nome.</p><label for="tl">Seu WhatsApp</label><input id="tl" type="tel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" value="${esc(PF.t)}" oninput="mascara(this)"><p class="err">Informe o WhatsApp com DDD.</p></div><p class="aviso">${IC.wa}<span>Ao confirmar, o WhatsApp do estabelecimento abre com a mensagem pronta. É só tocar em enviar para garantir o seu horário.</span></p><button class="btn wa" id="cbtn" onclick="conf()">${IC.wa}Confirmar e enviar no WhatsApp</button>`}
 if(e=='ok'){const k=S.done;return `<div class="fim"><svg class="okc" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="44"/><path d="M27 47l13 13 25-27"/></svg><h1>Quase lá, ${esc(k.n.split(' ')[0])}!</h1><span class="m">Seu horário está reservado, falta só avisar o estabelecimento.</span>${tkt(k)}<div class="box passo">${IC.wa}<div><b>Falta só um passo</b><p class="m">Envie a mensagem pelo WhatsApp para o estabelecimento receber o seu agendamento. O horário só fica garantido depois do envio.</p></div></div><div class="btns"><a class="btn wa" href="${wlink(k)}" target="_blank" rel="noopener">${IC.wa}Enviar agendamento no WhatsApp</a><a class="btn g" href="${gcal(k)}" target="_blank" rel="noopener">${IC.cal}Adicionar ao Google Agenda</a><button class="btn g" onclick="ics(S.done)">Baixar para o calendário (.ics)</button><a class="btn g" href="index.html">Voltar ao site</a><button class="btn g" onclick="S={sv:'',pro:'',date:'',time:'',done:null};st=0;dir=1;history.pushState({st},'');desenha()">Fazer outro agendamento</button></div></div>`}}
const cont=e=>{const ok={sv:S.sv,pro:S.pro,dia:S.date}[e];return ok?`<div class="cont"><button class="btn" onclick="ir(${st+1})">Continuar ${IC.arrow}</button></div>`:''};

/* ---------- escolhas ---------- */
function pSv(id){if(S.sv!=id){S.sv=id;S.date='';S.time=''}piscar(()=>ir(st+1))}
function pPro(id){if(S.pro!=id){S.pro=id;S.date='';S.time=''}piscar(()=>ir(st+1))}
function pDia(ds){S.date=ds;S.time='';piscar(()=>ir(st+1))}
function pHora(t){S.time=t;piscar(()=>ir(st+1))}
/* pequena pausa para o cliente ver a seleção antes de trocar de passo */
function piscar(f){const sel=event&&event.currentTarget;if(sel)sel.classList.add('on');setTimeout(f,reduced()?0:230)}

/* ---------- calendário ---------- */
function calendario(){const sv=svAtual(),base=mesNome(cm),ano=base.getFullYear(),mes=base.getMonth(),n=new Date(ano,mes+1,0).getDate(),ini=new Date(ano,mes,1).getDay(),td=iso(new Date()),lim=new Date();lim.setDate(lim.getDate()+118);
 let c='';for(let i=0;i<ini;i++)c+='<span></span>';
 for(let d=1;d<=n;d++){const dd=new Date(ano,mes,d),ds=iso(dd);const ok=ds>=td&&dd<=lim&&slots(ds,sv,S.pro).length>0;c+=`<button class="dy ${ok?'av':''} ${ds==S.date?'on':''} ${ds==td?'hj':''}" ${ok?'':'disabled'} onclick="pDia('${ds}')" aria-label="${esc(fdate(ds))}">${d}</button>`}
 return `<div class="cal"><div class="hd"><button onclick="cm--;mudaMes()" ${cm<=0?'disabled':''} aria-label="Mês anterior">${IC.back}</button><b>${cap1(base.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))}</b><button onclick="cm++;mudaMes()" ${cm>=3?'disabled':''} aria-label="Próximo mês">${IC.arrow}</button></div><div class="gr">${DAYS.map(x=>`<span class="wd">${x[0]}</span>`).join('')}</div><div class="gr calg" id="cg" style="margin-top:2px">${c}</div></div>`}
function mudaMes(){const s=$('#stp');s.querySelector('.cal').outerHTML=calendario()}
function proximo(){const sv=svAtual();for(let i=0;i<120;i++){const d=new Date();d.setDate(d.getDate()+i);const ds=iso(d);if(slots(ds,sv,S.pro).length){S.date=ds;S.time='';const m=(d.getFullYear()-new Date().getFullYear())*12+d.getMonth()-new Date().getMonth();cm=m;return ir(st+1)}}flash('Sem horários livres nos próximos dias')}

/* ---------- horários agrupados por período ---------- */
function horas(){const sv=svAtual(),l=slots(S.date,sv,S.pro);
 if(!l.length)return `<h2>Ops, sem horários</h2><span class="m">Esse dia acabou de ficar sem horários livres.</span><button class="btn" onclick="S.date='';ir(${etapas().indexOf('dia')},-1)">Escolher outro dia</button>`;
 const g=[['Manhã','☀️',l.filter(t=>tm(t)<720)],['Tarde','🌤️',l.filter(t=>tm(t)>=720&&tm(t)<1080)],['Noite','🌙',l.filter(t=>tm(t)>=1080)]].filter(x=>x[2].length);let i=0;
 return `<h2>Escolha o horário</h2><span class="m">${esc(cap1(fdate(S.date)))} · ${l.length} horário${l.length>1?'s':''} livre${l.length>1?'s':''}</span>`+g.map(([n,e,a])=>`<div class="per">${e} ${n}</div><div class="sl">${a.map(t=>`<button class="hr ${S.time==t?'on':''}" style="--i:${i++}" onclick="pHora('${t}')">${t}</button>`).join('')}</div>`).join('')+'<div style="height:10px"></div>'}

/* ---------- confirmação ---------- */
function mascara(el){let d=el.value.replace(/\D/g,'').slice(0,11);el.value=d.length>10?d.replace(/(\d{2})(\d{5})(\d{4})/,'($1) $2-$3'):d.length>6?d.replace(/(\d{2})(\d{4})(\d{0,4})/,'($1) $2-$3'):d.length>2?d.replace(/(\d{2})(\d*)/,'($1) $2'):d?'('+d:''}
async function conf(){const nm=$('#nm'),tl=$('#tl'),n=nm.value.trim(),t=tl.value.trim(),sv=svAtual();
 const ruim=(el,c)=>{el.classList.toggle('bad',c);if(c){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad')}return c};
 const e1=ruim(nm,n.length<2),e2=ruim(tl,t.replace(/\D/g,'').length<10);if(e1||e2)return (e1?nm:tl).focus();
 if(!slots(S.date,sv,S.pro).includes(S.time)){flash('Esse horário acabou de ser ocupado. Escolha outro.');S.time='';return ir(etapas().indexOf('hora'),-1)}
 const pr=D.pros.length?(S.pro&&S.pro!='*'?D.pros.find(x=>x.id==S.pro):D.pros.find(x=>free(S.date,tm(S.time),sv.d,x.id))):null,k={id:Date.now(),sv:sv.n,d:sv.d,p:sv.p,pro:pr?pr.id:'',pn:pr?pr.n:'',date:S.date,time:S.time,n,t};
 const bt=$('#cbtn');bt.disabled=true;bt.textContent='Enviando…';
 if(ON){try{await rq('/rest/v1/rpc/criar_agendamento',{m:'POST',b:{p_negocio:NID,p_data:k.date,p_hora:k.time,p_duracao:k.d,p_servico:k.sv,p_preco:k.p,p_pro_id:k.pro,p_pro_nome:k.pn,p_nome:n,p_telefone:t}});D.bk.push({id:0,date:k.date,time:k.time,d:k.d,pro:k.pro})}
  catch(e){const busy=/ocupado/.test(e.message);flash(busy?'Esse horário acabou de ser ocupado. Escolha outro.':'Não foi possível agendar agora. Tente de novo.');try{await loadPub()}catch(_){}if(busy){S.time='';return ir(etapas().indexOf('hora'),-1)}bt.disabled=false;bt.innerHTML=IC.wa+'Confirmar e enviar no WhatsApp';return}}
 else{D.bk.push(k);save()}
 lembrar(n,t);S.done=k;history.pushState({st:-1},'');desenha();scrollTo(0,0);try{window.open(wlink(k),'_blank','noopener')}catch(e){}}

/* ---------- confete (comemoração) ---------- */
function confete(){if(reduced())return;const c=document.createElement('canvas');c.className='conf';document.body.appendChild(c);const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cor=[getComputedStyle(document.documentElement).getPropertyValue('--a').trim()||'#c9a45c','#f4efe6','#ffffff','#e8c97d'];
 const p=Array.from({length:110},()=>({x:W/2,y:H*.32,vx:(Math.random()-.5)*14,vy:-Math.random()*13-4,r:Math.random()*6+3,c:cor[Math.random()*cor.length|0],a:Math.random()*6,va:(Math.random()-.5)*.4}));
 let t0=performance.now();(function f(t){const el=t-t0;x.clearRect(0,0,W,H);p.forEach(o=>{o.vy+=.32;o.vx*=.99;o.x+=o.vx;o.y+=o.vy;o.a+=o.va;x.save();x.globalAlpha=Math.max(0,1-el/2600);x.translate(o.x,o.y);x.rotate(o.a);x.fillStyle=o.c;x.fillRect(-o.r,-o.r/2,o.r*2,o.r);x.restore()});if(el<2600)requestAnimationFrame(f);else c.remove()})(t0)}

ON?boot():R();
