// Спринт 25: полоска перетекает цветом от холодного к горячему, на 21+ «кипит»; белая черта — призрак лучшего спринта.
// Вынесено из work.js (там лимит строк). Кусок 34: шкала «сливается» до нуля на новые игровые сутки и при «Закончить смену».
const SPR_CSS=`/* Шкала спринта 0–25 (r2p26 v3). Принципы: одно семейство цвета на стадию (холодный пастельный → зелёный → лайм → золото → оранжевый),
   рост через яркость/насыщенность/свечение, один мягкий блик, «дыхание» и редкая дрожь у самого края. Всё на CSS-анимациях, без покадрового JS.
   Стадии st1…st5 ставит sprUi() по числу звонков; цвета (--h1/--h2/--sa/--la) плавно переезжают за счёт @property. */
@property --h1{syntax:'<number>';inherits:true;initial-value:190}
@property --h2{syntax:'<number>';inherits:true;initial-value:165}
@property --sa{syntax:'<number>';inherits:true;initial-value:60}
@property --la{syntax:'<number>';inherits:true;initial-value:64}
.wk-spr{transition:--h1 .7s ease,--h2 .7s ease,--sa .7s ease,--la .7s ease}
.wk-spr.drain{transition:none}
.wk-spr i{overflow:hidden;isolation:isolate;background:linear-gradient(90deg,hsl(var(--h1) calc(var(--sa)*1%) calc(var(--la)*1%)),hsl(var(--h2) calc(var(--sa)*1% + 8%) calc(var(--la)*1% + 6%)))}
.wk-spr i::before{z-index:2}.wk-spr i::after{z-index:3}
.wk-spr i s{position:absolute;top:0;bottom:0;left:0;width:34%;display:block;text-decoration:none;pointer-events:none;z-index:1;opacity:0;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55) 50%,transparent);transform:translateX(-130%)}
/* ячейки: 25 делений, залитые «горят», с зазорами */
.wk-spr{z-index:0}
.wk-spr::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;border-radius:inherit;background:repeating-linear-gradient(90deg,transparent 0 calc(4% - 1.5px),rgba(5,8,6,.55) calc(4% - 1.5px) 4%)}
.wk-spr b{z-index:2}
/* энергия внутри заливки: косые полосы плывут вправо (только transform → дёшево); с ростом стадии быстрее и ярче */
.wk-spr i s.sf-e{left:-28px;width:calc(100% + 28px);background:linear-gradient(105deg,transparent 0 34%,rgba(255,255,255,.26) 50%,transparent 66% 100%);background-size:28px 100%;background-repeat:repeat-x;transform:none;opacity:0}
@keyframes sprFlow{to{transform:translateX(28px)}}
.wk-spr.st2:not(.drain) i s.sf-e{opacity:.45;animation:sprFlow 1.7s linear infinite}
.wk-spr.st3:not(.drain) i s.sf-e{opacity:.65;animation:sprFlow 1.1s linear infinite}
.wk-spr.st4:not(.drain) i s.sf-e{opacity:.85;animation:sprFlow .75s linear infinite}
.wk-spr.st5:not(.drain) i s.sf-e{opacity:1;animation:sprFlow .5s linear infinite}
.wk-spr.st5:not(.drain) i{filter:brightness(1.14) saturate(1.2)}
/* головка заливки: светящаяся точка на краю, вспыхивает на каждом звонке */
.wk-spr i s.sf-h{left:auto;right:-2px;width:22px;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.75) 28%,rgba(255,255,255,0) 70%);transform:none;opacity:.7;z-index:4}
@keyframes sprSheen{0%{transform:translateX(-130%);opacity:1}55%,100%{transform:translateX(340%);opacity:1}}
@keyframes sprGlow{0%,100%{box-shadow:inset 0 0 0 1px #243024,inset 0 2px 4px rgba(0,0,0,.6),0 0 6px hsl(var(--h2) 90% 55%/.25)}50%{box-shadow:inset 0 0 0 1px #243024,inset 0 2px 4px rgba(0,0,0,.6),0 0 16px 1px hsl(var(--h2) 95% 58%/.6)}}
@keyframes sprTremor{0%,84%,100%{transform:none}86%{transform:translate(1px,0)}88%{transform:translate(-1px,.5px)}90%{transform:translate(1px,-.5px)}92%{transform:translate(-.6px,0)}94%{transform:translate(.4px,0)}}
.wk-spr.st2:not(.pop):not(.drain) i s{animation:sprSheen 3.4s ease-in-out infinite}
.wk-spr.st3:not(.pop):not(.drain) i s{animation:sprSheen 2.6s ease-in-out infinite}
.wk-spr.st4:not(.pop):not(.drain) i s{animation:sprSheen 2s ease-in-out infinite}
.wk-spr.st5:not(.pop):not(.drain) i s{animation:sprSheen 1.5s ease-in-out infinite}
.wk-spr.st3:not(.pop):not(.drain){animation:sprGlow 3.2s ease-in-out infinite}
.wk-spr.st4:not(.pop):not(.drain){animation:sprGlow 2.2s ease-in-out infinite}
.wk-spr.st5:not(.pop):not(.drain){animation:sprGlow 1.4s ease-in-out infinite,sprTremor 4.2s linear infinite}
.wk-spr-em{position:fixed;z-index:46;pointer-events:none;border-radius:50%}
.wk-spr-ring{position:fixed;z-index:46;pointer-events:none;border-radius:50%;border:3px solid rgba(255,230,150,.95);box-shadow:0 0 24px rgba(255,200,80,.8),inset 0 0 18px rgba(255,200,80,.5)}`;
const injectCss=()=>{if(typeof document==='undefined'||document.getElementById('spr-css'))return;const s=document.createElement('style');s.id='spr-css';s.textContent=SPR_CSS;document.head.appendChild(s)};
export const SPR_H=(p)=>[Math.round(190-p*150),Math.round(165-p*150)];
// Кадр слива: left — сколько было в шкале, q — время 0..1 (падает с ускорением, как предмет). Чистая функция — для тестов.
export const drainFrame=(left,q,SPRINT=25)=>{const k=1-Math.pow(Math.max(0,Math.min(1,q)),2.2),n=Math.round(left*k),p=Math.min(1,left*k/SPRINT),[h1,h2]=SPR_H(p);return{n,p,h1,h2}};
export const sprSpread=sp=>Math.round(30+270*Math.pow(Math.max(0,Math.min(1,(sp-.3)/.7)),1.2)); // разброс оттенков радужного слоя: от 2–3 близких цветов до полной радуги
// стадия накала 0–5 по числу звонков: 1–6 холодная, 7–12 зелёная, 13–18 золотая, 19–22 оранжевая, 23–24 «белый жар»
export const sprStage=(n,SPRINT=25)=>{if(!(n>0))return 0;const p=Math.min(1,n/SPRINT);return p<=.24?1:p<=.48?2:p<=.72?3:p<=.9?4:5};
export const sprHeatLevel=(n,SPRINT=25)=>{const p=Math.min(1,Math.max(0,n)/SPRINT);return p>=.84?3:p>=.56?2:p>=.28?1:0};
export function makeSprint({d,save,S,J,toast,persistGame,mmss,SPRINT,sfx=()=>{}}){
 injectCss();
 const $=(s,r=document)=>r.querySelector(s);let sprPrev=-1,busy=0;
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Накал: стадии и цвета ставятся только при смене числа звонков; дальше работают CSS-анимации (никакого покадрового JS — раньше лагало).
 let emT=0;
 // Заряд на каждый звонок: вспышка головки, световая волна по заливке, кольцо и искры от края. Чем выше стадия, тем больше и ярче (1–6 — только волна и кольцо).
 const charge=(el,f,stg,n)=>{if(reduce()||document.hidden)return;
  const h=f.querySelector('.sf-h'),s=f.querySelector('.sf-s'),r=el.getBoundingClientRect(),fr=f.getBoundingClientRect(),hx=fr.right-3,hy=r.top+r.height/2,hue=+getComputedStyle(el).getPropertyValue('--h2')||40;
  h&&h.animate([{opacity:1,transform:'scale(.7)'},{opacity:.7,transform:'scale(2.4)'},{opacity:.7,transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  s&&s.animate([{transform:'translateX(-130%)',opacity:1},{transform:'translateX(340%)',opacity:1}],{duration:440,easing:'ease-out'});
  const ring=(size,ms,w=2)=>{const g=document.createElement('i');g.className='wk-spr-em';g.style.cssText=`left:${hx}px;top:${hy}px;width:12px;height:12px;margin:-6px 0 0 -6px;border:${w}px solid hsl(${hue} 100% 70%);box-shadow:0 0 10px hsl(${hue} 100% 60%)`;document.body.appendChild(g);g.animate([{transform:'scale(1)',opacity:.9},{transform:`scale(${size/12})`,opacity:0}],{duration:ms,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).onfinish=()=>g.remove()};
  ring(26+stg*9,420+stg*40);if(n%5===0){ring(70+stg*10,700,3);setTimeout(()=>ring(46,500),120)}
  const sp=[0,0,3,6,10,14][stg];for(let i=0;i<sp;i++){const e=document.createElement('i');e.className='wk-spr-em';const w=2+Math.random()*1.6,c=`hsl(${hue+Math.round((Math.random()-.5)*30)} 100% ${66+Math.round(Math.random()*14)}%)`,a=-Math.PI*(.15+Math.random()*.7),v=16+Math.random()*(14+stg*5);
   e.style.cssText=`left:${hx}px;top:${hy}px;width:${w}px;height:${w}px;background:${c};box-shadow:0 0 6px ${c}`;document.body.appendChild(e);
   e.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v}px)`,opacity:0}],{duration:380+Math.random()*260,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).onfinish=()=>e.remove()}
  if(stg>=4)el.animate([{transform:'scaleY(1)'},{transform:'scaleY(1.28)',offset:.3},{transform:'scaleY(1)'}],{duration:200,easing:'ease-out'});
  const tx=el.querySelector('b');tx&&stg>=2&&tx.animate([{transform:'scale(1)'},{transform:'scale(1.32)',offset:.3},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})};

 const setHue=(p,el)=>{const[h1,h2]=SPR_H(p),st=el.style;st.setProperty('--h1',String(h1));st.setProperty('--h2',String(h2));st.setProperty('--sa',String(Math.round(58+42*p)));st.setProperty('--la',String(Math.round(66-14*p)))};
 // тёплые огоньки от заливки на стадиях 3–5 (редко, по одному)
 const ember=()=>{const el=$('#spr');if(!el||busy||document.hidden||S.fx==='off'||reduce())return;const stg=sprStage(d.ses.sprint|0,SPRINT);if(stg<3)return;
  const f=$('#spr-f'),r=el.getBoundingClientRect(),fr=f?f.getBoundingClientRect():r,e=document.createElement('i');e.className='wk-spr-em';const w=2+Math.random()*2,x=fr.left+8+Math.random()*Math.max(4,fr.width-16),c=`hsl(${35+Math.round(Math.random()*20)} 100% ${62+stg*3}%)`;
  e.style.cssText=`left:${x}px;top:${r.top+r.height*.4}px;width:${w}px;height:${w}px;background:${c};box-shadow:0 0 ${5+stg*2}px ${c}`;document.body.appendChild(e);
  e.animate([{transform:'translate(0,0) scale(1)',opacity:0},{transform:`translate(${(Math.random()-.5)*8}px,-7px) scale(1)`,opacity:1,offset:.2},{transform:`translate(${(Math.random()-.5)*18}px,${-(14+Math.random()*(8+stg*6))}px) scale(.3)`,opacity:0}],{duration:800+Math.random()*500,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()};
 const emTimer=stg=>{clearInterval(emT);emT=0;if(stg>=3)emT=setInterval(ember,stg===3?900:stg===4?560:340)};
 const sprUi=()=>{const el=$('#spr');if(!el||busy)return;const n=d.ses.sprint|0,p=Math.min(1,n/SPRINT),f=$('#spr-f');
  if(f&&!f.firstChild)f.innerHTML='<s class="sf-s"></s><s class="sf-e"></s><s class="sf-h"></s>';
  if(n!==sprPrev){const stg=sprStage(n,SPRINT);f.style.width=(p*100)+'%';$('#spr-t').textContent=`${n} / ${SPRINT}`;setHue(p,el);
   for(let k=0;k<=5;k++)el.classList.toggle('st'+k,k===stg);
   if(n>sprPrev&&sprPrev>=0&&S.fx!=='off'){el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick');charge(el,f,stg,n);sfx('sprn'+n)}
   emTimer(stg);sprPrev=n}
  // «призрак лучшего спринта» убран: белая черта ползла по времени даже когда ты не звонишь и сбивала с толку
  const g=$('#spr-g');if(g)g.style.display='none';el.classList.remove('ahead','behind')};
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
   const quick=S.fx==='off'||reduce()||document.hidden,D=quick?350:1500,t0=performance.now();busy=1;clearInterval(emT);emT=0;el.classList.add('drain');for(let k=0;k<=5;k++)el.classList.remove('st'+k);el.classList.remove('ahead','behind');if(g)g.style.display='none';
   if(!quick)sfx('whoosh');
   const done=()=>{if(!busy)return;busy=0;el.classList.remove('drain');sprPrev=-1;sprUi();toast(why==='shift'?'Смена закрыта: неполный спринт сгорел, шкала с нуля':'Новые игровые сутки: шкала спринта с нуля')};
   const step=now=>{if(!busy)return;const q=Math.min(1,(now-t0)/D),fr=drainFrame(left,q,SPRINT);f.style.width=(fr.p*100)+'%';setHue(fr.p,el);t.textContent=fr.n+' / '+SPRINT;if(q<1)requestAnimationFrame(step);else done()};
   if(quick)setTimeout(done,D);else{requestAnimationFrame(step);setTimeout(done,D+400)}};setTimeout(go,why==='shift'?200:0)};
 return{ui:sprUi,fx:sprintFx,drain,busy:()=>!!busy}}
