// Кусок 34: большая анимация нового ранга. Не блокирует работу: звонки и горячие клавиши продолжают работать, закрывается сама (≈6,5 с),
// по клику, по Esc. Уважает S.fx==='off' и prefers-reduced-motion (тогда — спокойная карточка без движения).
import {RANKS} from '../../core/stats.js';
import {emblem,RANKC} from './panel.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const RANK_LINE=['','Тебя уже заметили на линии.','Владельцы начинают узнавать твой голос.','Теперь это твоя линия.','Выше только потолок. Держи ранг.'];
export function makeRankFx({sfx=()=>{},fx=()=>'full',J=null,mount=document.body,openRank=()=>{}}){
 let el=null,t=0,kd=null;
 const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const close=()=>{clearTimeout(t);if(kd){removeEventListener('keydown',kd,true);kd=null}if(!el)return;const e=el;el=null;e.classList.add('out');setTimeout(()=>e.remove(),320)};
 const play=ri=>{close();const c=RANKC[ri]||RANKC[0],name=(RANKS[ri]||RANKS[0])[1],quiet=fx()==='off'||reduce()||document.hidden;
  sfx('rankup');el=document.createElement('div');el.className='rkx'+(quiet?' quiet':'');el.style.setProperty('--rc',c);el.setAttribute('role','status');el.setAttribute('aria-label','Новый ранг: '+name);
  el.innerHTML=`<div class="rkx-bg"></div><div class="rkx-c"><div class="rkx-rays"></div><i class="rkx-ring r1"></i><i class="rkx-ring r2"></i><div class="rkx-emb">${emblem(ri,c)}</div>
   <em>НОВЫЙ РАНГ</em><strong>${esc(name)}</strong><span>${esc(RANK_LINE[ri]||'')}</span><small>Бонус к опыту и деньгам вырос</small><button class="rkx-b" data-open>Открыть ранг</button></div>`;
  mount.appendChild(el);const me=el;
  el.querySelector('[data-open]').onclick=e=>{e.stopPropagation();close();openRank()};el.querySelector('.rkx-c').onclick=close;
  kd=e=>{if(e.code==='Escape'&&el===me){close()}};addEventListener('keydown',kd,true);
  t=setTimeout(close,quiet?4200:6500);
  if(!quiet&&J&&J.burst){const r=el.querySelector('.rkx-emb').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   [0,320,640,960].forEach((ms,i)=>setTimeout(()=>{if(el!==me)return;J.burst(x,y,46+i*10,{cols:[c,'#ffffff','#ffd84a'],speed:520,g:420,life:1.1,r:2.6,s:'spark'})},ms))}};
 return{play,close,isOn:()=>!!el}}
