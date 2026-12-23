// Второй слой «сока» рабочей панели (r2p26): серия с огоньком, карточки наград, итог смены картинкой. Только визуал: логику игры не трогает.
export const CSS2=`
/* ---- серия: огонёк и цвет числа ---- */
@property --fa{syntax:'<color>';inherits:true;initial-value:#ff6a1a}
@property --fb{syntax:'<color>';inherits:true;initial-value:#c8260f}
@property --fc{syntax:'<color>';inherits:true;initial-value:#ffb347}
@property --fd{syntax:'<color>';inherits:true;initial-value:#ff8a1f}
#sk-n{transition:color .9s ease,text-shadow .9s ease}
.wk-flame{flex:none;align-self:center;width:var(--fs,22px);height:calc(var(--fs,22px)*1.33);margin-left:2px;transform-origin:50% 100%;filter:drop-shadow(0 0 var(--fg,5px) var(--fgc,rgba(255,110,30,.55)));
 transition:--fa .9s ease,--fb .9s ease,--fc .9s ease,--fd .9s ease,width .7s cubic-bezier(.2,1.2,.3,1),height .7s cubic-bezier(.2,1.2,.3,1),filter .9s ease,opacity .35s}
.wk-flame[hidden]{display:none}
.wk-flame svg{width:100%;height:100%;overflow:visible;display:block}
.wk-flame .fo,.wk-flame .fi{transform-box:fill-box;transform-origin:50% 100%}
.wk-flame .fo{animation:wkFlA var(--fd1,.9s) ease-in-out infinite}
.wk-flame .fi{animation:wkFlB var(--fd2,.62s) ease-in-out infinite}
@keyframes wkFlA{0%,100%{transform:scale(1,1) skewX(0)}22%{transform:scale(.95,1.07) skewX(-3deg)}48%{transform:scale(1.04,.96) skewX(2.5deg)}74%{transform:scale(.97,1.05) skewX(-2deg)}}
@keyframes wkFlB{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(1.06,.95) skewX(3deg)}60%{transform:scale(.94,1.08) skewX(-3.5deg)}}
.wk-flame.ig{animation:wkIgnite .75s cubic-bezier(.2,1.3,.4,1)}
.wk-flame.out{animation:wkOut .4s ease-in forwards}
@keyframes wkIgnite{0%{transform:scale(.3);opacity:0;filter:brightness(2.6)}55%{transform:scale(1.35);opacity:1;filter:brightness(1.6)}100%{transform:scale(1)}}
@keyframes wkOut{to{transform:scale(.35) translateY(5px);opacity:0}}
/* ---- итог смены ---- */
.wk-sum{display:flex;gap:16px;align-items:stretch;margin:0 0 14px;padding:14px;border-radius:14px;background:linear-gradient(135deg,rgba(255,255,255,.05),rgba(255,255,255,.01));box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.wk-sum .g{flex:none;width:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center}
.wk-sum .g span{font:400 78px/1 var(--ct-display,Impact,sans-serif);color:var(--gc,#7dff6a);text-shadow:0 0 24px var(--gc,#7dff6a);animation:wkStamp .6s cubic-bezier(.2,1.6,.4,1) .15s both}
.wk-sum .g i{font:600 10px var(--ct-mono,monospace);letter-spacing:.2em;text-transform:uppercase;color:#8b968a;font-style:normal}
.wk-sum .g em{font:600 12px var(--ct-mono,monospace);font-style:normal;margin-top:4px}.wk-sum .g em.up{color:#7dff6a}.wk-sum .g em.dn{color:#ff6b7f}
.wk-sum .g-S{--gc:#ffd84a}.wk-sum .g-A{--gc:#7dff6a}.wk-sum .g-B{--gc:#3ad7ff}.wk-sum .g-C{--gc:#c9b28a}.wk-sum .g-D{--gc:#ff6b7f}
.wk-sum .tl{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.wk-sum .t{padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.wk-sum .t b{display:block;font:700 22px/1.1 var(--ct-mono,monospace);color:#f3f7f1}
.wk-sum .t small{display:block;margin-top:3px;font:12px var(--ct-text,sans-serif);color:#8b968a}
@keyframes wkStamp{0%{transform:scale(2.4) rotate(-8deg);opacity:0}60%{transform:scale(.95) rotate(1deg);opacity:1}100%{transform:scale(1) rotate(0)}}
@media (max-width:640px){.wk-sum{flex-direction:column}.wk-sum .g{width:auto}}
@media (prefers-reduced-motion:reduce){.wk-flame .fo,.wk-flame .fi,.wk-sum .g span{animation:none}}`;

// ---------- серия ----------
const NUM=[[0,'#fff','0 0 0 transparent'],[5,'#fff1cf','0 0 6px rgba(255,220,140,.25)'],[10,'#ffe28a','0 0 10px rgba(255,210,90,.4)'],[15,'#ffd24a','0 0 14px rgba(255,190,40,.5)'],[25,'#ffc01a','0 0 18px rgba(255,170,20,.65)'],[40,'#ffae00','0 0 24px rgba(255,140,0,.8)']];
export const seriesTier=n=>{let t=0;NUM.forEach((x,i)=>{if(n>=x[0])t=i});return t};
// огонёк появляется с 5-й серии и растёт/светлеет: оранжевый → янтарный → золотой → белый жар
export const FLAME=[null,{s:20,a:'#ff6a1a',b:'#c8260f',c:'#ffb347',d:'#ff8a1f',g:5,gc:'rgba(255,110,30,.5)',t:[.95,.65]},{s:24,a:'#ff8a1f',b:'#e03a10',c:'#ffd25a',d:'#ffa021',g:7,gc:'rgba(255,140,30,.6)',t:[.85,.6]},{s:28,a:'#ffa72a',b:'#f0521a',c:'#fff0a0',d:'#ffc23a',g:9,gc:'rgba(255,170,40,.7)',t:[.78,.55]},{s:32,a:'#ffc23a',b:'#ff6a1a',c:'#fff8d0',d:'#ffe066',g:12,gc:'rgba(255,200,60,.8)',t:[.7,.5]},{s:36,a:'#ffe066',b:'#ff8a1f',c:'#ffffff',d:'#fff3b0',g:16,gc:'rgba(255,230,120,.9)',t:[.6,.44]}];
export const flameTier=n=>n<5?0:n<10?1:n<20?2:n<30?3:n<45?4:5;
const SVG='<svg viewBox="0 0 24 32" aria-hidden="true"><defs><linearGradient id="wkfo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--fb)"/><stop offset="1" style="stop-color:var(--fa)"/></linearGradient><linearGradient id="wkfi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--fd)"/><stop offset="1" style="stop-color:var(--fc)"/></linearGradient></defs><path class="fo" fill="url(#wkfo)" d="M12 1.5C12.6 7 19.5 10.2 19.5 19.2C19.5 26 16.2 30.5 12 30.5C7.8 30.5 4.5 26 4.5 19.4C4.5 14.6 7.2 11.8 8.2 8C9.6 9.8 10.4 10.4 11.3 10.6C11.2 7 11 4.6 12 1.5Z"/><path class="fi" fill="url(#wkfi)" d="M12 13.5C12.7 16.8 16 18.6 16 23.2C16 27 14.2 29.2 12 29.2C9.8 29.2 8 27 8 23.4C8 20.4 10.4 18.4 12 13.5Z"/></svg>';
export function makeSeries({fx}){
 const reduced=()=>fx()==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;let flame=null,lastT=-1,lastN=-1;
 const apply=n=>{const num=document.getElementById('sk-n'),box=document.getElementById('streak');if(!num||!box)return;
  const nt=seriesTier(n),ft=flameTier(n),N=NUM[nt];num.style.color=N[1];num.style.textShadow=N[2];
  if(!flame||!flame.isConnected){flame=document.createElement('span');flame.className='wk-flame';flame.hidden=true;flame.innerHTML=SVG;box.appendChild(flame);lastT=0}
  if(ft===lastT)return;const prev=lastT;lastT=ft;
  if(ft===0){if(prev>0&&!reduced()){flame.classList.remove('ig');flame.classList.add('out');setTimeout(()=>{if(lastT===0){flame.hidden=true;flame.classList.remove('out')}},420)}else flame.hidden=true;return}
  const F=FLAME[ft],st=flame.style;st.setProperty('--fa',F.a);st.setProperty('--fb',F.b);st.setProperty('--fc',F.c);st.setProperty('--fd',F.d);st.setProperty('--fs',F.s+'px');st.setProperty('--fg',F.g+'px');st.setProperty('--fgc',F.gc);st.setProperty('--fd1',F.t[0]+'s');st.setProperty('--fd2',F.t[1]+'s');
  const wasHidden=flame.hidden;flame.hidden=false;flame.classList.remove('out');if(!reduced()&&(wasHidden||ft>prev)){flame.classList.remove('ig');void flame.offsetWidth;flame.classList.add('ig');setTimeout(()=>flame.classList.remove('ig'),800)}};
 const watch=()=>{const el=document.getElementById('sk-n');if(!el){setTimeout(watch,600);return}
  const read=()=>{const m=/СЕРИЯ\s+(\d+)/.exec(el.textContent||'');const n=m?+m[1]:0;if(n!==lastN){lastN=n;apply(n)}};read();new MutationObserver(read).observe(el,{childList:true,subtree:true,characterData:true})};
 watch();return{apply}}

// ---------- карточки наград ----------
export function makeRewardFx({fx}){
 const reduced=()=>fx()==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a);
 const ring=(x,y,size,ms,col,w=2)=>{const g=document.createElement('i');g.style.cssText=`position:fixed;z-index:36;pointer-events:none;left:${x}px;top:${y}px;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:${w}px solid ${col};box-shadow:0 0 14px ${col}`;document.body.appendChild(g);g.animate([{transform:'scale(1)',opacity:.9},{transform:`scale(${size/20})`,opacity:0}],{duration:ms,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).onfinish=()=>g.remove()};
 const spark=(x,y,n,col,dmin,dmax)=>{for(let i=0;i<n;i++){const e=document.createElement('i'),a=rnd(0,6.283),d=rnd(dmin,dmax),w=rnd(2,4.5),c=i%3===0?'#fff':col;e.style.cssText=`position:fixed;z-index:36;pointer-events:none;left:${x}px;top:${y}px;width:${w}px;height:${w}px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}`;document.body.appendChild(e);
  e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.3)`,opacity:0}],{duration:rnd(550,1000),easing:'cubic-bezier(.15,.8,.3,1)',fill:'forwards'}).onfinish=()=>e.remove()}};
 const go=card=>{if(reduced())return;const rar=(/\br-([crl])\b/.exec(card.className)||[0,'c'])[1],col=(getComputedStyle(card).getPropertyValue('--a')||'#7dff6a').trim()||'#7dff6a';
  setTimeout(()=>{if(!card.isConnected)return;const ic=card.querySelector('.ic')||card,r=ic.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   // блик по карточке
   const sh=document.createElement('i');sh.style.cssText='position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none';const band=document.createElement('i');band.style.cssText='position:absolute;top:0;bottom:0;left:0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent)';sh.appendChild(band);card.appendChild(sh);
   band.animate([{transform:'translateX(-120%)'},{transform:'translateX(320%)'}],{duration:rar==='l'?900:650,delay:150,easing:'ease-in-out',fill:'both'}).onfinish=()=>sh.remove();
   spark(x,y,{c:10,r:22,l:40}[rar],col,22,{c:60,r:100,l:150}[rar]);ring(x,y,{c:70,r:110,l:150}[rar],700,col);
   if(rar!=='c')setTimeout(()=>ring(x,y,90,600,'#fff',1.5),140);
   if(rar==='l'){setTimeout(()=>{ring(x,y,220,900,col,3);spark(x,y,26,col,60,200)},260);
    const ray=document.createElement('i');ray.style.cssText=`position:fixed;z-index:34;pointer-events:none;left:${x-130}px;top:${y-130}px;width:260px;height:260px;border-radius:50%;background:repeating-conic-gradient(from 0deg,${col} 0 4deg,transparent 4deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 0 18%,transparent 68%);mask-image:radial-gradient(circle,#000 0 18%,transparent 68%);mix-blend-mode:screen`;document.body.appendChild(ray);
    ray.animate([{transform:'rotate(0deg) scale(.6)',opacity:0},{transform:'rotate(25deg) scale(1)',opacity:.55,offset:.25},{transform:'rotate(70deg) scale(1.15)',opacity:0}],{duration:2000,easing:'ease-out',fill:'forwards'}).onfinish=()=>ray.remove()}
   if(rar!=='c')card.animate([{filter:'drop-shadow(0 0 0 transparent)'},{filter:`drop-shadow(0 0 ${rar==='l'?26:16}px ${col})`,offset:.5},{filter:'drop-shadow(0 0 0 transparent)'}],{duration:900,iterations:rar==='l'?3:2,easing:'ease-in-out'})},180)};
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains('wk-rw'))go(n)}).observe(document.body,{childList:true})}

// ---------- итог смены ----------
const fmt=(v,f)=>f+Math.round(v).toLocaleString('ru');
export function countUp(root,reduced){root.querySelectorAll('[data-n]').forEach(b=>{const v=+b.dataset.n,f=b.dataset.f||'';if(reduced||!(v>0)){b.textContent=fmt(v,f);return}
 const t0=performance.now(),dur=900+Math.min(600,v/20);const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);b.textContent=fmt(v*e,f);if(k<1&&b.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)})}
export function saveSummaryImage(data){const W=1080,H=1080,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const gc={S:'#ffd84a',A:'#7dff6a',B:'#3ad7ff',C:'#c9b28a',D:'#ff6b7f'}[data.grade]||'#7dff6a',mono='ui-monospace,Menlo,Consolas,monospace',sans='system-ui,-apple-system,Segoe UI,sans-serif';
 const bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0a0f0c');bg.addColorStop(1,'#16241b');x.fillStyle=bg;x.fillRect(0,0,W,H);
 const gl=x.createRadialGradient(W*.5,380,40,W*.5,380,520);gl.addColorStop(0,gc+'44');gl.addColorStop(1,'transparent');x.fillStyle=gl;x.fillRect(0,0,W,H);
 x.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<H;i+=4)x.fillRect(0,i,W,1);
 x.textAlign='center';x.fillStyle='#7dff6a';x.font=`600 30px ${mono}`;x.fillText('U P L I N K   S Y N D I C A T E',W/2,92);
 x.fillStyle='#8b968a';x.font=`28px ${sans}`;x.fillText('итог смены · '+data.date,W/2,140);
 x.shadowColor=gc;x.shadowBlur=60;x.fillStyle=gc;x.font=`900 300px Impact,${sans}`;x.fillText(data.grade,W/2,430);x.shadowBlur=0;
 if(data.d!=null){x.font=`600 30px ${mono}`;x.fillStyle=data.d>=0?'#7dff6a':'#ff6b7f';x.fillText((data.d>=0?'+':'')+data.d+' к вчера',W/2,490)}
 const tiles=[[data.calls,'звонков',''],[data.talks,'владельцев',''],[data.booked,'встреч',''],[data.best,'лучшая серия',''],[data.xp,'XP',''],[data.money,'заработано','$']];
 tiles.forEach((t,i)=>{const cx=90+(i%3)*300,cy=560+Math.floor(i/3)*210;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect?x.roundRect(cx,cy,270,180,22):x.rect(cx,cy,270,180);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
  x.fillStyle='#f3f7f1';x.font=`700 60px ${mono}`;x.fillText(fmt(t[0],t[2]),cx+135,cy+95);x.fillStyle='#8b968a';x.font=`26px ${sans}`;x.fillText(t[1],cx+135,cy+142)});
 x.fillStyle='#55605a';x.font=`24px ${mono}`;x.fillText(data.min+' мин в смене',W/2,1010);
 c.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='UPLINK_shift_'+new Date().toISOString().slice(0,10)+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)},'image/png')}
export function makeSummaryFx({fx}){
 const reduced=()=>fx()==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const s=n.matches&&n.matches('.wk-sum')?n:n.querySelector&&n.querySelector('.wk-sum');if(s)countUp(s,reduced())}}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sumsave]');if(!b)return;const s=document.querySelector('.wk-sum');if(!s)return;try{saveSummaryImage(JSON.parse(decodeURIComponent(s.dataset.sum)))}catch(err){}})}
