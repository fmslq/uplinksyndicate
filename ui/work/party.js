// Кусок 34: праздник на каждую сотню звонков за игровой день. Чем больше сотен за день, тем он длиннее и жарче.
// Уровень = сколько сотен сделано (1, 2, 3 и больше). Конфетти на canvas поверх экрана, не мешает кликам и звонкам.
// Уважает: S.fx==='off' (только баннер и звук), prefers-reduced-motion (спокойный баннер без движения), скрытую вкладку.
export const partyLevel=n=>Math.max(1,Math.floor((n||0)/100));
// длительность праздника, мс: 5,2 с на первой сотне, дальше +1,5 с за каждую (потолок — 4 уровня)
export const partyMs=lvl=>5200+1500*(Math.min(Math.max(1,lvl),4)-1);
export const partyCount=lvl=>Math.min(520,150+90*(Math.max(1,lvl)-1));
const TITLE=['СОТНЯ','ДВЕ СОТНИ','ТРИ СОТНИ'],SUB=['Сто звонков за смену. Дальше — только жарче.','Две сотни. Линия раскалена докрасна.','Три сотни. Гудок молчит от уважения.','Это уже не смена, а праздник. Гудок в восторге.'];
export const partyText=lvl=>({t:TITLE[lvl-1]||lvl+' СОТЕН',s:SUB[Math.min(lvl,4)-1]});
const COLS=['#ffd84a','#ff5a1f','#39ff14','#3ad7ff','#ff2bd6','#ffffff','#ffb020'];
export function makeParty({sfx=()=>{},fx=()=>'full',mount=document.body}){
 let cv=null,raf=0,banner=null,endT=0;
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stop=()=>{cancelAnimationFrame(raf);raf=0;clearTimeout(endT);if(cv){cv.remove();cv=null}if(banner){banner.remove();banner=null}};
 const play=n=>{stop();const lvl=partyLevel(n),T=partyText(lvl),D=partyMs(lvl),quiet=fx()==='off'||reduce()||document.hidden;
  sfx('party'+Math.min(3,lvl));
  banner=document.createElement('div');banner.className='pty-ban l'+Math.min(4,lvl)+(quiet?' quiet':'');banner.setAttribute('role','status');
  banner.innerHTML=`<b>${n}</b><strong>${T.t}</strong><span>${T.s}</span>`;banner.style.setProperty('--d',D+'ms');mount.appendChild(banner);
  const b=banner;endT=setTimeout(()=>{if(banner===b){stop()}},quiet?Math.min(D,3500):D+300);
  if(quiet)return;
  cv=document.createElement('canvas');cv.className='pty-cv';cv.setAttribute('aria-hidden','true');mount.appendChild(cv);
  const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.width=innerWidth*dpr,H=cv.height=innerHeight*dpr,g=cv.getContext('2d');if(!g){stop();return}
  const P=[],cap=partyCount(lvl);let t0=performance.now(),last=t0,wave=0,fw=0;
  const shot=(x,y,ang,spread,k,sp)=>{for(let i=0;i<k&&P.length<cap*2;i++){const a=ang+(Math.random()-.5)*spread,v=sp*(.55+Math.random()*.7)*dpr;P.push({x:x*dpr,y:y*dpr,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:(5+Math.random()*7)*dpr,h:(3+Math.random()*5)*dpr,r:Math.random()*6.28,vr:(Math.random()-.5)*14,c:COLS[Math.random()*COLS.length|0],life:2.2+Math.random()*1.6,t:0,fl:Math.random()*6.28})}};
  const spark=(x,y)=>{const c=COLS[Math.random()*COLS.length|0],k=26+8*lvl;for(let i=0;i<k;i++){const a=i/k*6.28,v=(160+Math.random()*120)*dpr;P.push({x:x*dpr,y:y*dpr,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:3*dpr,h:3*dpr,r:0,vr:0,c,life:.9+Math.random()*.5,t:0,fl:0,s:1})}};
  const frame=now=>{const dt=Math.min(.05,(now-last)/1000),el=now-t0;last=now;
   if(el<D-900){ // залпы из нижних углов: по уровню — больше залпов; сверху идёт дождь
    if(el>wave*650&&wave<4+2*lvl){wave++;const k=Math.round(cap/(5+lvl));shot(0,innerHeight,-1.05,.7,k,900+120*lvl);shot(innerWidth,innerHeight,-2.09,.7,k,900+120*lvl)}
    if(lvl>=2&&Math.random()<.5)shot(Math.random()*innerWidth,-10,1.57,.5,2+lvl,260);
    if(lvl>=2&&el>fw*720&&fw<12){fw++;spark(innerWidth*(.15+Math.random()*.7),innerHeight*(.15+Math.random()*.4))}}
   g.clearRect(0,0,W,H);
   for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>p.life||p.y>H+40){P.splice(i,1);continue}
    p.vy+=(p.s?260:620)*dpr*dt;p.vx*=1-(p.s?1.4:.9)*dt;p.vy*=1-(p.s?.6:.5)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    const a=Math.max(0,Math.min(1,(p.life-p.t)/.5));g.globalAlpha=a;g.fillStyle=p.c;
    if(p.s){g.fillRect(p.x,p.y,p.w,p.h)}else{g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(1,Math.cos(p.t*9+p.fl));g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}}
   g.globalAlpha=1;
   if(el<D&&cv)raf=requestAnimationFrame(frame);else stop()};
  raf=requestAnimationFrame(frame)};
 return{play,stop,isOn:()=>!!banner}}
