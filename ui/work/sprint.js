// Спринт 25: полоска перетекает цветом от холодного к горячему, на 21+ «кипит»; белая черта — призрак лучшего спринта.
// Вынесено из work.js (там лимит строк). Кусок 34: шкала «сливается» до нуля на новые игровые сутки и при «Закончить смену».
const SPR_CSS=`/* Накал шкалы спринта: слои и свечение. Живёт в JS, чтобы работало с одним файлом. Всё питается переменными из цикла loop():
   --sp 0..1, --ph/--ph2 фазы, --hb/--hs/--sat/--lig палитра (светлая холодная → насыщенная горячая → вся радуга), --g свечение. */
.wk-spr i{overflow:hidden;isolation:isolate}
.wk-spr i::before{z-index:2}.wk-spr i::after{z-index:3}
.wk-spr i s{position:absolute;inset:0;display:block;text-decoration:none;pointer-events:none;z-index:1;border-radius:inherit}
.wk-spr i .sf-r{background:linear-gradient(90deg,hsl(calc(var(--hb,190) + 0*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 1*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 2*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 3*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 2*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 1*var(--hs,30)) var(--sat,70%) var(--lig,66%)),hsl(calc(var(--hb,190) + 0*var(--hs,30)) var(--sat,70%) var(--lig,66%)));background-size:360px 100%;background-position:calc(var(--ph,0)*1px) 0;opacity:clamp(0,calc((var(--sp,0) - .08)*1.7),.96)}
.wk-spr i .sf-s{background:linear-gradient(105deg,transparent 0 38%,rgba(255,255,255,.85) 50%,transparent 62%);background-size:140px 100%;background-position:calc(var(--ph2,0)*1px) 0;opacity:clamp(0,calc((var(--sp,0) - .35)*1.6),.8)}
.wk-spr.live{box-shadow:inset 0 0 0 1px #243024,inset 0 2px 4px rgba(0,0,0,.6),0 0 calc(var(--g,0)*32px) calc(var(--g,0)*5px) hsl(var(--hb,190) 100% 58% / calc(var(--g,0)*.9))}
.wk-spr-em{position:fixed;z-index:46;pointer-events:none;border-radius:50%}
.wk-spr-ring{position:fixed;z-index:46;pointer-events:none;border-radius:50%;border:3px solid rgba(255,230,150,.95);box-shadow:0 0 24px rgba(255,200,80,.8),inset 0 0 18px rgba(255,200,80,.5)}`;
const injectCss=()=>{if(typeof document==='undefined'||document.getElementById('spr-css'))return;const s=document.createElement('style');s.id='spr-css';s.textContent=SPR_CSS;document.head.appendChild(s)};
export const SPR_H=(p)=>[Math.round(190-p*150),Math.round(165-p*140)];
// Кадр слива: left — сколько было в шкале, q — время 0..1 (падает с ускорением, как предмет). Чистая функция — для тестов.
export const drainFrame=(left,q,SPRINT=25)=>{const k=1-Math.pow(Math.max(0,Math.min(1,q)),2.2),n=Math.round(left*k),p=Math.min(1,left*k/SPRINT),[h1,h2]=SPR_H(p);return{n,p,h1,h2}};
export const sprSpread=sp=>Math.round(30+270*Math.pow(Math.max(0,Math.min(1,(sp-.3)/.7)),1.2)); // разброс оттенков радужного слоя: от 2–3 близких цветов до полной радуги
export const sprHeatLevel=(n,SPRINT=25)=>{const p=Math.min(1,Math.max(0,n)/SPRINT);return p>=.84?3:p>=.56?2:p>=.28?1:0};
export function makeSprint({d,save,S,J,toast,persistGame,mmss,SPRINT,sfx=()=>{}}){
 injectCss();
 const $=(s,r=document)=>r.querySelector(s);let sprPrev=-1,busy=0;
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Плавный накал: один rAF-цикл ведёт сглаженный прогресс sp и фазы, а CSS (k34.css) рисует слои. Никаких ступенек p1/p2/p3.
 let raf=0,sp=0,ph=0,ph2=0,pp=0,last=0,shakeAt=0,shakeEnd=0,shakeAmp=0,shakeLen=300,sparkAt=0,drainP=0;
 const loop=t=>{raf=0;const el=$('#spr');if(!el)return;const st=el.style,dt=last?Math.min(.1,(t-last)/1000):.016;last=t;
  const live=S.fx!=='off'&&!reduce()&&!document.hidden,n=d.ses.sprint|0,tg=busy?drainP:Math.min(1,n/SPRINT);
  sp=busy?tg:sp+(tg-sp)*Math.min(1,dt*(tg>sp?2.6:5));if(Math.abs(tg-sp)<.002)sp=tg;
  st.setProperty('--sp',sp.toFixed(3));if(!busy){const[h1,h2]=SPR_H(sp);st.setProperty('--h1',String(h1));st.setProperty('--h2',String(h2))}
  if(!live||sp<=0){el.classList.remove('live');if(st.transform)st.transform='';if(sp!==tg)raf=requestAnimationFrame(loop);else last=0;return}
  el.classList.add('live');
  ph=(ph+dt*(70+520*Math.pow(sp,1.2)))%360;ph2=(ph2+dt*(110+700*sp))%140;pp+=dt*(.6+2.8*sp)*6.2832;
  const pl=.5+.5*Math.sin(pp),g=Math.pow(sp,1.6)*(.68+.32*pl),hb=(((195-sp*215+14*Math.sin(t/650))%360)+360)%360,sat=Math.round(68+32*sp),lig=Math.round(68-12*sp);
  st.setProperty('--ph',ph.toFixed(1));st.setProperty('--ph2',ph2.toFixed(1));st.setProperty('--g',g.toFixed(3));st.setProperty('--hb',hb.toFixed(1));st.setProperty('--hs',String(sprSpread(sp)));st.setProperty('--sat',sat+'%');st.setProperty('--lig',lig+'%');
  // с 20/25 шкала время от времени дрожит (короткие приступы, чем ближе к 25 — тем чаще и сильнее)
  if(sp>=.8){const q=(sp-.8)/.2;
   if(t>=shakeAt&&t>=shakeEnd){shakeLen=260+q*240;shakeEnd=t+shakeLen;shakeAmp=.5+q*1.3;shakeAt=shakeEnd+(1100+Math.random()*2400)*(1.25-q*.6)}
   if(t<shakeEnd){const k=(shakeEnd-t)/shakeLen;st.transform=`translate(${((Math.random()-.5)*2*shakeAmp*k).toFixed(2)}px,${((Math.random()-.5)*shakeAmp*k).toFixed(2)}px)`}else if(st.transform)st.transform=''}
  else if(st.transform)st.transform='';
  // с 12/25 от заливки поднимаются тёплые огоньки (чем выше накал — тем их больше и ярче)
  if(sp>=.5&&t>=sparkAt){sparkAt=t+Math.max(70,420-sp*340)+Math.random()*120;const f=$('#spr-f'),r=el.getBoundingClientRect(),fr=f?f.getBoundingClientRect():r,e=document.createElement('i');e.className='wk-spr-em';
   const w=2+Math.random()*(2+sp*2.5),x=fr.left+8+Math.random()*Math.max(4,fr.width-16),c=`hsl(${Math.round(hb+Math.random()*hs*1.2)} 100% ${62+Math.round(sp*10)}%)`;
   e.style.cssText=`left:${x}px;top:${r.top+r.height*.4}px;width:${w}px;height:${w}px;background:${c};box-shadow:0 0 ${6+sp*8}px ${c}`;document.body.appendChild(e);
   e.animate([{transform:'translate(0,0) scale(1)',opacity:0},{transform:`translate(${(Math.random()-.5)*10}px,-8px) scale(1)`,opacity:1,offset:.2},{transform:`translate(${(Math.random()-.5)*26}px,${-(16+Math.random()*(18+sp*26))}px) scale(.3)`,opacity:0}],{duration:700+Math.random()*700,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()}
  raf=requestAnimationFrame(loop)};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 const sprUi=()=>{const el=$('#spr');if(!el||busy)return;const n=d.ses.sprint|0,p=Math.min(1,n/SPRINT),f=$('#spr-f');
  if(f&&!f.firstChild)f.innerHTML='<s class="sf-r"></s><s class="sf-s"></s>';
  if(n!==sprPrev){f.style.width=(p*100)+'%';$('#spr-t').textContent=`${n} / ${SPRINT}`;if(n>sprPrev&&sprPrev>=0&&S.fx!=='off'){el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick')}sprPrev=n}
  kick();
  // Белая отметка призрака лучшего спринта показывается только если идёт свежий спринт (spStart валиден и не устарел)
  const g=$('#spr-g'),best=save.sprintBest,st0=d.ses.spStart,elapsed=st0?Date.now()-st0:-1;
  const showGhost=!!(best>0&&n>=1&&st0>0&&elapsed>0&&elapsed<=Math.min(best*1.15,45*60e3));
  if(!showGhost){g.style.display='none';el.classList.remove('ahead','behind');return}
  const gp=Math.min(SPRINT,SPRINT*elapsed/best);g.style.display='block';g.style.left=(gp/SPRINT*100).toFixed(1)+'%';g.title=`Темп лучшего спринта: ${Math.round(gp)} / ${SPRINT}`;el.classList.toggle('ahead',n>=gp);el.classList.toggle('behind',n<gp)};
 const sprintFx=ms=>{const el=$('#spr');if(ms&&ms.ms>0&&(!save.sprintBest||ms.ms<save.sprintBest)){const old=save.sprintBest;save.sprintBest=ms.ms;persistGame();if(old)setTimeout(()=>toast('Лучший спринт: '+mmss(ms.ms/1000)+' (было '+mmss(old/1000)+')','gold'),1600)}
  if(!el||S.fx==='off')return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');const r=el.getBoundingClientRect(),W=['CLEAR!','SMASHED!','BOOM!','NICE!','ON FIRE!','НЕ ОСТАНАВЛИВАЙСЯ'],cx=r.left+r.width/2,cy=r.top+r.height/2;
  sfx('sprintblast');
  // две ударные волны из шкалы, световая полоса по всей длине и золотая вспышка по краям экрана
  [0,160].forEach(d=>{const g=document.createElement('i');g.className='wk-spr-ring';g.style.cssText=`left:${cx}px;top:${cy}px;width:30px;height:30px;margin:-15px 0 0 -15px`;document.body.appendChild(g);g.animate([{transform:'scale(1)',opacity:.95},{transform:'scale(26)',opacity:0}],{duration:900,delay:d,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=()=>g.remove()});
  const sw=document.createElement('i');sw.className='wk-spr-em';sw.style.cssText=`left:${r.left}px;top:${r.top-2}px;width:${r.width}px;height:${r.height+4}px;border-radius:99px;background:linear-gradient(100deg,transparent 30%,#fff 50%,transparent 70%);background-size:60% 100%;background-repeat:no-repeat;mix-blend-mode:screen`;document.body.appendChild(sw);sw.animate([{backgroundPosition:'-60% 0',opacity:1},{backgroundPosition:'160% 0',opacity:1}],{duration:700,easing:'ease-in-out'}).onfinish=()=>sw.remove();
  const vg=document.createElement('i');vg.className='wk-spr-em';vg.style.cssText='inset:0;border-radius:0;background:radial-gradient(ellipse at center,transparent 45%,rgba(255,200,60,.55) 100%)';document.body.appendChild(vg);vg.animate([{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>vg.remove();
  const cols=['#ffd84a','#ff5a1f','#39ff14','#3ad7ff','#ff2bd6','#fff'];
  [0,140,300].forEach((d,i)=>setTimeout(()=>{J.burst&&J.burst(cx+(i-1)*r.width*.22,cy,70-i*14,{cols,speed:520+i*80,g:520,life:1.15,r:2.8,s:'spark'})},d));
  J.burst&&J.burst(r.left+6,cy,34,{cols:['#ffd84a','#fff'],dir:-2.4,spread:1,speed:460,g:520,life:.95,r:2.3});
  J.burst&&J.burst(r.right-6,cy,34,{cols:['#ffd84a','#fff'],dir:-.74,spread:1,speed:460,g:520,life:.95,r:2.3});
  const b=document.createElement('div');b.className='wk-sprban';b.textContent=W[Math.random()*W.length|0];document.body.appendChild(b);setTimeout(()=>b.remove(),2100);setTimeout(()=>{sprPrev=-1;sprUi()},1700)};
 // слив шкалы: left — сколько было. Ждёт, пока закрыты окна (итог смены и т. п.), чтобы анимацию было видно.
 const drain=(left,why)=>{if(!(left>0))return;let tries=0;const go=()=>{if(document.querySelector('.wk-ov.open')&&++tries<150){setTimeout(go,400);return}
   const el=$('#spr'),f=$('#spr-f'),t=$('#spr-t'),g=$('#spr-g');if(!el||!f){sprPrev=-1;return}
   const quick=S.fx==='off'||reduce()||document.hidden,D=quick?350:1500,t0=performance.now();busy=1;drainP=Math.min(1,left/SPRINT);kick();el.classList.add('drain');el.classList.remove('ahead','behind');if(g)g.style.display='none';
   if(!quick)sfx('whoosh');
   const done=()=>{if(!busy)return;busy=0;el.classList.remove('drain');sprPrev=-1;sprUi();toast(why==='shift'?'Смена закрыта: неполный спринт сгорел, шкала с нуля':'Новые игровые сутки: шкала спринта с нуля')};
   const step=now=>{if(!busy)return;const q=Math.min(1,(now-t0)/D),fr=drainFrame(left,q,SPRINT);f.style.width=(fr.p*100)+'%';drainP=fr.p;el.style.setProperty('--h1',String(fr.h1));el.style.setProperty('--h2',String(fr.h2));t.textContent=fr.n+' / '+SPRINT;if(q<1)requestAnimationFrame(step);else done()};
   if(quick)setTimeout(done,D);else{requestAnimationFrame(step);setTimeout(done,D+400)}};setTimeout(go,why==='shift'?200:0)};
 return{ui:sprUi,fx:sprintFx,drain,busy:()=>!!busy}}
