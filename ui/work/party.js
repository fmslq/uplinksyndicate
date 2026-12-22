// Праздники на 25 (спринт), 100 (сотня ×3) и 200+ (двойная сотня+ — ещё жарче).
// Конфетти и салюты на canvas поверх экрана, не мешает кликам. Уважает S.fx==='off', prefers-reduced-motion, скрытую вкладку.
export const partyKind=n=>n>0&&n%200===0?'double':n>0&&n%100===0?'hundred':'sprint';
export const partyLevel=n=>n>0&&n%200===0?Math.min(4,2+Math.floor(n/200)):n>0&&n%100===0?Math.min(4,1+Math.floor(n/100)):1;
export const partyMs=lvl=>lvl<=1?3400:lvl===2?6800:lvl===3?8600:9800;
export const partyMsFor=n=>{const k=partyKind(n);return k==='sprint'?3400:k==='hundred'?6800:9200};
export const partyCount=lvl=>lvl<=1?180:lvl===2?520:lvl===3?780:980;
export const partyTextFor=n=>{const k=partyKind(n);
 if(k==='sprint')return{t:'СПРИНТ '+n,s:'Ещё двадцать пять подряд. Держи темп.'};
 if(k==='hundred'){const h=Math.floor(n/100);return{t:h===1?'СОТНЯ':h+' СОТЕН',s:h===1?'Сто звонков за смену. Это уже серьёзная линия.':'Линия раскалена до предела.'}}
 const h=Math.floor(n/100);return{t:h===2?'ДВЕ СОТНИ':h+' СОТЕН',s:'Безумный темп. Весь город слышит тебя.'}};
export const partyText=lvl=>({t:['СПРИНТ','СОТНЯ','ДВЕ СОТНИ','ЛЕГЕНДА'][Math.min(4,Math.max(1,lvl))-1],s:['Двадцать пять подряд.','Сто звонков за смену. Дальше — только жарче.','Две сотни. Линия раскалена докрасна.','Это уже не смена, а легенда.'][Math.min(4,Math.max(1,lvl))-1]});
const COLS=['#ffd84a','#ff5a1f','#39ff14','#3ad7ff','#ff2bd6','#ffffff','#ffb020'];
export function makeParty({sfx=()=>{},fx=()=>'full',mount=document.body}){
 let cv=null,raf=0,banner=null,endT=0,doneCb=null;
 const finish=()=>{const cb=doneCb;doneCb=null;cancelAnimationFrame(raf);raf=0;clearTimeout(endT);if(cv){cv.remove();cv=null}if(banner){banner.remove();banner=null}cb&&cb()};
 const stop=()=>{doneCb=null;cancelAnimationFrame(raf);raf=0;clearTimeout(endT);if(cv){cv.remove();cv=null}if(banner){banner.remove();banner=null}};
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const play=(n,onDone)=>{stop();doneCb=onDone||null;const k=partyKind(n),lvl=k==='sprint'?1:k==='hundred'?2:3,T=partyTextFor(n),D=partyMsFor(n),quiet=fx()==='off'||reduce()||document.hidden;
  sfx(k==='sprint'?'levelup':k==='hundred'?'party2':'party3');
  if(k!=='sprint'&&!quiet){sfx('hundredhit');[0,180,360].slice(0,k==='double'?3:2).forEach(ms=>setTimeout(()=>{const g=document.createElement('i');g.setAttribute('aria-hidden','true');g.style.cssText=`position:fixed;z-index:44;pointer-events:none;left:50%;top:50%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:5px solid rgba(255,230,150,.95);box-shadow:0 0 40px rgba(255,200,80,.9),inset 0 0 30px rgba(255,120,40,.6)`;mount.appendChild(g);g.animate([{transform:'scale(1)',opacity:1},{transform:'scale(40)',opacity:0}],{duration:1300,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).onfinish=()=>g.remove()},ms))}
  banner=document.createElement('div');banner.className='pty-ban l'+lvl+(k==='double'?' dbl':k==='sprint'?' spr':'')+(quiet?' quiet':'');banner.setAttribute('role','status');
  banner.innerHTML=`<b>${n}</b><strong>${T.t}</strong><span>${T.s}</span>`;banner.style.setProperty('--d',D+'ms');mount.appendChild(banner);
  const b=banner;endT=setTimeout(()=>{if(banner===b)finish()},quiet?Math.min(D,2400):D+260);
  if(quiet)return;
  cv=document.createElement('canvas');cv.className='pty-cv';cv.setAttribute('aria-hidden','true');mount.appendChild(cv);
  const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.width=innerWidth*dpr,H=cv.height=innerHeight*dpr,g=cv.getContext('2d');if(!g){finish();return}
  const P=[],cap=partyCount(lvl),wavesMax=k==='sprint'?4:k==='hundred'?10:15,fwMax=k==='sprint'?4:k==='hundred'?16:26;
  let t0=performance.now(),last=t0,wave=0,fw=0,flash=k==='sprint'?0:k==='hundred'?.45:.65;
  const shot=(x,y,ang,spread,cnt,sp)=>{for(let i=0;i<cnt&&P.length<cap*2;i++){const a=ang+(Math.random()-.5)*spread,v=sp*(.55+Math.random()*.7)*dpr;P.push({x:x*dpr,y:y*dpr,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:(5+Math.random()*8)*dpr,h:(3+Math.random()*6)*dpr,r:Math.random()*6.28,vr:(Math.random()-.5)*15,c:COLS[Math.random()*COLS.length|0],life:2.1+Math.random()*1.8,t:0,fl:Math.random()*6.28})}};
  const spark=(x,y)=>{const c=COLS[Math.random()*COLS.length|0],cnt=k==='sprint'?22:k==='hundred'?36:48;for(let i=0;i<cnt;i++){const a=i/cnt*6.28,v=(170+Math.random()*190)*dpr;P.push({x:x*dpr,y:y*dpr,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:3.4*dpr,h:3.4*dpr,r:0,vr:0,c,life:.95+Math.random()*.6,t:0,fl:0,s:1})}};
  const frame=now=>{const dt=Math.min(.05,(now-last)/1000),el=now-t0;last=now;
   if(el<D-700){
    const gap=k==='sprint'?560:k==='hundred'?420:330;
    if(el>wave*gap&&wave<wavesMax){wave++;const cnt=Math.round(cap/(wavesMax*.7));shot(0,innerHeight,-1.02,.72,cnt,900+140*lvl);shot(innerWidth,innerHeight,-2.12,.72,cnt,900+140*lvl);if(k==='double')shot(innerWidth/2,innerHeight,-1.57,.9,Math.round(cnt*.7),1150)}
    if(lvl>=2&&Math.random()<.72)shot(Math.random()*innerWidth,-10,1.57,.55,3+lvl,290);
    const fwg=k==='sprint'?650:k==='hundred'?360:240;
    if(el>fw*fwg&&fw<fwMax){fw++;spark(innerWidth*(.1+Math.random()*.8),innerHeight*(.12+Math.random()*.48))}}
   g.clearRect(0,0,W,H);
   if(flash>0){g.fillStyle=`rgba(255,230,140,${flash.toFixed(3)})`;g.fillRect(0,0,W,H);flash=Math.max(0,flash-dt*1.4)}
   for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>p.life||p.y>H+40){P.splice(i,1);continue}
    p.vy+=(p.s?260:620)*dpr*dt;p.vx*=1-(p.s?1.3:.9)*dt;p.vy*=1-(p.s?.6:.5)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    const a=Math.max(0,Math.min(1,(p.life-p.t)/.5));g.globalAlpha=a;g.fillStyle=p.c;
    if(p.s){g.fillRect(p.x,p.y,p.w,p.h)}else{g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(1,Math.cos(p.t*9+p.fl));g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}}
   g.globalAlpha=1;
   if(el<D&&cv)raf=requestAnimationFrame(frame);else finish()};
  raf=requestAnimationFrame(frame)};
 return{play,stop,isOn:()=>!!banner}}
