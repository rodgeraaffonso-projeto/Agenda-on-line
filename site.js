/* site.js — página principal. Depende de core.js */
document.documentElement.classList.add('js');
let galCat='Todos',CATS=[],GL=[],lbI=-1,rf=0,rl=3,RV={},mapLive=false,ligado=false;

const rbadge=()=>{const L=D.rev.filter(r=>r.on);if(!L.length)return'';return `<a href="#aval"><span style="color:var(--a)">★</span>${notaMedia().toFixed(1).replace('.',',')} · ${L.length} avaliaç${L.length>1?'ões':'ão'}</a>`};
const ini=s=>(String(s).trim()[0]||'?').toUpperCase();
const proxLivre=()=>{const sv=[...D.services].sort((a,b)=>a.d-b.d)[0];if(!sv)return null;for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()+i);const l=slots(iso(d),sv,'');if(l.length)return{i,t:l[0],d}}return null};
const pxTxt=()=>{const p=proxLivre();if(!p)return'';const q=p.i==0?'hoje':p.i==1?'amanhã':p.d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'});return IC.clock+'Próximo horário livre: '+q+' às '+p.t};

function R(){theme();const app=$('#app');
 if(!READY){app.innerHTML='<div class="carr">Carregando…</div>';return}
 if(ERR){app.innerHTML=`<main class="wrap" style="padding-top:90px;text-align:center"><h1>Ops!</h1><p class="m" style="margin:10px 0 20px">${esc(ERR)}</p><button class="btn" style="max-width:260px;margin:auto" onclick="location.reload()">Tentar de novo</button></main>`;return}
 app.innerHTML=pagina();iniciar()}

/* ---------- montagem da página ---------- */
function pagina(){const b=D.biz,P=pic(b),ab=aberto(),ig=igUrl(b),temG=D.gallery.length>0;
 const nav=`<nav class="nav" id="nav"><div class="wrap nv"><a class="brand" href="#inicio"><b>${esc(ini(b.name))}</b><span>${esc(b.name)}</span></a><div class="nl" id="nl"><a href="#servicos">Serviços</a>${temG?'<a href="#galeria">Galeria</a>':''}<a href="#aval">Avaliações</a><a href="#mapa">Localização</a></div><a class="btn s" href="agendar.html">Agendar</a></div></nav>`;
 const hero=`<header class="hero" id="inicio"><div class="hbg" id="hbg" ${P?`style="background-image:url('${P}')"`:''}></div>${P?'<div class="hsh"></div>':''}<div class="wrap hc"><span class="stt ${ab.on?'on':''}" id="stt"><i></i>${esc(ab.txt)}</span><a class="stt pxl" id="pxl" href="agendar.html" ${pxTxt()?'':'hidden'}>${pxTxt()}</a><h1>${esc(b.name)}</h1><p class="tag">${esc(b.tag)}</p><div class="hcta"><a class="btn" href="agendar.html">${IC.cal}${esc(b.btn)}</a>${temG?`<a class="btn g" href="#galeria">${IC.img}Ver trabalhos</a>`:''}</div><div class="links"><span id="rb">${rbadge()}</span><a href="https://wa.me/${wa(b.tel)}" target="_blank" rel="noopener">${IC.wa}WhatsApp</a>${ig?`<a href="${ig}" target="_blank" rel="noopener">${IC.ig}Instagram</a>`:''}<a href="#mapa">${IC.pin}Como chegar</a></div></div><a class="rolar" href="#servicos" aria-label="Rolar para baixo">↓</a></header>`;
 const L=D.rev.filter(r=>r.on),nums=[];
 if(L.length){nums.push([notaMedia(),1,'nota média'],[L.length,0,'avaliações'])}
 nums.push([D.services.length,0,D.services.length>1?'serviços':'serviço']);if(D.pros.length)nums.push([D.pros.length,0,D.pros.length>1?'profissionais':'profissional']);
 const sobre=`<section class="wrap sec" id="sobre"><div class="sobre"><div class="rv"><span class="kick">Sobre nós</span><p>${esc(b.about)}</p></div><div class="nums rv" style="--d:.1s">${nums.map(([v,d,t])=>`<div class="box"><b class="cnt" data-to="${v}" data-dec="${d}">${d?v.toFixed(d).replace('.',','):v}</b><span class="m">${t}</span></div>`).join('')}</div></div></section>`;
 const serv=`<section class="wrap sec" id="servicos"><div class="rv"><span class="kick">Agenda aberta</span><h2>Escolha o ${esc(b.item.toLowerCase())}</h2></div><div class="sgrid">${D.services.map((s,i)=>`<a class="sc rv" style="--d:${i*.07}s" href="agendar.html?sv=${encodeURIComponent(s.id)}"><div><b>${esc(s.n)}</b><span class="m">${IC.clock} ${s.d} min</span></div><div class="pr"><b>${money(s.p)}</b><span class="go">${IC.arrow}</span></div></a>`).join('')}</div></section>`;
 const eq=D.pros.length?`<section class="wrap sec" id="equipe"><div class="rv"><span class="kick">Equipe</span><h2>Quem atende você</h2></div><div class="eq">${D.pros.map((p,i)=>`<a class="rv" style="--d:${i*.07}s" href="agendar.html?pro=${encodeURIComponent(p.id)}"><b>${esc(ini(p.n))}</b>${esc(p.n)}</a>`).join('')}</div></section>`:'';
 const gal=temG?`<section class="wrap sec" id="galeria"><div class="rv"><span class="kick">Galeria</span><h2>Nossos trabalhos</h2></div><div id="galc" class="rv">${galHTML()}</div></section>`:'';
 const cta=`<section class="faixa"><div class="fbg" style="background-image:url('img/ambiente.jpg')"></div><div class="wrap fc"><div class="rv"><span class="kick">Venha conhecer</span><h2>${temG?'Gostou do resultado?':'Pronto para agendar?'}</h2><p>Escolha o dia e o horário em poucos toques e venha com tudo organizado.</p><a class="btn" href="agendar.html">${IC.cal}${esc(b.btn)}</a></div><figure class="fimg rv" style="--d:.1s"><img src="img/ambiente.jpg" alt="Nosso ambiente" loading="lazy"></figure></div></section>`;
 const aval=`<section class="wrap narrow sec" id="aval"><div id="avalc">${revHTML()}</div></section>`;
 const ordem=[1,2,3,4,5,6,0],hoje=new Date().getDay();
 const loc=`<section class="wrap sec" id="mapa"><h2 class="hi rv">${IC.pin}Localização</h2><div class="loc"><div class="rv" id="mapc">${mapBox(b)}</div><div class="rv" style="--d:.1s"><p class="addr">${IC.pin}<span>${esc(b.addr)}</span></p><div class="bts"><a class="btn" href="${esc(mapUrl(b))}" target="_blank" rel="noopener">${IC.map}Abrir no Google Maps</a><a class="btn g" href="${esc(rotaUrl(b))}" target="_blank" rel="noopener">${IC.route}Traçar rota até aqui</a>${mpic(b)?`<button class="btn g" id="mtg" onclick="mapLive=!mapLive;$('#mapc').innerHTML=mapBox(D.biz);this.innerHTML=mapLabel()">${mapLabel()}</button>`:''}</div><div class="hrs box"><h3>${IC.clock}Horário de atendimento</h3>${ordem.map(i=>{const h=D.hours[i];return `<div class="${i==hoje?'hoje':''}"><span>${DAYS[i]}</span><span>${h.on?h.o+' – '+h.c:'Fechado'}</span></div>`}).join('')}</div></div></div></section>`;
 const itens=[...D.services.map(x=>x.n),'Agendamento online','Horário marcado, sem espera',b.name],grp=itens.map(t=>`<span>${esc(t)}</span>`).join('');
 const mqs=`<div class="mq" aria-hidden="true"><div class="mq-t">${grp+grp+grp+grp}</div></div>`;
 const como=`<section class="wrap sec" id="como"><div class="rv"><span class="kick">Como funciona</span><h2>Agende em 3 passos</h2></div><div class="steps">${[['Escolha o '+b.item.toLowerCase(),'Veja valores e duração de cada opção.'],['Marque dia e horário','Só aparecem os horários realmente livres.'],['Confirme no WhatsApp','A mensagem já vai pronta, é só enviar.']].map(([t,d],i)=>`<div class="box stp rv" style="--d:${i*.1}s"><i>${i+1}</i><b>${esc(t)}</b><p class="m">${d}</p></div>`).join('')}</div></section>`;
 const foot=`<footer><b>${esc(b.name)}</b>${esc(b.addr)}<br>© ${new Date().getFullYear()} · Agendamento online</footer>`;
 const dock=`<div class="dock">${ig?`<a class="dk i" href="${ig}" target="_blank" rel="noopener" aria-label="Instagram">${IC.ig}<span>Instagram</span></a>`:''}<a class="dk w" href="https://wa.me/${wa(b.tel)}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${IC.wa}<span>WhatsApp</span></a></div><div class="sticky" id="stk"><a class="btn" href="agendar.html">${IC.cal}${esc(b.btn)}</a></div>`;
 const lb=`<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Foto ampliada"><button class="lbb x" onclick="lbFecha()" aria-label="Fechar">✕</button><button class="lbb p" onclick="lbVai(-1)" aria-label="Anterior">${IC.back}</button><button class="lbb n" onclick="lbVai(1)" aria-label="Próxima">${IC.arrow}</button><figure class="lbf" id="lbf"></figure></div>`;
 return nav+hero+mqs+'<main>'+sobre+como+serv+eq+gal+cta+aval+loc+'</main>'+foot+dock+lb}
const mapLabel=()=>mapLive?'Ver imagem do mapa':'Ver mapa interativo';

function mapBox(b){const im=mpic(b);if(im&&!mapLive)return `<a class="map" href="${esc(mapUrl(b))}" target="_blank" rel="noopener" aria-label="Abrir no Google Maps"><img src="${im}" alt="Mapa do local" loading="lazy"></a>`;return `<div class="map"><iframe title="Mapa do local" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(b.addr)}&output=embed"></iframe></div>`}

/* ---------- galeria + lightbox ---------- */
function galHTML(){const cats=['Todos',...new Set(D.gallery.map(g=>g.cat).filter(Boolean))];CATS=cats;if(!cats.includes(galCat))galCat='Todos';
 GL=galCat=='Todos'?D.gallery:D.gallery.filter(g=>g.cat==galCat);
 return (cats.length>2?`<div class="fl" role="tablist">${cats.map((c,i)=>`<button class="${c==galCat?'on':''}" onclick="galCat=CATS[${i}];$('#galc').innerHTML=galHTML()">${esc(c)}</button>`).join('')}</div>`:'')+
 `<div class="gal">${GL.map((g,i)=>`<button class="gi" style="animation-delay:${i*.06}s" onclick="lbAbre(${i})" aria-label="Ampliar: ${esc(g.cap||'foto')}"><img src="${esc(imgSrc(g.src))}" alt="${esc(g.cap||'Trabalho realizado')}" loading="lazy"><span class="zoom">${IC.img}</span>${g.cap||g.cat?`<span class="gc">${g.cat?`<small>${esc(g.cat)}</small>`:''}<span>${esc(g.cap||'')}</span></span>`:''}</button>`).join('')}</div>`}
function lbMostra(){const g=GL[lbI];if(!g)return;$('#lbf').innerHTML=`<img src="${esc(imgSrc(g.src))}" alt="${esc(g.cap||'')}" draggable="false"><p>${g.cap?esc(g.cap):''}<small>${lbI+1} / ${GL.length}${g.cat?' · '+esc(g.cat):''}</small></p>`;
 [1,-1].forEach(d=>{const n=GL[(lbI+d+GL.length)%GL.length];if(n){const i=new Image();i.src=imgSrc(n.src)}})}
function lbAbre(i){lbI=i;lbMostra();$('#lb').classList.add('on');document.body.style.overflow='hidden';$('.lbb.x').focus()}
function lbFecha(){$('#lb').classList.remove('on');document.body.style.overflow='';lbI=-1}
function lbVai(d){if(lbI<0||GL.length<2)return;lbI=(lbI+d+GL.length)%GL.length;lbMostra()}

/* ---------- avaliações ---------- */
function revHTML(){const L=D.rev.filter(r=>r.on).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id),n=L.length;let h=`<div class="rv"><span class="kick">Avaliações</span><h2>O que dizem nossos clientes</h2></div>`;
 if(n){const avg=notaMedia();
 h+=`<div class="box rs rv"><div class="av"><b>${avg.toFixed(1).replace('.',',')}</b>${stars(Math.round(avg))}<span class="m">${n} avaliaç${n>1?'ões':'ão'}</span></div><div class="dist">${[5,4,3,2,1].map(k=>{const c=L.filter(r=>r.s==k).length;return `<button class="${rf==k?'on':''}" onclick="rf=rf==${k}?0:${k};rl=3;Rrev()"><span>${k}★</span><span class="tr"><i style="width:${c/n*100}%"></i></span><span class="m">${c}</span></button>`}).join('')}</div></div>`;
 const F=rf?L.filter(r=>r.s==rf):L;
 if(rf)h+=`<p class="m">Mostrando avaliações de ${rf} estrela${rf>1?'s':''} · <a href="#" style="color:var(--a)" onclick="rf=0;Rrev();return false">ver todas</a></p>`;
 h+=`<div class="rvl">`+F.map(r=>`<div class="box"><div class="ag"><span class="who"><i class="avi">${esc(ini(r.n))}</i><b>${esc(r.n)}</b></span>${stars(r.s)}</div>${r.c?`<p style="margin-top:6px">${esc(r.c)}</p>`:''}<p class="m">${d8(r.d)}</p>${r.r?`<p class="rp"><b>${esc(D.biz.name)}:</b> ${esc(r.r)}</p>`:''}</div>`).join('')+`</div>`;
 }
 else h+=`<p class="m">Ainda não há avaliações. Seja o primeiro a avaliar!</p>`;
 if(RV.thanks)h+=`<div class="box" style="text-align:center;margin-top:12px"><b>Obrigado pela avaliação!</b><p class="m">${D.revMod?'Ela será publicada após a aprovação do estabelecimento.':'Ela já está publicada acima.'}</p></div>`;
 else if(RV.open)h+=`<div class="box" id="rvf"><label>Sua nota</label><div class="rst" id="rst">${[1,2,3,4,5].map(i=>`<button aria-label="${i} estrela${i>1?'s':''}" onclick="rs(${i})">★</button>`).join('')}</div><label>Seu nome</label><input id="rn" maxlength="40" autocomplete="name"><label>Comentário</label><textarea id="rc" rows="3" maxlength="300" placeholder="Conte como foi sua experiência"></textarea><button class="btn" onclick="rsend()">Enviar avaliação</button></div>`;
 else h+=`<button class="btn g" style="margin-top:12px" onclick="RV={open:true,s:0};Rrev();document.getElementById('rvf').scrollIntoView({behavior:'smooth',block:'center'})">Deixar minha avaliação</button>`;
 return h}
function Rrev(){$('#avalc').innerHTML=revHTML();$$('#avalc .rv').forEach(e=>e.classList.add('in'));const r=$('#rb');if(r)r.innerHTML=rbadge()}
function rs(n){RV.s=n;$$('#rst button').forEach((b,i)=>b.classList.toggle('on',i<n))}
async function rsend(){const n=$('#rn').value.trim().slice(0,40),c=$('#rc').value.trim().slice(0,300);if(!RV.s)return alert('Toque nas estrelas para dar sua nota.');if(!n)return alert('Informe seu nome.');
 if(ON){try{await rq('/rest/v1/rpc/enviar_avaliacao',{m:'POST',b:{p_negocio:NID,p_nome:n,p_nota:RV.s,p_comentario:c}});await loadPub()}catch(e){return alert('Não foi possível enviar agora: '+e.message)}}
 else{D.rev.unshift({id:Date.now(),n,s:RV.s,c,d:iso(new Date()),on:!D.revMod,p:!!D.revMod,r:''});save()}
 RV={thanks:1};Rrev();$('#aval').scrollIntoView({behavior:'smooth'})}

/* ---------- interações (rodam depois de montar a página) ---------- */
function contar(el){const to=+el.dataset.to,dec=+el.dataset.dec,fmt=v=>dec?v.toFixed(dec).replace('.',','):Math.round(v);if(reduced()){el.textContent=fmt(to);return}
 const t0=performance.now(),dur=1100;(function f(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(f)})(t0)}
let io,spy;
function iniciar(){
 if(io)io.disconnect();if(spy)spy.disconnect();
 io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');e.target.querySelectorAll('.cnt').forEach(contar);io.unobserve(e.target)}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 $$('.rv').forEach(e=>io.observe(e));
 const nl=$('#nl');
 spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;$$('#nl a').forEach(a=>{const on=a.getAttribute('href')=='#'+e.target.id;a.classList.toggle('on',on);if(on&&nl)nl.scrollTo({left:a.offsetLeft-nl.clientWidth/2+a.clientWidth/2,behavior:'smooth'})})}),{rootMargin:'-45% 0px -50% 0px'});
 ['servicos','galeria','aval','mapa'].forEach(id=>{const e=document.getElementById(id);if(e)spy.observe(e)});
 if(!ligado){ligado=true;
  const loop=()=>{const y=scrollY,H=innerHeight,nav=$('#nav'),bg=$('#hbg'),fi=$('.fimg img'),s=$('#stk');let fy=null;
   if(fi&&!reduced()){const r=fi.parentNode.getBoundingClientRect();if(r.bottom>-80&&r.top<H+80)fy=Math.max(-40,Math.min(40,(r.top+r.height/2-H/2)*-.08))}
   const sc=y>40,on=y>H*.7&&lbI<0;
   if(nav&&nav.classList.contains('sc')!==sc)nav.classList.toggle('sc',sc);
   if(bg&&!reduced()&&y<H*1.2)bg.style.transform=`translate3d(0,${(y*.28).toFixed(1)}px,0)`;
   if(fy!==null)fi.style.transform=`translate3d(0,${fy.toFixed(1)}px,0)`;
   if(s&&s.classList.contains('on')!==on)s.classList.toggle('on',on)};
  let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{loop();tick=false})},{passive:true});loop();
  addEventListener('keydown',e=>{if(lbI<0)return;if(e.key=='Escape')lbFecha();else if(e.key=='ArrowRight')lbVai(1);else if(e.key=='ArrowLeft')lbVai(-1)});
  let x0=null;const lb=()=>$('#lb');
  document.addEventListener('touchstart',e=>{if(lbI>=0&&e.target.closest('#lb'))x0=e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50)lbVai(d<0?1:-1)},{passive:true});
  document.addEventListener('click',e=>{if(lbI>=0&&e.target.id=='lb')lbFecha()});
  setInterval(()=>{const s=$('#stt');if(!s)return;const a=aberto();s.className='stt'+(a.on?' on':'');s.innerHTML='<i></i>'+esc(a.txt)},60000);
  setInterval(()=>{const p=$('#pxl');if(!p)return;const t=pxTxt();p.innerHTML=t;p.hidden=!t},60000);
  let rvH=false,rvT=0;document.addEventListener('mouseover',e=>{rvH=!!e.target.closest('.rvl')});document.addEventListener('touchstart',e=>{if(e.target.closest('.rvl'))rvT=Date.now()+8000},{passive:true});
  setInterval(()=>{const t=$('.rvl');if(!t||reduced()||rvH||Date.now()<rvT||t.scrollWidth<=t.clientWidth+4)return;const w=t.firstElementChild.offsetWidth+14,fim=t.scrollLeft+t.clientWidth>=t.scrollWidth-4;t.scrollTo({left:fim?0:t.scrollLeft+w,behavior:'smooth'})},5000);
  document.addEventListener('visibilitychange',()=>{if(ON&&READY&&!document.hidden)loadPub().then(()=>{if(!RV.open)Rrev()}).catch(()=>{})})}}

ON?boot():R();
