// ОКНО В РАЙОН (ТЗ §9.1–9.2): верхняя полоса рабочего экрана со сценой текущего района (параллакс, огни, частицы).
// В фазе босса полоса разворачивается: сцена темнеет, по краям летбоксы, справа босс с риггом, снизу шкала HP по фазам,
// каждый статус бьёт босса прямо здесь (царапина / удар / крит / IMMUNE). Клик — сцена во весь экран (карта или арена).
import {DIST} from '../../core/meta.js';
import {districtLayers} from '../../art/scenes.js';
import {bossSvg,phaseOf} from '../../art/bosses.js';
import {crest} from '../../art/world.js';
import {hitOf,HIT_SND} from '../boss/arena.js';
import {BOSSES} from '../../story/bosses.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// I6 (кусок 20): высота регулируется (10–100% от «полного» окна) — ручка снизу (тянуть; двойной клик — свернуть), кнопка ⌃ свернуть.
// Свёрнутое окно — тонкая «губа» с кнопкой развернуть; подпись района улетает влево и возвращается при разворачивании.
// o.k()→0.1..1, o.setK(k,save), o.setOn(bool), o.later()→bool (бой отложен), o.onLater() — «Начать бой» из губы.
export const DW_K0=.4;
export const dwMaxPx=(vw=innerWidth,vh=innerHeight)=>vw<=700?Math.max(110,Math.min(180,vh*.22)):Math.max(120,Math.min(280,vh*.3));
const RMQ=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
// частицы на DOM (WAAPI): взрыв из точки (x,y) в координатах выбранного слоя. cols — палитра, sp — скорость, g — «падение»
export const dwBurst=(host,x,y,n,{cols=['#ffd84a','#fff'],sp=200,life=700,s=5,g=240,round=.5}={})=>{if(!host)return;for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*6.283,v=sp*(.4+Math.random()*.9),dx=Math.cos(a)*v,dy=Math.sin(a)*v*.8-sp*.25,c=cols[i%cols.length],w=s*(.6+Math.random());
  e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w*(Math.random()<.5?1:.6)}px;background:${c};border-radius:${Math.random()<round?'50%':'1px'};pointer-events:none;box-shadow:0 0 6px ${c}`;host.appendChild(e);
  e.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${dx}px,${dy+g*.5}px) rotate(${Math.round(Math.random()*540)}deg)`,opacity:1,offset:.6},{transform:`translate(${dx*1.1}px,${dy+g}px) rotate(${Math.round(Math.random()*720)}deg)`,opacity:0}],{duration:life*(.7+Math.random()*.6),easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>e.remove()}};
export function makeDistrictWindow(o){ // o: {el, G:()=>G, state:G=>..., hp:G=>0..1, prog:G=>0..1, on:()=>bool, fx:()=>..., onOpen(kind)}
 const el=o.el;let key='',ph=0,lastHit=0,prevHp=null;
 // кусок 34: пока проход на границе не получен, игрок на карте ещё в прошлом районе. r2p26: если бой отложен (later), босс НЕ начинается в фоне!
 const dOf=G=>o.shown?o.shown(G):(G.district||1),pend=G=>o.shown&&dOf(G)!==(G.district||1)?(G.district||1):0,waitBoss=G=>!!(o.later&&o.later()&&dOf(G)===(G.district||1)),stOf=G=>pend(G)||waitBoss(G)?'scenery':o.state(G);
 const draw=(d,st)=>{const G=o.G(),boss=st!=='scenery',hp=o.hp(G),pd=pend(G);ph=phaseOf(hp);
  el.innerHTML=`<div class="dw-sc">${districtLayers(d).map((s,i)=>boss||i!==4?`<div class="dw-l" style="--z:${i}">${[0,1,2,3,4].map(k=>`<div class="dw-t${k%2?' m':''}">${s}</div>`).join('')}</div>`:'').join('')}</div><i class="dw-shade"></i>
   ${boss?`<i class="dw-lb t"></i><i class="dw-lb b"></i><div class="dw-boss" id="dw-boss">${bossSvg(d,{phase:ph})}</div><div class="dw-fxl" id="dw-fx"></div>`:''}
   <div class="dw-info">${crest(d-1,boss?'boss':'cur')}<div><small>РАЙОН ${d} ИЗ 12${boss?' · БОСС':''}</small><b>${esc(DIST[d-1][0])}</b>
    ${boss?`<span class="dw-bn">${esc(DIST[d-1][3])}</span>`:pd?`<span class="dw-pr">граница: ${esc(DIST[pd-1][0])} · нужен проход</span>`:waitBoss(G)?`<span class="dw-pr">босс ждёт: ${esc(DIST[d-1][3])} · нажми карту</span>`:`<span class="dw-pr">к боссу пройдено <em id="dw-pr"></em></span>`}</div></div>
   ${boss?`<div class="dw-hp ${st==='finish'?'fin':''}"><i class="dw-hpf" id="dw-hpf"></i><i class="dw-seg" style="left:33.3%"></i><i class="dw-seg" style="left:66.6%"></i><em>${st==='finish'?'FINISH HIM — нужен разговор с ЛПР':'HP'}</em></div>`:''}
   <button class="dw-open" data-dw="open" title="${boss?'Смотреть арену':'Открыть карту'}">${boss?'Арена ⤢':'Карта ⤢'}</button>
   <button class="dw-ctl" data-dwc="fold" title="Свернуть окно района" aria-label="Свернуть окно района"><svg viewBox="0 0 16 16" width="12" height="12"><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
   <div class="dw-grip" data-dwc="grip" role="slider" tabindex="0" aria-label="Высота окна района" title="Тяни — высота окна. Двойной клик — свернуть"><i></i></div>
   <button class="dw-lip" data-dwc="lip"><svg class="dl-a" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="dl-n"></span></button>`;
  el.dataset.st=st};
 const kOf=()=>Math.max(.1,Math.min(1,o.k?o.k():DW_K0));
 const lip=()=>{const n=el.querySelector('.dl-n');if(!n)return;const G=o.G(),d=dOf(G),st=stOf(G),D=DIST[d-1],pd=pend(G),w=waitBoss(G);
  const t=pd?`${D[0]} · граница: ${DIST[pd-1][0]} ждёт проход · развернуть`:w?`БОСС ЖДЁТ: ${D[3]} · начать бой`:st==='scenery'?`${D[0]} · к боссу пройдено ${Math.round(Math.min(1,o.prog(G))*100)}% · развернуть`:`Босс: ${D[3]} · развернуть`;
  if(n.textContent!==t)n.textContent=t;el.classList.toggle('wait',w)};
 const sync=()=>{const on=o.on();el.style.setProperty('--dwk',kOf().toFixed(3));el.classList.toggle('off',!on);el.classList.toggle('mini',on&&kOf()<.3);
  if(!el.firstChild){const G=o.G();key=dOf(G)+'|'+stOf(G);draw(dOf(G),stOf(G))}lip();if(!on){el.classList.toggle('boss',stOf(o.G())!=='scenery');return}const G=o.G(),d=dOf(G),st=stOf(G),k=d+'|'+st,hp=o.hp(G);
  if(k!==key||(st!=='scenery'&&phaseOf(hp)!==ph)){key=k;draw(d,st)}
  el.classList.toggle('boss',st!=='scenery');el.classList.toggle('fin',st==='finish');
  const f=el.querySelector('#dw-hpf');if(f)f.style.setProperty('--hp',hp);if(st==='scenery')prevHp=null;
  const pr=el.querySelector('#dw-pr');if(pr)pr.textContent=Math.round(Math.min(1,o.prog(G))*100)+'%'};
 const fold=on=>{if(o.fx()!=='off'){el.classList.add('anim');setTimeout(()=>el.classList.remove('anim'),800)}o.setOn&&o.setOn(on);sync()};
 let drag=null;
 el.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-dwc="grip"]');if(!g)return;e.preventDefault();e.stopPropagation();drag={y:e.clientY,k:kOf(),max:dwMaxPx()};el.classList.add('drag');try{g.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(!drag)return;const k=Math.max(.1,Math.min(1,drag.k+(e.clientY-drag.y)/drag.max));o.setK&&o.setK(k,false);el.style.setProperty('--dwk',k.toFixed(3));el.classList.toggle('mini',k<.3)});
 const end=()=>{if(!drag)return;drag=null;el.classList.remove('drag');o.setK&&o.setK(kOf(),true)};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('dblclick',e=>{if(e.target.closest('[data-dwc="grip"]')){e.stopPropagation();fold(false)}});
 el.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-dwc="grip"]');if(!g)return;const st={ArrowUp:-.1,ArrowDown:.1}[e.key];if(st){e.preventDefault();e.stopPropagation();o.setK&&o.setK(Math.max(.1,Math.min(1,kOf()+st)),true);sync()}});
 const hit=cls=>{if(!el.classList.contains('boss'))return;const G=o.G(),kind=hitOf(cls,o.state(G)),b=el.querySelector('#dw-boss'),fx=el.querySelector('#dw-fx');if(!b)return;
  const off=o.fx()==='off'||RMQ.matches,hp=o.hp(G),dmg=prevHp==null?0:Math.round((prevHp-hp)*100);prevHp=hp;
  b.classList.remove('h-scratch','h-hit','h-crit','h-immune');void b.offsetWidth;b.classList.add('h-'+kind);
  for(const [n,ms] of HIT_SND[kind]||[])ms?setTimeout(()=>o.sfx&&o.sfx(n),ms):o.sfx&&o.sfx(n);
  if(!off){
   // всплывающая надпись + урон цифрой
   if(fx){const t=document.createElement('i');t.className='dw-pop '+kind;t.textContent={scratch:'царапина',hit:'УДАР',crit:'КРИТ!',immune:'IMMUNE'}[kind]+(dmg>0&&kind!=='immune'?' −'+dmg+'%':'');fx.appendChild(t);setTimeout(()=>t.remove(),1100)}
   // отдача босса и искры из точки удара
   const r=b.getBoundingClientRect(),R=(fx||el).getBoundingClientRect(),cx=r.left+r.width/2-R.left+(Math.random()-.5)*r.width*.4,cy=r.top+r.height*(.35+Math.random()*.3)-R.top,cols=(BOSSES[dOf(G)-1]||{colors:['#ffd84a','#ff5a1f','#fff']}).colors.concat(['#fff']);
   const N={scratch:5,hit:12,crit:26,immune:3}[kind];
   if(fx)dwBurst(fx,cx,cy,N,{cols:kind==='immune'?['#8aa','#ccd']:cols,sp:kind==='crit'?320:kind==='hit'?240:150,life:kind==='crit'?900:600,s:kind==='crit'?6:4,g:260});
   const kick={scratch:[3,.1],hit:[10,.25],crit:[18,.45],immune:[2,0]}[kind];
   b.animate([{translate:'0 0',filter:'none'},{translate:`${kick[0]}px ${-kick[0]/3}px`,filter:`brightness(${1+kick[1]*2.4})`,offset:.25},{translate:`${-kick[0]*.6}px 0`,offset:.55},{translate:'0 0',filter:'none'}],{duration:kind==='crit'?420:260,easing:'ease-out'});
   if(kind!=='scratch'&&kind!=='immune')el.animate([{translate:'0 0'},{translate:`${kick[0]*.5}px ${kick[0]*.25}px`,offset:.2},{translate:`${-kick[0]*.4}px ${-kick[0]*.2}px`,offset:.5},{translate:'0 0'}],{duration:kind==='crit'?380:220,easing:'ease-out'});
   const hpb=el.querySelector('.dw-hp');if(hpb&&dmg>0)hpb.animate([{filter:'brightness(2.2) saturate(1.8)',transform:'scaleY(1.35)'},{filter:'none',transform:'scaleY(1)'}],{duration:kind==='crit'?520:320,easing:'ease-out'})}
  if(kind==='crit'&&!off){el.classList.remove('crit');void el.offsetWidth;el.classList.add('crit')}lastHit=Date.now()};
 // добивание: стробы, молнии, ударные волны, обломки и угли, пепел, плашка «БОСС УНИЧТОЖЕН», в конце дождь монет-добычи. Тёмная палитра, звук bossdie.
 // Слой на весь экран живёт отдельно от окна (окно перерисуется при смене района).
 const defeat=cb=>{const off=o.fx()==='off'||RMQ.matches;o.sfx&&o.sfx('bossdie');
  if(off){setTimeout(()=>cb&&cb(),250);return}
  el.classList.remove('defeat');void el.offsetWidth;el.classList.add('defeat');
  const d0=dOf(o.G()),b=el.querySelector('#dw-boss'),r=b?b.getBoundingClientRect():el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,bc=(BOSSES[d0-1]||{colors:['#ff5a1f','#ffd84a']}).colors,hot=['#ff8a1f','#ffd84a','#ff5a1f','#fff'],dark=['#1a1a20','#2c2c36','#444452'];
  const L=document.createElement('div');L.setAttribute('aria-hidden','true');L.style.cssText='position:fixed;inset:0;z-index:44;pointer-events:none;overflow:hidden';document.body.appendChild(L);
  const later=(ms,f)=>setTimeout(()=>{if(L.isConnected)f()},ms);
  // стробы: белая вспышка трижды, затем красная виньетка
  [0,130,270].forEach(ms=>later(ms,()=>{const f=document.createElement('div');f.style.cssText='position:absolute;inset:0;background:#fff';L.appendChild(f);f.animate([{opacity:.9},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'}).onfinish=()=>f.remove()}));
  later(300,()=>{const v=document.createElement('div');v.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at '+cx+'px '+cy+'px,rgba(255,120,40,.55),rgba(120,0,0,.45) 55%,transparent 80%)';L.appendChild(v);v.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1400,easing:'ease-out',fill:'forwards'}).onfinish=()=>v.remove()});
  // молнии в босса
  const bolt=(x0)=>{const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('width',innerWidth);s.setAttribute('height',innerHeight);s.style.cssText='position:absolute;inset:0';let pts=[],y=0,x=x0;const n=9;for(let i=0;i<=n;i++){pts.push(x.toFixed(0)+','+y.toFixed(0));y=cy*(i+1)/n;x=x0+(cx-x0)*(i+1)/n+(i<n-1?(Math.random()-.5)*90:0)}
   const pl=document.createElementNS(ns,'polyline');pl.setAttribute('points',pts.join(' '));pl.setAttribute('fill','none');pl.setAttribute('stroke','#fff');pl.setAttribute('stroke-width','3');pl.style.filter='drop-shadow(0 0 8px #9cf) drop-shadow(0 0 18px #fff)';s.appendChild(pl);L.appendChild(s);s.animate([{opacity:1},{opacity:.2,offset:.4},{opacity:1,offset:.5},{opacity:0}],{duration:260,fill:'forwards'}).onfinish=()=>s.remove()};
  [0,110,240].forEach((ms,i)=>later(ms,()=>bolt(cx+(i-1)*220+(Math.random()-.5)*160)));
  // ударные волны
  [0,170,340].forEach(ms=>later(ms+120,()=>{const g=document.createElement('i');g.style.cssText=`position:absolute;left:${cx}px;top:${cy}px;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:4px solid rgba(255,190,110,.95);box-shadow:0 0 30px rgba(255,120,40,.9),inset 0 0 24px rgba(255,120,40,.6)`;L.appendChild(g);g.animate([{transform:'scale(1)',opacity:1},{transform:'scale(30)',opacity:0}],{duration:1000,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).onfinish=()=>g.remove()}));
  // тряска окна, сильная в начале
  el.animate([{translate:'0 0'},{translate:'18px 8px',offset:.06},{translate:'-16px -7px',offset:.16},{translate:'12px 5px',offset:.3},{translate:'-9px -4px',offset:.5},{translate:'5px 2px',offset:.75},{translate:'0 0'}],{duration:1400,easing:'linear'});
  // обломки (тёмные куски + цвета босса), потом угли вверх и пепел вниз
  const boom=(n,sp,o2={})=>dwBurst(L,cx,cy,n,Object.assign({cols:bc.concat(dark),sp,life:1100,s:13,g:520,round:0},o2));
  boom(46,640);later(200,()=>boom(30,520,{cols:hot,s:9,g:360}));later(520,()=>boom(26,420));
  const embers=(n)=>dwBurst(L,cx,cy,n,{cols:hot,sp:260,life:2200,s:4,g:-140});
  embers(60);later(500,()=>embers(60));later(1100,()=>embers(50));
  const ash=n=>{for(let i=0;i<n;i++){const e=document.createElement('i'),w=3+Math.random()*4,x=cx+(Math.random()-.5)*r.width*1.6,y=cy+(Math.random()-.5)*r.height;e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;background:#8a8a94;border-radius:50%;opacity:.8`;L.appendChild(e);e.animate([{transform:'translate(0,0)',opacity:.8},{transform:`translate(${(Math.random()-.5)*60}px,${80+Math.random()*160}px)`,opacity:0}],{duration:1800+Math.random()*1400,delay:Math.random()*600,easing:'ease-in',fill:'forwards'}).onfinish=()=>e.remove()}};
  later(600,()=>ash(70));
  // плашка
  later(550,()=>{const t=document.createElement('div');t.style.cssText='position:absolute;left:0;right:0;top:30%;text-align:center;font:400 clamp(34px,7vw,96px)/1 var(--ct-display,Impact,sans-serif);letter-spacing:.12em;color:#fff;text-shadow:0 0 28px #ff5a1f,0 0 70px #ff2b2b,0 5px 0 #4a0000;white-space:nowrap';t.innerHTML='БОСС УНИЧТОЖЕН<br><span style="font-size:.32em;letter-spacing:.3em;color:#ffb070;text-shadow:0 0 14px #ff5a1f">'+esc(DIST[d0-1][3])+'</span>';L.appendChild(t);
   t.animate([{opacity:0,transform:'scale(1.8)',letterSpacing:'.6em',filter:'blur(8px)'},{opacity:1,transform:'scale(1)',letterSpacing:'.12em',filter:'blur(0)',offset:.16},{opacity:1,transform:'scale(1.03)',offset:.8},{opacity:0,transform:'scale(1.1) translateY(-12px)'}],{duration:2500,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})});
  // добыча: золотой дождь в конце
  later(1500,()=>{for(let i=0;i<34;i++){const e=document.createElement('i'),w=10,x=Math.random()*innerWidth;e.style.cssText=`position:absolute;left:${x}px;top:-20px;width:${w}px;height:${w}px;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd84a 50%,#c28a10);border-radius:50%;box-shadow:0 0 6px #ffd84a`;L.appendChild(e);e.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+40}px) rotate(${Math.round(Math.random()*900)}deg)`,opacity:.9}],{duration:1500+Math.random()*1200,delay:Math.random()*500,easing:'ease-in',fill:'forwards'}).onfinish=()=>e.remove()}});
  setTimeout(()=>{L.remove();el.classList.remove('defeat');cb&&cb()},3900)};
 el.addEventListener('click',e=>{const c=e.target.closest('[data-dwc]');if(c){e.stopPropagation();const k=c.dataset.dwc;if(k==='fold')fold(false);else if(k==='lip'){if(el.classList.contains('wait')&&o.onLater)o.onLater();else fold(true)}return}if(el.classList.contains('off'))return;if(e.target.closest('[data-dw]')||e.target.closest('.dw-sc,.dw-boss'))o.onOpen(el.classList.contains('boss')?'arena':'map')});
 // вход босса после интро: окно «вспыхивает», босс въезжает справа (арена закрылась сама — дайлер снова под рукой)
 const enter=()=>{if(o.fx()==='off')return;el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter');setTimeout(()=>el.classList.remove('enter'),1600)};
 return{sync,hit,defeat,enter,el,fold,_key:()=>key}}
