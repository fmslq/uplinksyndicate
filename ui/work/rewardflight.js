// Награда за статус: монеты ($) и кристаллы (XP) веером вылетают из кнопки статуса, дугой летят к счётчикам справа сверху.
// Каждое попадание — тик (тон растёт от первого к последнему), счётчик вспыхивает; цифры растут после последнего попадания (done → hud()).
// Чем крупнее награда и класс статуса, тем больше частиц и сильнее вспышка. Не мешает кликам, уважает fx==='off' и reduced-motion.
export const rfCount=(v,big)=>Math.max(3,Math.min(big?18:14,3+Math.floor(Math.log10(1+Math.max(0,v))*3.2)));
export function makeRewardFlight(fx,snd=()=>{}){
 let until=0,timer=0;
 const reduced=()=>fx()==='off'||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function press(b){if(!b||reduced())return;b.animate([{transform:'scale(1)'},{transform:'translateY(2px) scale(.97)',offset:.35},{transform:'scale(1)'}],{duration:220,easing:'ease-out'})}
 const pulse=(el,big,col)=>{if(!el)return;el.animate([{transform:'scale(1)',textShadow:'0 0 0 transparent'},{transform:`scale(${big?1.22:1.1})`,textShadow:`0 0 ${big?22:12}px ${col}`,offset:.35},{transform:'scale(1)',textShadow:'0 0 0 transparent'}],{duration:big?420:240,easing:'ease-out'})};
 const mk=(kind)=>{const e=document.createElement('span'),c=kind==='m';e.setAttribute('aria-hidden','true');
  e.style.cssText=c?'position:fixed;z-index:45;pointer-events:none;left:0;top:0;width:15px;height:15px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd84a 45%,#c28a10);border:1px solid #8a6a12;box-shadow:0 0 8px rgba(255,216,74,.85);display:grid;place-items:center;font:800 9px/1 sans-serif;color:#6b4a00;will-change:transform,opacity':'position:fixed;z-index:45;pointer-events:none;left:0;top:0;width:15px;height:15px;margin:-7px 0 0 -7px;background:linear-gradient(135deg,#eafffa,#5ff0d0 45%,#12a58a);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);filter:drop-shadow(0 0 5px #5ff0d0);will-change:transform,opacity';
  if(c)e.textContent='$';document.body.appendChild(e);return e};
 const label=(text,color,a,dy)=>{const e=document.createElement('span');e.textContent=text;e.setAttribute('aria-hidden','true');e.style.cssText=`position:fixed;z-index:46;pointer-events:none;left:${a.left+a.width/2}px;top:${a.top+dy}px;transform:translate(-50%,0);font:800 15px var(--ct-mono,monospace);color:${color};text-shadow:0 0 10px ${color},0 2px 0 #000a;white-space:nowrap`;document.body.appendChild(e);
  e.animate([{transform:'translate(-50%,6px) scale(.7)',opacity:0},{transform:'translate(-50%,-10px) scale(1.1)',opacity:1,offset:.25},{transform:'translate(-50%,-44px) scale(1)',opacity:0}],{duration:1000,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()};
 function fly(x,m,b,done,o={}){if(reduced())return;const big=!!o.big,src=b&&b.getClientRects().length?b:document.getElementById('stat');if(!src)return;
  const a=src.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;let total=0;const jobs=[];
  for(const [value,id,color,kind] of [[m,'r-m','#ffd84a','m'],[x,'r-x','#5ff0d0','x']]){const target=document.getElementById(id);if(!(value>0)||!target||!target.getClientRects().length)continue;
   const z=target.getBoundingClientRect(),tx=z.left+z.width/2,ty=z.top+z.height/2,n=rfCount(value,big),dur=720+(kind==='x'?60:0),gap=big?38:46;
   label(kind==='m'?'+$'+Math.round(value).toLocaleString('ru'):'+'+Math.round(value).toLocaleString('ru')+' XP',color,a,kind==='m'?-4:-24);
   total=Math.max(total,dur+(n-1)*gap+60);
   for(let i=0;i<n;i++){const e=mk(kind),ang=rnd(-2.75,-.4)+(kind==='x'?.5:-.5)*.35,rad=rnd(big?60:40,big?130:95),bx=cx+Math.cos(ang)*rad,by=cy+Math.sin(ang)*rad,px=-(ty-by),py=tx-bx,pl=Math.hypot(px,py)||1,arc=rnd(-70,70)*(kind==='x'?-1:1);
    const kf=[{transform:`translate(${cx}px,${cy}px) scale(.3) rotate(0deg)`,opacity:0,offset:0},{transform:`translate(${bx}px,${by}px) scale(1.15) rotate(${rnd(-90,90)}deg)`,opacity:1,offset:.26,easing:'ease-out'}];
    for(const s of [.2,.4,.6,.8]){const q=Math.pow(s,1.7),sx=bx+(tx-bx)*q+px/pl*Math.sin(Math.PI*s)*arc,sy=by+(ty-by)*q+py/pl*Math.sin(Math.PI*s)*arc;kf.push({transform:`translate(${sx}px,${sy}px) scale(${(1.1-s*.4).toFixed(2)}) rotate(${Math.round(s*360)}deg)`,opacity:1,offset:+(.26+.74*s).toFixed(3)})}
    kf.push({transform:`translate(${tx}px,${ty}px) scale(.5) rotate(420deg)`,opacity:.9,offset:1});
    const last=i===n-1,idx=i;
    jobs.push(()=>e.animate(kf,{duration:dur,delay:i*gap,easing:'linear',fill:'both'}).onfinish=()=>{e.remove();
     const step=Math.min(3,Math.floor(idx*4/n));if(n<=8||idx%2===0||last)snd((kind==='m'?'coin':'xpt')+step);
     if(last||idx%3===0)pulse(target,last&&big,color);
     if(last){snd(big?'rewardbig':'rewardland');if(big){const r=target.getBoundingClientRect();for(let k=0;k<6;k++){const sp=document.createElement('span');sp.style.cssText=`position:fixed;z-index:46;pointer-events:none;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;width:4px;height:4px;border-radius:50%;background:${color};box-shadow:0 0 6px ${color}`;document.body.appendChild(sp);const aa=k/6*6.28,rr=rnd(18,34);sp.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(aa)*rr}px,${Math.sin(aa)*rr}px)`,opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>sp.remove()}}}})}}
  if(!jobs.length)return;until=Date.now()+total+80;clearTimeout(timer);timer=setTimeout(()=>{until=0;done&&done()},total+120);jobs.forEach(j=>j())}
 return{press,fly,hold:()=>Date.now()<until}}
