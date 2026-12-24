// Мелкий «сок» рабочей панели (r2p26): ничего не меняет в логике, только реакция интерфейса.
//  1) нажатие статуса (мышь и горячие клавиши 1–9/буквы): круговая волна цвета статуса от точки нажатия + «вдавливание» кнопки-клавиши;
//  2) число серии и счёт «сегодня» подпрыгивают и вспыхивают, когда растут;
//  3) пилюля «НА ЛИНИИ» дышит мягче и медленнее; полоса пути к боссу раз в несколько секунд пропускает блик; кнопки статусов мягко приподнимаются при наведении.
// Всё на WAAPI/CSS-transform, выключается при fx=off и prefers-reduced-motion.
import {CSS2,makeSeries,makeRewardFx,makeSummaryFx} from './juice2.js';
import {MORE_CSS,makeOneMore} from './onemore.js';
const CSS=`/* ---- экономный режим: включается сам, когда fps проседает (много вкладок, режим энергосбережения). Гасит только декоративные бесконечные анимации. ---- */
.lowfx .wk-spr,.lowfx .wk-spr i s,.lowfx .wk-dist .bar::after,.lowfx .wk .wk-dial.on,.lowfx .sc-tw,.lowfx .sc-car,.lowfx .wm-lt,.lowfx .wm-bl,.lowfx .wk-spr-em{animation:none!important}
.lowfx .wk .ct-panel::after{display:none}
/* ---- тактильные кнопки: «клавиша» с нижней гранью и тенью, вдавливается при нажатии ---- */
.wk .wk-st:not(.cur){box-shadow:inset 3px 0 0 var(--c),inset 0 0 0 1px color-mix(in srgb,var(--c) 26%,#1a211c),inset 0 -3px 0 rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.08),0 3px 0 rgba(0,0,0,.6),0 7px 12px rgba(0,0,0,.35)}
.wk .wk-st:not(.cur):hover:not(:active){box-shadow:inset 3px 0 0 var(--c),inset 0 0 0 1px color-mix(in srgb,var(--c) 45%,#1a211c),inset 0 -3px 0 rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.12),0 3px 0 rgba(0,0,0,.6),0 7px 14px rgba(0,0,0,.35),0 0 16px color-mix(in srgb,var(--c) 30%,transparent)}
.wk .wk-st:not(.cur):active{transform:translateY(3px);box-shadow:inset 3px 0 0 var(--c),inset 0 0 0 1px color-mix(in srgb,var(--c) 40%,#1a211c),inset 0 -1px 0 rgba(0,0,0,.4),0 0 0 rgba(0,0,0,.6),0 2px 4px rgba(0,0,0,.3)}
/* ---- стекло: панели чуть прозрачные, с диагональным бликом и кромкой света (без backdrop-filter: он ломает position:fixed внутри и тормозит) ---- */
.wk .ct-panel{--k-s1:rgba(14,19,16,.74)}
.wk .ct-panel::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.055),rgba(255,255,255,.015) 30%,transparent 55%);box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}
.wk-st{transition:transform .12s var(--ct-ease,ease),filter .12s}
.wk-st:hover:not(:active){transform:translateY(-1px)}
.wk-rip-w{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}
.wk-rip{position:absolute;border-radius:50%;pointer-events:none}
.wk-dist .bar{position:relative;overflow:hidden}
.wk-dist .bar::after{content:'';position:absolute;top:0;bottom:0;left:0;width:34%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);transform:translateX(-120%);animation:wkBarSheen 5s ease-in-out infinite;pointer-events:none}
@keyframes wkLiveSoft{0%,100%{box-shadow:inset 0 0 0 1px rgba(58,215,255,.55),0 0 14px rgba(58,215,255,.16),inset 0 0 12px rgba(58,215,255,.08)}50%{box-shadow:inset 0 0 0 1px rgba(58,215,255,.72),0 0 22px rgba(58,215,255,.3),inset 0 0 16px rgba(58,215,255,.14)}}
.wk .wk-dial.on{animation:wkLiveSoft 4s ease-in-out infinite}
@keyframes wkBarSheen{0%,55%{transform:translateX(-120%)}100%{transform:translateX(340%)}}
@media (prefers-reduced-motion:reduce){.wk-dist .bar::after,.wk .wk-dial.on{animation:none}}`+CSS2+MORE_CSS;
// Замер плавности: медиана интервала между кадрами за ~2.5 с. Выкидываем паузы (вкладка была в фоне). <26 мс на кадр (≈38 fps) считаем плохим.
export const perfVerdict=frames=>{const f=frames.filter(x=>x>0&&x<250).sort((a,b)=>a-b);if(f.length<20)return null;const med=f[f.length>>1];return med>26?'bad':'ok'};
export function makePerf(){if(typeof document==='undefined'||typeof requestAnimationFrame==='undefined')return;const root=document.documentElement;let bad=0,good=0;
 const set=on=>root.classList.toggle('lowfx',on);
 try{navigator.getBattery&&navigator.getBattery().then(b=>{if(!b.charging&&b.level<.2)set(true)})}catch(e){}
 const sample=()=>{if(document.hidden){setTimeout(sample,4000);return}const fr=[];let last=performance.now(),t0=last;const f=t=>{fr.push(t-last);last=t;if(t-t0<2500&&!document.hidden)requestAnimationFrame(f);else done()};requestAnimationFrame(f);
  const done=()=>{const v=perfVerdict(fr);if(v==='bad'){bad++;good=0;if(bad>=2)set(true)}else if(v==='ok'){good++;bad=0;if(good>=3)set(false)}setTimeout(sample,12000)}};
 setTimeout(sample,6000)}
export const numIn=(s,re)=>{const m=re.exec(String(s||''));return m?+m[1]:null};
export function makePolish({fx,api}){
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

 makePerf();makeSeries({fx});makeRewardFx({fx});makeSummaryFx({fx});if(api)makeOneMore({api,fx});
 return{ripple,pop}}
