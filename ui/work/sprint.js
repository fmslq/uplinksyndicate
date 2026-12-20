// Спринт 25: полоска перетекает цветом от холодного к горячему, на 21+ «кипит»; белая черта — призрак лучшего спринта.
// Вынесено из work.js (там лимит строк). Кусок 34: шкала «сливается» до нуля на новые игровые сутки и при «Закончить смену».
export const SPR_H=(p)=>[Math.round(190-p*150),Math.round(165-p*140)];
// Кадр слива: left — сколько было в шкале, q — время 0..1 (падает с ускорением, как предмет). Чистая функция — для тестов.
export const drainFrame=(left,q,SPRINT=25)=>{const k=1-Math.pow(Math.max(0,Math.min(1,q)),2.2),n=Math.round(left*k),p=Math.min(1,left*k/SPRINT),[h1,h2]=SPR_H(p);return{n,p,h1,h2}};
export const sprHeatLevel=(n,SPRINT=25)=>{const p=Math.min(1,Math.max(0,n)/SPRINT);return p>=.84?3:p>=.56?2:p>=.28?1:0};
export function makeSprint({d,save,S,J,toast,persistGame,mmss,SPRINT,sfx=()=>{}}){
 const $=(s,r=document)=>r.querySelector(s);let sprPrev=-1,busy=0;
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sprUi=()=>{const el=$('#spr');if(!el||busy)return;const n=d.ses.sprint|0,p=Math.min(1,n/SPRINT),f=$('#spr-f'),lv=sprHeatLevel(n,SPRINT);
  if(n!==sprPrev){f.style.width=(p*100)+'%';el.style.setProperty('--h1',String(Math.round(190-p*150)));el.style.setProperty('--h2',String(Math.round(165-p*140)));el.style.setProperty('--sp',p.toFixed(3));$('#spr-t').textContent=`${n} / ${SPRINT}`;el.classList.toggle('heat',n>=SPRINT-4);el.classList.toggle('p1',lv===1);el.classList.toggle('p2',lv===2);el.classList.toggle('p3',lv>=3);if(n>sprPrev&&sprPrev>=0&&S.fx!=='off'){el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick')}sprPrev=n}
  // Белая отметка призрака лучшего спринта показывается только если идёт свежий спринт (spStart валиден и не устарел)
  const g=$('#spr-g'),best=save.sprintBest,st0=d.ses.spStart,elapsed=st0?Date.now()-st0:-1;
  const showGhost=!!(best>0&&n>=1&&st0>0&&elapsed>0&&elapsed<=Math.min(best*1.15,45*60e3));
  if(!showGhost){g.style.display='none';el.classList.remove('ahead','behind');return}
  const gp=Math.min(SPRINT,SPRINT*elapsed/best);g.style.display='block';g.style.left=(gp/SPRINT*100).toFixed(1)+'%';g.title=`Темп лучшего спринта: ${Math.round(gp)} / ${SPRINT}`;el.classList.toggle('ahead',n>=gp);el.classList.toggle('behind',n<gp)};
 const sprintFx=ms=>{const el=$('#spr');if(ms&&ms.ms>0&&(!save.sprintBest||ms.ms<save.sprintBest)){const old=save.sprintBest;save.sprintBest=ms.ms;persistGame();if(old)setTimeout(()=>toast('Лучший спринт: '+mmss(ms.ms/1000)+' (было '+mmss(old/1000)+')','gold'),1600)}
  if(!el||S.fx==='off')return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');const r=el.getBoundingClientRect(),W=['CLEAR!','SMASHED!','BOOM!','NICE!','ON FIRE!','НЕ ОСТАНАВЛИВАЙСЯ'];
  J.burst&&J.burst(r.left+r.width/2,r.top+r.height/2,64,{cols:['#ffd84a','#ff5a1f','#39ff14','#3ad7ff','#fff'],speed:480,g:520,life:1.05,r:2.6,s:'spark'});
  J.burst&&J.burst(r.left+6,r.top+r.height/2,26,{cols:['#ffd84a','#fff'],dir:-2.4,spread:1,speed:420,g:520,life:.9,r:2.2});
  J.burst&&J.burst(r.right-6,r.top+r.height/2,26,{cols:['#ffd84a','#fff'],dir:-.74,spread:1,speed:420,g:520,life:.9,r:2.2});
  const b=document.createElement('div');b.className='wk-sprban';b.textContent=W[Math.random()*W.length|0];document.body.appendChild(b);setTimeout(()=>b.remove(),2100);setTimeout(()=>{sprPrev=-1;sprUi()},1700)};
 // слив шкалы: left — сколько было. Ждёт, пока закрыты окна (итог смены и т. п.), чтобы анимацию было видно.
 const drain=(left,why)=>{if(!(left>0))return;let tries=0;const go=()=>{if(document.querySelector('.wk-ov.open')&&++tries<150){setTimeout(go,400);return}
   const el=$('#spr'),f=$('#spr-f'),t=$('#spr-t'),g=$('#spr-g');if(!el||!f){sprPrev=-1;return}
   const quick=S.fx==='off'||reduce()||document.hidden,D=quick?350:1500,t0=performance.now();busy=1;el.classList.add('drain');el.classList.remove('heat','ahead','behind');if(g)g.style.display='none';
   if(!quick)sfx('whoosh');
   const done=()=>{if(!busy)return;busy=0;el.classList.remove('drain');sprPrev=-1;sprUi();toast(why==='shift'?'Смена закрыта: неполный спринт сгорел, шкала с нуля':'Новые игровые сутки: шкала спринта с нуля')};
   const step=now=>{if(!busy)return;const q=Math.min(1,(now-t0)/D),fr=drainFrame(left,q,SPRINT);f.style.width=(fr.p*100)+'%';el.style.setProperty('--h1',String(fr.h1));el.style.setProperty('--h2',String(fr.h2));t.textContent=fr.n+' / '+SPRINT;if(q<1)requestAnimationFrame(step);else done()};
   if(quick)setTimeout(done,D);else{requestAnimationFrame(step);setTimeout(done,D+400)}};setTimeout(go,why==='shift'?200:0)};
 return{ui:sprUi,fx:sprintFx,drain,busy:()=>!!busy}}
