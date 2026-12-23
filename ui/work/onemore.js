// «Ещё один» (r2p26): когда набрано не меньше нормы дня, один раз за день появляется мягкое предложение продолжить с бонусом.
// Бонус (×1.25 к $ и XP на следующие 10 наборов) реально считается в core/addict.js (withAd/adAfter). Пока он действует — внизу плашка со счётом.
import {moreOffer,moreTake,moreLeft,AD} from '../../core/addict.js';
import {dayKey} from '../../core/stats.js';
export const MORE_CSS=`.wk-more{position:fixed;z-index:38;left:50%;bottom:26px;transform:translateX(-50%);width:min(440px,92vw);padding:16px 18px;border-radius:16px;color:#f3f7f1;
 background:linear-gradient(135deg,rgba(255,216,74,.14),rgba(14,19,16,.88) 55%);backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);
 box-shadow:inset 0 0 0 1px rgba(255,216,74,.4),inset 0 1px 0 rgba(255,255,255,.12),0 18px 40px rgba(0,0,0,.5),0 0 40px rgba(255,200,60,.14);animation:wkMoreIn .6s cubic-bezier(.2,1.2,.3,1) both}
.wk-more.out{animation:wkMoreOut .35s ease-in forwards}
.wk-more .t{font:400 22px/1.1 var(--ct-display,Impact,sans-serif);letter-spacing:.06em;color:#ffd84a}
.wk-more .s{margin-top:6px;font:14px/1.4 var(--ct-text,sans-serif);color:#cfd8d4}.wk-more .s b{color:#ffd84a}
.wk-more .b{display:flex;gap:10px;margin-top:12px}
.wk-more button{flex:1;padding:10px 12px;border-radius:10px;border:0;font:600 14px var(--ct-text,sans-serif);cursor:pointer;color:#e6ece6;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition:transform .12s,filter .12s}
.wk-more button:hover{filter:brightness(1.2)}.wk-more button:active{transform:translateY(2px)}
.wk-more button.y{color:#241a00;background:linear-gradient(180deg,#ffe27a,#ffbf1f);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 3px 0 #a87400}
.wk-more .bar{position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:0 0 16px 16px;background:rgba(255,216,74,.7);transform-origin:left;animation:wkMoreBar var(--ms,60s) linear forwards}
@keyframes wkMoreIn{from{opacity:0;transform:translate(-50%,24px) scale(.96)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes wkMoreOut{to{opacity:0;transform:translate(-50%,16px) scale(.97)}}
@keyframes wkMoreBar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.wk-more-pill{position:fixed;z-index:37;left:50%;bottom:14px;transform:translateX(-50%);padding:6px 14px;border-radius:99px;font:700 12px var(--ct-mono,monospace);letter-spacing:.08em;color:#241a00;
 background:linear-gradient(180deg,#ffe27a,#ffbf1f);box-shadow:0 0 18px rgba(255,200,60,.5),0 2px 0 #a87400;animation:wkPillIn .4s cubic-bezier(.2,1.3,.4,1) both}
@keyframes wkPillIn{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}`;
export function makeOneMore({api,fx}){
 const reduced=()=>fx()==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;let card=null,pill=null;
 const today=()=>{const s=api.save();return s&&s.days?(s.days[dayKey(Date.now())]||{n:0}).n|0:0};
 const showPill=()=>{const left=moreLeft(api.save());if(left<=0){if(pill){pill.remove();pill=null}return}
  if(!pill){pill=document.createElement('div');pill.className='wk-more-pill';document.body.appendChild(pill)}pill.textContent=`ЕЩЁ ОДИН ×${AD.more.k} · ОСТАЛОСЬ ${left}`};
 const close=()=>{if(!card)return;const c=card;card=null;c.classList.add('out');setTimeout(()=>c.remove(),380)};
 const take=()=>{const s=api.save();moreTake(s);api.persist();api.snd('levelup');api.toast(`Ещё один: ×${AD.more.k} к деньгам и XP на ${AD.more.n} звонков`,'gold');close();showPill()};
 const offer=()=>{if(card)return;const c=document.createElement('div');c.className='wk-more';c.style.setProperty('--ms','60s');
  c.innerHTML=`<div class="t">Норма дня выполнена</div><div class="s">Хочешь ещё? Следующие <b>${AD.more.n} звонков</b> дадут <b>×${AD.more.k}</b> к деньгам и XP. Это бонус сверху, никаких штрафов.</div><div class="b"><button class="y" data-y>Продолжить</button><button data-n>Не сейчас</button></div><i class="bar"></i>`;
  document.body.appendChild(c);card=c;c.querySelector('[data-y]').onclick=take;c.querySelector('[data-n]').onclick=close;api.snd('rewardland');setTimeout(()=>{if(card===c)close()},60000)};
 const tick=()=>{try{const s=api.save();if(!s||document.hidden)return;showPill();const b=document.getElementById('b-dial');if(b&&b.classList.contains('on'))return;if(moreOffer(s,Date.now(),today())){api.persist();offer()}}catch(e){}};
 setInterval(tick,2000);return{tick,offer}}
