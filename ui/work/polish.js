// Мелкий «сок» рабочей панели (r2p26): ничего не меняет в логике, только реакция интерфейса.
//  1) нажатие статуса (мышь и горячие клавиши 1–9/буквы): круговая волна цвета статуса от точки нажатия + «вдавливание» кнопки-клавиши;
//  2) число серии и счёт «сегодня» подпрыгивают и вспыхивают, когда растут;
//  3) пока идёт звонок, от пилюли «НА ЛИНИИ» раз в пару секунд расходится тонкое кольцо-«радар»; при смене лида название и номер на миг вспыхивают и «встают» на место
//  4) полоса пути к боссу раз в несколько секунд пропускает блик; кнопки статусов мягко приподнимаются при наведении.
// Всё на WAAPI/CSS-transform, выключается при fx=off и prefers-reduced-motion.
const CSS=`.wk-st{transition:transform .12s var(--ct-ease,ease),filter .12s}
.wk-st:hover:not(:active){transform:translateY(-1px)}
.wk-rip-w{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}
.wk-rip{position:absolute;border-radius:50%;pointer-events:none}
.wk-dist .bar{position:relative;overflow:hidden}
.wk-dist .bar::after{content:'';position:absolute;top:0;bottom:0;left:0;width:34%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);transform:translateX(-120%);animation:wkBarSheen 5s ease-in-out infinite;pointer-events:none}
@keyframes wkBarSheen{0%,55%{transform:translateX(-120%)}100%{transform:translateX(340%)}}
@media (prefers-reduced-motion:reduce){.wk-dist .bar::after{animation:none}}`;
export const numIn=(s,re)=>{const m=re.exec(String(s||''));return m?+m[1]:null};
export function makePolish({fx}){
 if(typeof document==='undefined')return{};
 if(!document.getElementById('wk-polish')){const s=document.createElement('style');s.id='wk-polish';s.textContent=CSS;document.head.appendChild(s)}
 const reduced=()=>fx()==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ripple=(b,x,y)=>{if(reduced()||!b)return;const r=b.getBoundingClientRect(),w=document.createElement('span');w.className='wk-rip-w';const e=document.createElement('span');e.className='wk-rip';
  const s=Math.max(r.width,r.height)*1.6,cx=x==null?r.width/2:x-r.left,cy=y==null?r.height/2:y-r.top;
  e.style.cssText=`left:${cx-s/2}px;top:${cy-s/2}px;width:${s}px;height:${s}px;background:radial-gradient(circle,color-mix(in srgb,var(--c,#fff) 55%,#fff) 0,color-mix(in srgb,var(--c,#fff) 70%,transparent) 35%,transparent 70%)`;w.appendChild(e);b.appendChild(w);
  e.animate([{transform:'scale(.1)',opacity:.85},{transform:'scale(1)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=()=>w.remove();
  const k=b.querySelector('.k');k&&k.animate([{transform:'scale(1)'},{transform:'scale(.82)',offset:.25},{transform:'scale(1.12)',offset:.6},{transform:'scale(1)'}],{duration:300,easing:'ease-out'})};
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.wk-st');if(b)ripple(b,e.clientX,e.clientY)},true);
 document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||''))return;const k=(e.key||'').toUpperCase();if(k.length!==1)return;
  const b=[...document.querySelectorAll('.wk-st')].find(x=>{const c=x.querySelector('.k');return c&&c.textContent.trim().toUpperCase()===k&&x.getClientRects().length});if(b)ripple(b)},true);
 // подпрыгивающие числа
 const pop=(el,big)=>{if(reduced()||!el)return;el.animate([{transform:'scale(1)',filter:'none'},{transform:`scale(${big?1.16:1.1})`,filter:'brightness(1.5) drop-shadow(0 0 8px rgba(57,255,20,.8))',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:340,easing:'ease-out'})};
 const watch=(sel,re,big)=>{const el=document.querySelector(sel);if(!el){setTimeout(()=>watch(sel,re,big),600);return}let last=numIn(el.textContent,re);el.style.transformOrigin='left center';
  new MutationObserver(()=>{const v=numIn(el.textContent,re);if(v!=null&&last!=null&&v>last)pop(el,big);if(v!=null)last=v}).observe(el,{childList:true,subtree:true,characterData:true})};
 watch('#sk-n',/СЕРИЯ\s+(\d+)/,true);watch('#day',/сегодня\s+(\d+)/,false);

 // «радар» на линии: отдельные кольца, не зависят от старых анимаций кнопки
 setInterval(()=>{const b=document.getElementById('b-dial');if(!b||!b.classList.contains('on')||reduced()||document.hidden)return;const r=b.getBoundingClientRect();if(!r.width)return;
  const g=document.createElement('i');g.setAttribute('aria-hidden','true');g.style.cssText=`position:fixed;z-index:40;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:999px;border:2px solid rgba(58,215,255,.7);box-shadow:0 0 14px rgba(58,215,255,.45)`;document.body.appendChild(g);
  g.animate([{transform:'scale(1)',opacity:.75},{transform:`scale(${1+22/r.width*2},${1+22/r.height*2})`,opacity:0}],{duration:1500,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove()},2400);
 // появление лида: только когда реально сменилось название (перерисовки по таймеру ничего не запускают)
 const lead=()=>{const box=document.getElementById('lead');if(!box){setTimeout(lead,600);return}let last='';
  new MutationObserver(()=>{const h=box.querySelector('.wk-biz'),n=box.querySelector('.wk-num');if(!h)return;const name=h.textContent.trim();if(!name||name===last)return;const first=!last;last=name;if(first||reduced())return;
   h.animate([{transform:'translateY(6px)',opacity:.2,filter:'brightness(2.2)',letterSpacing:'.07em'},{transform:'translateY(0)',opacity:1,filter:'brightness(1)',letterSpacing:'.02em'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
   n&&n.animate([{opacity:.2,filter:'brightness(2.4) drop-shadow(0 0 8px rgba(58,215,255,.9))'},{opacity:1,filter:'none'}],{duration:520,delay:90,easing:'ease-out',fill:'backwards'})}).observe(box,{childList:true,subtree:true})};
 lead();
 return{ripple,pop}}
