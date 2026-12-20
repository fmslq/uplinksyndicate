// I3 (кусок 20): Коммутатор «Заря-12» — визуальное дерево. Ручной пульт: снизу «гнездо ноль» (Гудок), от него шнуры к шести линиям,
// в каждой — шесть гнёзд снизу вверх. Тёмный провод — линия не включена; горит — открыто; ближайшее закрытое мигает,
// как неисправная лампа, и показывает цену. ⓘ — подробно: что это, как получить, зачем. Логика покупки — core/addict.js buyTree.
import * as A from '../../core/addict.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const BR_COL={gold:'#ffc400',xp:'#39ff14',luck:'#b98bff',look:'#ff2bd6'};
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const MAX_LV=A.TREE_MAX||12;
// подробные подсказки ⓘ: что это / как получить / зачем
export const BR_INFO={
 gold:{what:'Каждый уровень навсегда добавляет 3% к деньгам за любой статус.',how:'Зажигай гнёзда Сигналом. Чем выше уровень, тем заметнее дороже каждое следующее гнездо.',why:'На деньги покупаются вещи на рынке, здания для связистов и девайсы Лома. Чем раньше зажжёшь, тем больше накопится.'},
 xp:{what:'Каждый уровень навсегда добавляет 3% к опыту за любой статус.',how:'Зажигай гнёзда Сигналом.',why:'Опыт двигает шкалу района: быстрее доходишь до босса и до следующего района.'},
 luck:{what:'Шум — шанс найти вещь на звонке, который ничего не дал: автоответчик, секретарь, бросили трубку. Каждый уровень делает находки на 1% чаще. А если долго не везёт, гарантированная находка приходит на 3 звонка раньше.',how:'Зажигай гнёзда Сигналом.',why:'Больше вещей в рюкзаке — больше бустов, каждый работает десятки звонков.'},
 look:{what:'Каждый уровень открывает новую тему оформления игры.',how:'Зажигай гнёзда Сигналом. Включить тему — во вкладке «Темы».',why:'На деньги и опыт не влияет. Просто приятнее работать.'}};
// эффект уровня словами (по fx из ядра)
const pl=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m===1?a:m>=2&&m<=4?b:c};
// J12: эффект уровня обычными словами
export function fxText(n,l){const f=n.fx(l)||{},p=[];if(f.mAll)p.push(`денег больше на ${f.mAll}%`);if(f.xAll)p.push(`опыта больше на ${f.xAll}%`);
 if(f.luck)p.push(`находки чаще на ${Math.round(f.luck*100)}%`);if(f.pity)p.push(`гарантия на ${f.pity} ${pl(f.pity,'звонок','звонка','звонков')} раньше`);if(f.themes){const T=A.THEMES[f.themes];p.push(T?`тема «${T[1]}»`:`${1+f.themes} тем`)}return p.join(', ')}
// ⓘ — карточка сбоку (на узком экране — сверху), видна сразу; клик по другой ⓘ просто меняет её
function infoHtml(info,tree){const I=info&&BR_INFO[info],N=info&&A.TREE.find(x=>x.id===info);
 if(!I)return`<aside class="sb-info none"><b>Как это работает</b><p>Каждый звонок даёт Сигнал. Сигналом зажигаешь гнёзда — по одному, снизу вверх. Каждое гнездо навсегда усиливает игру.</p><p>Мигает гнездо, которое можно зажечь следующим, на нём цена. Нажми <span class="sb-ii">i</span> у любой линии — здесь появится подробное описание.</p></aside>`;
 return`<aside class="sb-info" style="--c:${BR_COL[info]}"><b>${esc(N.n)}</b><button class="sb-ix" data-info="" aria-label="Закрыть"><svg viewBox="0 0 16 16" width="12" height="12"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  <p><i>Что это</i>${esc(I.what)}</p><p><i>Как получить</i>${esc(I.how)}</p><p><i>Зачем</i>${esc(I.why)}</p>
  <ol class="sb-lv">${Array.from({length:MAX_LV},(_,i)=>`<li class="${i<(tree[info]|0)?'on':i===(tree[info]|0)?'nx':''}"><b>${ROM[i]}</b><span>${esc(fxText(N,i+1))}</span><em>${A.treeCost(i).toLocaleString('ru')} Сигнала</em></li>`).join('')}</ol></aside>`}
export function boardHtml({tree={},sig=0,info=null,SG='',just=null}){
 const cols=A.TREE.map(n=>{const l=tree[n.id]|0,c=BR_COL[n.id]||'#3ad7ff',cost=A.treeCost(l);
  const js=Array.from({length:MAX_LV},(_,i)=>{const lv=i+1,st=lv<=l?'on':lv===l+1?'next':'off',d=fxText(n,lv),can=st==='next'&&sig>=cost;
   return`${i?`<i class="sb-w ${lv<=l?'on':''}"></i>`:''}<div class="sb-j ${st}${can?' can':''}${just&&just.id===n.id&&just.lv===lv?' just':''}" title="${esc(n.n)} ${ROM[i]}: ${esc(d)}${st==='on'?' · горит':st==='next'?' · следующее, '+cost+' Сигнала':''}">
    <i class="lamp"></i><b>${ROM[i]}</b><span>${esc(d)}</span>${st==='next'?`<button class="sb-buy" data-buy="${n.id}" ${can?'':'disabled'}>${SG}${cost.toLocaleString('ru')}</button>`:''}</div>`}).join('');
  return`<div class="sb-col${l>=MAX_LV?' max':''}${info===n.id?' inf':''}" style="--c:${c}"><div class="sb-hd"><b>${esc(n.n)}</b><button class="sb-i" data-info="${n.id}" aria-label="Подробно: ${esc(n.n)}" title="Подробно">i</button><small>${esc(n.t)}</small><em>${l}/${MAX_LV}</em></div>
   <div class="sb-st">${js}</div><i class="sb-w root ${l?'on':''}"></i></div>`}).join('');
 const lit=A.TREE.map(n=>tree[n.id]|0),sum=lit.reduce((a,b)=>a+b,0),tot=A.TREE.length*MAX_LV;
 const wires=A.TREE.map((n,i)=>{const x=150*i+75,on=(tree[n.id]|0)>0;return`<path class="${on?'on':''}" style="--c:${BR_COL[n.id]}" d="M300 64 C 300 30, ${x} 40, ${x} 0"/>`}).join('');
 return`<div class="sb">${infoHtml(info,tree)}<div class="sb-frame"><div class="sb-cols">${cols}</div>
  <svg class="sb-cords" viewBox="0 0 600 64" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>
  <div class="sb-root${sum?' on':''}"><i class="lamp"></i><b>ГНЕЗДО 0</b><span>${sum?'Гудок на линии · горит '+sum+' из '+tot:'Гудок ждёт первого штекера'}</span></div></div>
</div>`}
// шнуры от гнезда ноль — точно к лампам первого уровня (меряем после рендера; без этого концы уходят в центр колонки)
export function fitCords(root){const fr=root&&root.querySelector('.sb-frame'),sv=fr&&fr.querySelector('.sb-cords'),rl=fr&&fr.querySelector('.sb-root .lamp');if(!sv||!rl)return;
 const b=sv.getBoundingClientRect();if(!b.width)return;const rx=rl.getBoundingClientRect(),cx=rx.left+rx.width/2-b.left;sv.setAttribute('viewBox',`0 0 ${b.width.toFixed(0)} 64`);sv.setAttribute('preserveAspectRatio','none');
 const stubs=[...fr.querySelectorAll('.sb-w.root')];sv.querySelectorAll('path').forEach((p,i)=>{const s=stubs[i];if(!s)return;const r=s.getBoundingClientRect(),x=r.left+r.width/2-b.left;p.setAttribute('d',`M${cx.toFixed(1)} 64 C ${cx.toFixed(1)} 30, ${x.toFixed(1)} 40, ${x.toFixed(1)} 0`)})}
