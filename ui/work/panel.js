// ЛЕВАЯ ПАНЕЛЬ «КОМАНДНЫЙ ЦЕНТР» (R1, ТЗ §4): 7 вкладок — СМЕНА, КАРТА, БАЗА, РАНГ, ДОСЬЕ, НАСТРОЙКИ, ТРОФЕИ.
// Только чтение игрового состояния + три действия: выбор директивы, покупка перка, конец смены. Логика — в core/.
// Ширина: ≥1180 — колонка 320 px (свёрнута — рейка 56 px); 760–1179 — рейка, открытая панель поверх; <760 — выезжает по кнопке.
import {ask} from '../kit/ask.js';
import {NODES} from '../../core/mapstate.js';
import {cellD,routeD,RIVER} from '../../art/world.js';
import {icon} from '../../art/icons.js';
import {CONFIG as C,districtThr} from '../../core/config.js';
import {DIR,PERKS,dailyMissions,buyPerk} from '../../core/missions.js';
import {dayKey,dominance,rankOf,nextRank,levelOf,LEVELS,RANKS,RANK_BONUS} from '../../core/stats.js';
import {ACH} from '../../core/achv.js';
import {pending,isClaimed,rewardAch,rewardTr,trKey} from '../../core/claim.js';
import {DIST} from '../../core/meta.js';

export const TABS=[['shift','Смена','shift'],['map','Карта','map'],['base','База','base'],['rank','Ранг','rank'],['dossier','Досье','dossier'],['settings','Настройки','settings'],['trophy','Трофеи','trophy']];
const ACC={shift:'#39ff14',map:'#3ad7ff',base:'#ffb020',rank:'#ff2bd6',dossier:'#9fe8ff',settings:'#c9d6e2',trophy:'#ffd45a'};
const DAY=864e5,esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=v=>'$'+Math.round(v||0).toLocaleString('ru'),num=v=>Math.round(v||0).toLocaleString('ru');
const pct=(a,b)=>b>0?Math.max(0,Math.min(100,a/b*100)):0;
const bar=(p,cls='')=>`<div class="cc-bar ${cls}"><i style="width:${p.toFixed(1)}%"></i></div>`;
const talksOf=d=>(d.c.TALK||0)+(d.c.CALLBACK||0)+(d.c.BOOKED||0)+(d.c.DISCOVERY||0);

// ---------- баннеры вкладок: свой рисунок на каждую, кодом (заменимы картинкой по id cc-ban-<tab>) ----------
const BAN={
 shift:c=>`${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2,r1=18,r2=i%3?24:28;return`<path d="M${230+Math.cos(a)*r1} ${32+Math.sin(a)*r1}L${230+Math.cos(a)*r2} ${32+Math.sin(a)*r2}" stroke="${c}" stroke-width="1.5" opacity=".7"/>`}).join('')}
  <circle cx="230" cy="32" r="14" fill="none" stroke="${c}" stroke-width="1.5"/><path d="M230 22v10l7 5" stroke="#fff" stroke-width="1.5" fill="none"/>
  <path d="M150 54h40l8-8h70" stroke="${c}" stroke-width="1" fill="none" opacity=".5"/>`,
 map:c=>`${[[150,30,16,9],[186,20,12,7],[214,38,18,10],[250,24,13,8],[270,46,9,6]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="1.2"/>`).join('')}
  <path d="M150 30Q168 14 186 20T214 38T250 24T270 46" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 4" fill="none" opacity=".8"/>`,
 base:c=>`${[[140,30],[160,18],[178,36],[196,8],[214,26],[232,14],[252,32],[270,22]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="16" height="${64-y}" fill="${c}" fill-opacity="${.08+i%3*.05}" stroke="${c}" stroke-width="1"/>`).join('')}
  ${Array.from({length:10},(_,i)=>`<rect x="${199+(i%2)*6}" y="${14+(i>>1)*9}" width="3" height="4" fill="#fff" opacity="${i%3?.8:.25}"/>`).join('')}`,
 rank:c=>`${[0,1,2].map(i=>`<path d="M${206} ${14+i*12}l24 12 24-12" stroke="${c}" stroke-width="${3-i*.6}" fill="none" opacity="${1-i*.25}"/>`).join('')}
  <path d="M230 4l5 9 10 2-7 7 2 10-10-5-10 5 2-10-7-7 10-2z" fill="none" stroke="#fff" stroke-width="1" opacity=".5" transform="translate(28 24) scale(.7)"/>`,
 dossier:c=>`${Array.from({length:14},(_,i)=>{const h=8+((i*37)%29);return`<rect x="${140+i*10}" y="${56-h}" width="6" height="${h}" fill="${c}" fill-opacity="${.25+i/28}"/>`}).join('')}
  <path d="M140 40L170 30 200 36 230 18 280 22" stroke="#fff" stroke-width="1.3" fill="none"/>`,
 settings:c=>`${[0,1,2].map(i=>`<path d="M150 ${16+i*16}h130" stroke="${c}" stroke-width="1.5" opacity=".5"/><circle cx="${180+i*34}" cy="${16+i*16}" r="5" fill="#0d1114" stroke="#fff" stroke-width="1.5"/>`).join('')}`,
 trophy:c=>`<path d="M218 12h24v14a12 12 0 0 1-24 0z" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.5"/><path d="M230 38v8M222 54h16M224 46h12v8h-12z" stroke="${c}" stroke-width="1.5" fill="none"/>
  ${[0,1,2,3,4].map(i=>`<ellipse cx="${206-i*2}" cy="${46-i*8}" rx="3" ry="6" transform="rotate(${-40+i*8} ${206-i*2} ${46-i*8})" fill="${c}" opacity=".55"/><ellipse cx="${254+i*2}" cy="${46-i*8}" rx="3" ry="6" transform="rotate(${40-i*8} ${254+i*2} ${46-i*8})" fill="${c}" opacity=".55"/>`).join('')}`};
const banner=(t,title,sub)=>`<div class="cc-ban" id="cc-ban-${t}" style="--a:${ACC[t]}"><svg viewBox="0 0 288 64" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs><linearGradient id="cg-${t}" x1="0" x2="1"><stop offset="0" stop-color="${ACC[t]}" stop-opacity=".22"/><stop offset=".7" stop-color="${ACC[t]}" stop-opacity="0"/></linearGradient>
 <linearGradient id="cm-${t}" x1="0" x2="1"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff"/></linearGradient><mask id="cmk-${t}"><rect width="288" height="64" fill="url(#cm-${t})"/></mask>
 <rect width="288" height="64" fill="url(#cg-${t})"/></defs><g mask="url(#cmk-${t})">${BAN[t](ACC[t])}</g></svg><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`;

// ---------- миникарта: та же карта мира R2 в миниатюре (районы-ячейки города и река из art/world.js), клик — открыть карту ----------
const miniMap=(G)=>{const cur=G.district;
 return`<button class="cc-mmb" data-go="map" title="Открыть карту мира (⇧G)"><svg class="cc-mm" viewBox="40 0 3540 2400" role="img" aria-label="Карта: район ${cur} из 12">
  <path d="${RIVER}" class="rv"/><path d="${routeD()}" class="rt"/>
  ${NODES.map(([x,y,R],i)=>{const n=i+1,st=n<cur?'cap':n===cur?'cur':'lock',dc=(DIST[i]||[])[1]||'#888';
   return`<g class="is ${st}" style="--d:${dc}"><path d="${cellD(n)}" class="b"/>${st==='cur'?`<circle cx="${x}" cy="${y}" r="${R*.7}" class="halo"/>`:''}<text x="${x}" y="${y+55}">${st==='lock'?'?':n}</text></g>`}).join('')}</svg></button>`};

// ---------- эмблема ранга кодом: щит + шевроны по номеру ранга ----------
export const emblem=(i,c)=>`<svg class="cc-emb" viewBox="0 0 64 72" aria-hidden="true"><path d="M32 3l26 9v22c0 17-12 28-26 35C18 62 6 51 6 34V12z" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="2"/>
 ${Array.from({length:i+1},(_,k)=>`<path d="M18 ${44-k*9}l14 7 14-7" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}${i>=4?`<path d="M32 12l3 6 6.5 1-4.7 4.4 1.1 6.4L32 27l-5.9 2.8 1.1-6.4L22.5 19l6.5-1z" fill="${c}"/>`:''}</svg>`;
export const RANKC=['#7c8781','#9fe8ff','#39ff14','#ffb020','#ff2bd6'];

// К24: окно ачивки — полный текст (в плитке он обрезается), крупный трофей, награда и дата.
const RAR={c:['Лёгкая','#39ff14'],r:['Средняя','#3ad7ff'],l:['Сложная','#ffc400']};
const CUP=(c,lock)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><g class="achm-rays">${Array.from({length:12},(_,i)=>`<path d="M60 60L${60+70*Math.cos(i*Math.PI/6-.12)} ${60+70*Math.sin(i*Math.PI/6-.12)}L${60+70*Math.cos(i*Math.PI/6+.12)} ${60+70*Math.sin(i*Math.PI/6+.12)}Z" fill="${c}" opacity=".10"/>`).join('')}</g>
 <circle cx="60" cy="60" r="40" fill="${c}" opacity=".08"/><path d="M40 28h40v18a20 20 0 0 1-40 0z" fill="${lock?'#2a2f33':c}" stroke="#05070a" stroke-width="3"/><path d="M40 34h-9a9 9 0 0 0 11 14M80 34h9a9 9 0 0 1-11 14" fill="none" stroke="${lock?'#3a4046':c}" stroke-width="4"/>
 <path d="M55 66h10v12h-10z" fill="${lock?'#2a2f33':c}"/><rect x="42" y="78" width="36" height="10" rx="2" fill="${lock?'#22272b':c}" stroke="#05070a" stroke-width="3"/><path class="achm-shine" d="M47 31h6v14a8 8 0 0 0 4 7" stroke="#fff" stroke-width="3" fill="none" opacity=".55"/>
 ${lock?'<g transform="translate(60 48)"><rect x="-9" y="-3" width="18" height="14" rx="2" fill="#7d8a95"/><path d="M-5 -3v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#7d8a95" stroke-width="3"/></g>':''}</svg>`;
function achModal(a,got,m,claimed){const [rn,rc]=RAR[a.r]||RAR.c,g=!!got,el=document.createElement('div');el.className='achm-wrap';el.setAttribute('role','dialog');el.setAttribute('aria-label','Ачивка');
 el.innerHTML=`<div class="achm${g?' got':''}" style="--rc:${rc}"><button class="achm-x" aria-label="Закрыть"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  <div class="achm-cup">${CUP(rc,!g)}</div><small class="achm-r">${rn} ачивка</small><h3>${g?esc(a.n):'Пока закрыта'}</h3><p class="achm-h">${esc(g||!a.hid?a.h:'Секрет. Откроется сам, в нужный момент. Просто звони.')}</p>
  <div class="achm-rw"><span>Награда</span><b>+${money(m)}</b><em>${g?(claimed?'уже забрана':'ждёт тебя'):'дадут, когда откроешь'}</em></div>
  ${g&&typeof got==='number'&&got>1e9?`<p class="achm-d">Открыта ${new Date(got).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'})}</p>`:''}</div>`;
 const close=()=>{el.classList.remove('in');removeEventListener('keydown',kd,true);setTimeout(()=>el.remove(),200)};const kd=e=>{if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();close()}};
 el.onclick=e=>{if(e.target===el||e.target.closest('.achm-x'))close()};addEventListener('keydown',kd,true);document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('in'));el.querySelector('.achm-x').focus({preventScroll:true})}
export function makePanel(o){
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ach]');if(!b)return;const a=ACH.find(x=>x.id===b.dataset.ach);if(!a)return;const got=(o.save.ach||{})[a.id];
  achModal(a,got,rewardAch(a,o.G().district),isClaimed(o.save,'a',a.id));o.sfx&&o.sfx('tick')});
 // o: {save, G:()=>G, now, d:()=>день, secs, openSettings, shiftEnd, persist, toast, act, vol:{get,set}, onLayout}
 const ui=o.save.ui||(o.save.ui={});ui.panelTab=TABS.some(t=>t[0]===ui.panelTab)?ui.panelTab:'shift';
 if(ui.panelOpen==null)ui.panelOpen=true;
 const el=document.createElement('aside');el.className='wk-cc';el.id='cc';
 el.innerHTML=`<nav class="cc-rail" role="tablist" aria-label="Командный центр">${TABS.map(([k,t,ic])=>`<button class="cc-tab" role="tab" data-tab="${k}" title="${t}" style="--a:${ACC[k]}">${icon(ic)}<span>${t}</span></button>`).join('')}
  <button class="cc-tab cc-sw" id="cc-sw" title="Коммутатор «Заря-12» (Сигнал, связисты, темы)" style="--a:#39ff14">${icon('plug')}<span>Коммутатор</span></button>
  <div class="cc-sp"></div><button class="cc-tab cc-tg" id="cc-tg" title="Свернуть / развернуть (C)">${icon('panel')}<span>Свернуть</span></button></nav>
  <div class="cc-body" id="cc-body"><div class="cc-scroll" id="cc-in"></div></div>`;
 const scrim=document.createElement('div');scrim.className='cc-scrim';
 const $=s=>el.querySelector(s),mode=()=>innerWidth>=1180?'wide':innerWidth>=760?'rail':'drawer';
 let lastTab='',raf=0;
 const day=()=>o.d()||{n:0,pts:0,xp:0,money:0,c:{},od:0,hs:0,bs:0};
 const shiftHtml=()=>{const d=day(),now=o.now(),k=dayKey(now),dir=o.save.dir||{opts:[],pick:null},locked=!!dir.pick,mdone=((o.save.mdone||{})[k])||{};
  const mins=Math.max(0,Math.round((now-((o.save.shift&&o.save.shift.start)||now))/60000)),goal=d.n>=100?(d.n>=150?200:150):100;
  return banner('shift','СМЕНА',new Date(now).toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'}))+
  `<section class="cc-sec"><div class="cc-big"><b>${d.n}</b><span>статусов · цель ${goal}</span></div>${bar(pct(d.n,goal))}
   <div class="cc-kv"><span title="Сколько раз трубку взял владелец (Talk, Call back, Owner hung up)">владелец <b>${talksOf(d)}</b></span><span>встреч <b>${d.c.BOOKED||0}</b></span><span>в смене <b>${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}</b></span>${(()=>{const t=o.tempo&&o.tempo();return t&&t.show?`<span>темп <b>${t.rate} зв/ч</b></span>`:''})()}</div></section>
  <section class="cc-sec"><h4>ДИРЕКТИВА ДНЯ${dir.pick?'':' <em>выбери одну</em>'}</h4><div class="cc-dirs">${dir.opts.map(id=>{const x=DIR.find(q=>q[0]===id)||[id,id,''];const on=dir.pick===id;
    return`<button class="cc-dir ${on?'on':''} ${dir.pick&&!on?'off':''}" data-dir="${id}" ${locked?'disabled':''}><b>${esc(x[1])}</b><span>${esc(x[2])}</span>${on?icon('check','ck'):''}</button>`}).join('')}</div>
   <p class="cc-note">${dir.pick?'Директива закреплена до конца дня. Завтра будут новые три.':'Выбор один на весь день: поменять до завтра будет нельзя.'}</p></section>
  <section class="cc-sec"><h4>ЗАДАНИЯ ДНЯ</h4>${dailyMissions(now).map(m=>{const v=Math.min(m[3],m[2](d)||0),ok=mdone[m[0]]||v>=m[3];
    return`<div class="cc-ms ${ok?'ok':''}"><div class="r"><span>${ok?icon('check','ck'):''}${esc(m[1])}</span><b>${v}/${m[3]}</b></div>${bar(pct(v,m[3]),ok?'g':'')}</div>`}).join('')}</section>
  <section class="cc-sec"><button class="wk-btn cc-wide" id="cc-end">${icon('shift')}Закончить смену</button></section>`};
 const mapHtml=()=>{const G=o.G(),i=G.district-1,D=DIST[i]||['?','#888'],thr=districtThr(G.district),p=pct(G.dxp,thr);
  return banner('map','КАРТА',`Район ${G.district} из 12`)+`<section class="cc-sec">${miniMap(G)}</section>
  <section class="cc-sec"><div class="cc-big" style="--a:${D[1]}"><b style="color:${D[1]}">${esc(D[0])}</b><span>захват ${p.toFixed(0)}%</span></div>${bar(p,'d')}
   <div class="cc-kv"><span>XP района <b>${num(G.dxp)} / ${num(thr)}</b></span></div>${D[3]?`<p class="cc-note">Босс района: <b>${esc(D[3])}</b> — ${esc(D[4]||'')}</p>`:''}</section>
  <section class="cc-sec"><button class="wk-btn cc-wide" data-go="map">${icon('map')}Открыть карту мира<kbd>⇧G</kbd></button></section>`};
 const baseHtml=()=>{const G=o.G(),L=o.save.legacy||{pts:0,perks:{}};
  return banner('base','БАЗА','Деньги и наследие')+`<section class="cc-sec"><div class="cc-two"><div class="cc-big"><b class="m">${money(G.money)}</b><span>баланс</span></div><div class="cc-big"><b>${L.pts||0}</b><span>очки наследия</span></div></div>
   <p class="cc-note">Очки наследия: 1 за смену от 100 статусов, 2 — от 150 (кнопка «Закончить смену»).</p></section>
  <section class="cc-sec"><h4>ПЕРКИ НАСЛЕДИЯ</h4>${PERKS.map(([id,n,h,c])=>{const own=L.perks&&L.perks[id],can=!own&&(L.pts||0)>=c;
   return`<div class="cc-perk ${own?'own':''}"><div><b>${esc(n)}</b><span>${esc(h)}</span></div>${own?`<i class="tag">${icon('check')}есть</i>`:`<button class="wk-btn ${can?'pri':''}" data-perk="${id}" ${can?'':'disabled'}>${c} ${icon('bolt')}</button>`}</div>`}).join('')}</section>
  <section class="cc-sec"><button class="wk-btn cc-wide" data-go="base">${icon('base')}Открыть базу<kbd>⇧H</kbd></button></section>`};
 const rankHtml=()=>{const G=o.G(),now=o.now(),dm=dominance(o.save,now),ri=rankOf(dm.pts),nx=nextRank(dm.pts),rc=RANKC[ri],lv=levelOf(G.lifeXp||0),L0=LEVELS[lv],L1=LEVELS[lv+1];
  const days=o.save.days||{},hist=Array.from({length:14},(_,i)=>{const t=now-(13-i)*DAY,k=dayKey(t),x=days[k];return{k,v:x?x.pts:0,n:x?x.n:0,w:new Date(t).getDay()%6===0,in:dm.keys.includes(k)}}),mx=Math.max(40,...hist.map(h=>h.v));
  return banner('rank','РАНГ','Влияние за 3 рабочих дня')+`<section class="cc-sec cc-rk" style="--a:${rc}">${emblem(ri,rc)}<div><b>${esc(RANKS[ri][1])}</b><span>${dm.pts} очков влияния</span>${nx?`<em>до ${esc(nx.name)}: ${nx.left}</em>`:'<em>высший ранг</em>'}<em class="cc-rkb">бонус ранга: ${RANK_BONUS[ri]?`+${RANK_BONUS[ri]}% к опыту и деньгам`:'нет'}${nx?` · следующий ранг: +${RANK_BONUS[ri+1]}%`:''}</em></div></section>
  <section class="cc-sec">${nx?bar(pct(dm.pts-RANKS[ri][0],RANKS[ri+1][0]-RANKS[ri][0]),'r'):bar(100,'r')}${dm.idle?'<p class="cc-note warn">3 рабочих дня без звонков — ранг падает до Nobody.</p>':''}</section>
  <section class="cc-sec"><h4>14 ДНЕЙ <em>в окне ранга — ярче</em></h4><div class="cc-hist">${hist.map(h=>`<i class="${h.in?'in':''} ${h.w?'we':''}" style="height:${Math.max(3,h.v/mx*100).toFixed(0)}%" title="${h.k}: ${h.n} статусов, ${h.v} очков"></i>`).join('')}</div></section>
  <section class="cc-sec"><h4>УРОВЕНЬ АККАУНТА</h4><div class="cc-big"><b>${lv+1}</b><span>${esc(L0[1])}</span></div>${L1?bar(pct((G.lifeXp||0)-L0[0],L1[0]-L0[0]),'g'):bar(100,'g')}
   <div class="cc-kv"><span>${L1?`до «${esc(L1[1])}» <b>${num(L1[0]-(G.lifeXp||0))} XP</b>`:'максимальный уровень'}</span></div></section>`};
 const sum=(ks)=>{const days=o.save.days||{},a={n:0,t:0,b:0,xp:0,m:0};for(const k of ks){const d=days[k];if(!d)continue;a.n+=d.n;a.t+=talksOf(d);a.b+=d.c.BOOKED||0;a.xp+=d.xp;a.m+=d.money}return a};
 const dossierHtml=()=>{const now=o.now(),days=o.save.days||{},all=Object.keys(days),wk=Array.from({length:7},(_,i)=>dayKey(now-i*DAY));
  const T=sum([dayKey(now)]),W=sum(wk),A=sum(all),H=Array.from({length:7},()=>Array(24).fill(0));let mx=0,any=0;
  for(const k of all){const d=days[k];if(!d||!d.h)continue;const [y,m,dd]=k.split('-'),g=(new Date(+y,m-1,+dd,12).getDay()+6)%7;for(const h in d.h){H[g][h]+=d.h[h];mx=Math.max(mx,H[g][h]);any=1}}
  const h0=6,h1=22,col=(a,i)=>`<tr><th>${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]}</th>${a.slice(h0,h1).map((v,h)=>`<td style="--v:${mx?(v/mx).toFixed(2):0}" title="${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]} ${h+h0}:00 — ${v}"></td>`).join('')}</tr>`;
  const row=(n,x)=>`<tr><th>${n}</th><td>${num(x.n)}</td><td>${num(x.t)}</td><td>${num(x.b)}</td><td>${x.n?Math.round(x.t/x.n*100):0}%</td></tr>`;
  return banner('dossier','ДОСЬЕ','Твоя статистика')+`<section class="cc-sec"><table class="cc-tbl"><thead><tr><th></th><th>статусы</th><th>владелец</th><th>встречи</th><th>конв.</th></tr></thead><tbody>${row('Сегодня',T)}${row('7 дней',W)}${row('Всего',A)}</tbody></table>
   <div class="cc-kv"><span>XP всего <b>${num(A.xp)}</b></span><span>заработано <b>${money(A.m)}</b></span></div></section>
  <section class="cc-sec"><h4>КОГДА ТЫ ЗВОНИШЬ <em>${h0}:00–${h1}:00</em></h4>${any?`<table class="cc-heat"><tbody>${H.map(col).join('')}</tbody><tfoot><tr><th></th>${Array.from({length:h1-h0},(_,i)=>`<td>${(i+h0)%3===0?i+h0:''}</td>`).join('')}</tr></tfoot></table>`:'<p class="cc-note">Карта заполнится, когда появятся статусы (часы считаются с этой версии).</p>'}</section>`};
 const settingsHtml=()=>{const v=o.vol.get();
  return banner('settings','НАСТРОЙКИ','Быстрый доступ')+`<section class="cc-sec"><h4>ГРОМКОСТЬ</h4>
   <label class="cc-sl">${icon('sfx')}<span>Звуки</span><input type="range" min="0" max="100" data-vol="sfx" value="${Math.round(v.sfx*100)}" style="--v:${Math.round(v.sfx*100)}%"></label>
   <label class="cc-sl">${icon('music')}<span>Музыка</span><input type="range" min="0" max="100" data-vol="music" value="${Math.round(v.music*100)}" style="--v:${Math.round(v.music*100)}%"></label>
   <p class="cc-note">Музыка заиграет вместе с плеером из папки; громкость уже сохраняется.</p></section>
  <section class="cc-sec"><h4>РАЗДЕЛЫ</h4><div class="cc-secs">${o.secs.map(([k,t])=>`<button class="wk-btn" data-sec="${k}">${esc(t)}</button>`).join('')}</div></section>`};
 const veil=(k,m)=>`<span class="cc-veil" aria-hidden="true"><small>${k}</small><b>Нажми — забрать</b><em>+${money(m)}</em></span>`;
 const trophyHtml=()=>{const got=o.save.ach||{},tr=(o.save.trophies||[]).slice().reverse(),n=ACH.filter(a=>got[a.id]).length,pd=pending(o.save,o.G().district);
  const rd=a=>got[a.id]&&!isClaimed(o.save,'a',a.id)?2:got[a.id]?1:0;
  const ach=ACH.slice().sort((a,b)=>rd(b)-rd(a)||(got[b.id]||0)-(got[a.id]||0));
  const trc=t=>{const k=trKey(t),ready=!isClaimed(o.save,'t',k),m=rewardTr(t,o.G().district),inner=`<i>${icon('trophy')}</i><b>${esc(t.company)}</b><span>${t.kind==='gold'?'CALL BOOKED':'DISCOVERY CALL'} · ${new Date(t.t).toLocaleDateString('ru',{day:'numeric',month:'short'})}${t.state?' · '+esc(t.state):''}</span>`;
   return ready?`<button class="cc-tr ${t.kind} ready" data-claim="t|${esc(k)}" title="Забрать трофей: +${money(m)}">${inner}${veil(t.kind==='gold'?'НОВЫЙ ТРОФЕЙ':'ТРОФЕЙ DISCOVERY',m)}</button>`:`<div class="cc-tr ${t.kind}" title="${esc(t.company)}">${inner}</div>`};
  const trs=[...tr.filter(t=>!isClaimed(o.save,'t',trKey(t))),...tr.filter(t=>isClaimed(o.save,'t',trKey(t))).slice(0,12)];
  const achc=a=>{const g=got[a.id],r=rd(a),m=rewardAch(a,o.G().district),inner=`<i>${g?icon('trophy'):icon('lock')}</i><b>${g?esc(a.n):'???'}</b><span>${esc(g||!a.hid?a.h:'секрет')}</span>`;
   return r===2?`<button class="cc-a r-${a.r} got ready" data-claim="a|${a.id}" title="Забрать: +${money(m)}">${inner}${veil({c:'ЛЁГКАЯ АЧИВКА',r:'СРЕДНЯЯ АЧИВКА',l:'СЛОЖНАЯ АЧИВКА'}[a.r]||'АЧИВКА',m)}</button>`:
    `<button type="button" class="cc-a r-${a.r} ${g?'got':'lock'}" data-ach="${a.id}" aria-label="${esc((g?a.n:'Закрытая ачивка')+': '+(g||!a.hid?a.h:'секрет'))}">${inner}</button>`};
  return banner('trophy','ТРОФЕИ',`Ачивки ${n} из ${ACH.length} · трофеев ${tr.length}`)+`<section class="cc-sec"><button class="cc-hall" data-hall>Открыть ЗАЛ ТРОФЕЕВ</button></section>`+
  (pd.length?`<section class="cc-sec cc-pend"><p class="cc-pend-t"><b>${pd.length}</b> ${pd.length===1?'награда ждёт':'наград ждут'} — нажми на светящуюся карточку · всего +${money(pd.reduce((s,x)=>s+x.money,0))}</p></section>`:'')+
  `<section class="cc-sec"><h4>ТРОФЕИ <em>встречи и discovery</em></h4>${tr.length?`<div class="cc-trs">${trs.map(trc).join('')}</div>${tr.length>trs.length?`<p class="cc-note">и ещё ${tr.length-trs.length}</p>`:''}`:'<p class="cc-note">Первая встреча станет первым трофеем.</p>'}</section>
  <section class="cc-sec"><h4>АЧИВКИ</h4><div class="ach-lg"><span class="r-c">лёгкая</span><span class="r-r">средняя</span><span class="r-l">сложная</span></div><div class="cc-ach">${ach.map(achc).join('')}</div></section>`};
 // значок «есть что забрать» на вкладке ТРОФЕИ и на кнопке панели
 const badge=()=>{const k=pending(o.save).length;[el.querySelector('.cc-tab[data-tab="trophy"]'),document.getElementById('b-cc')].forEach(b=>{if(!b)return;let d=b.querySelector('.cc-badge');
  if(!k){d&&d.remove();return}if(!d){d=document.createElement('i');d.className='cc-badge';b.appendChild(d)}d.textContent=k>9?'9+':k})};
 const R={shift:shiftHtml,map:mapHtml,base:baseHtml,rank:rankHtml,dossier:dossierHtml,settings:settingsHtml,trophy:trophyHtml};
 const render=(anim)=>{const t=ui.panelTab,box=$('#cc-in');if(!isOpen())return;const st=box.scrollTop;box.innerHTML=R[t]();
  el.style.setProperty('--a',ACC[t]);if(anim){box.classList.remove('sw');void box.offsetWidth;box.classList.add('sw');box.scrollTop=0}else box.scrollTop=st;
  [...box.querySelectorAll('.cc-sec')].forEach((s,i)=>s.style.setProperty('--i',i));lastTab=t};
 const isOpen=()=>el.classList.contains('open');
 const sync=()=>{const m=mode(),open=m==='drawer'?!!el._drawer:ui.panelOpen&&m==='wide'||!!el._over;
  el.dataset.mode=m;el.classList.toggle('open',open);scrim.classList.toggle('on',open&&m!=='wide');
  el.querySelectorAll('.cc-tab[data-tab]').forEach(b=>{b.hidden=!!o.unl&&!o.unl(b.dataset.tab);b.classList.toggle('nw',!!o.isNew&&o.isNew(b.dataset.tab));const on=b.dataset.tab===ui.panelTab;b.classList.toggle('on',on&&open);b.setAttribute('aria-selected',on&&open?'true':'false')});
  {const sw=$('#cc-sw');sw.hidden=!!o.unl&&!o.unl('tree');sw.classList.toggle('nw',!!o.isNew&&o.isNew('tree'))}const tg=$('#cc-tg');tg.title=open?'Свернуть (C)':'Развернуть (C)';tg.querySelector('span').textContent=open?'Свернуть':'Развернуть';tg.style.display=m==='drawer'?'none':'';
  o.onLayout&&o.onLayout(m,open);if(open&&lastTab!==ui.panelTab)render(true)};
 const setOpen=v=>{const m=mode();if(m==='wide'){ui.panelOpen=v;o.persist()}else if(m==='rail')el._over=v;else el._drawer=v;if(!v)lastTab='';sync();if(v)render(true)};
 const toggle=()=>setOpen(!isOpen());
 const show=t=>{if(!R[t]||(o.unl&&!o.unl(t))||(ui.panelTab===t&&isOpen()))return;tab(t)};   // как tab, но не закрывает уже открытую вкладку (шкала ранга в верхней полосе)
 const tab=t=>{if(!R[t]||(o.unl&&!o.unl(t)))return;const same=ui.panelTab===t&&isOpen();if(same){setOpen(false);return}o.seenNew&&o.seenNew(t);o.onTab&&o.onTab(t);ui.panelTab=t;o.persist();if(!isOpen())setOpen(true);else{sync();render(true)}};
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.tab)return tab(b.dataset.tab);if(b.dataset.claim){const[k,id]=b.dataset.claim.split('|');return o.claim&&o.claim(k,id,b)}if(b.id==='cc-tg')return toggle();if(b.id==='cc-sw'){o.seenNew&&o.seenNew('tree');return o.openSwitch&&o.openSwitch()}
  if(b.dataset.dir){const dir=o.save.dir;if(!dir||dir.pick)return;const id=b.dataset.dir,x=DIR.find(q=>q[0]===id)||[id,id,''];
   ask({title:'Директива: '+x[1],text:`<b>${esc(x[2])}</b><br>Точно эту? Директиву <b>нельзя поменять до конца дня</b>. Завтра будут три новые.`,ok:'Выбрать',cancel:'Подумать',skipKey:'dir',tone:'warn'}).then(y=>{
    if(!y||dir.pick)return;dir.pick=id;dir.at=Date.now();o.persist();render();o.toast('Директива дня: '+x[1]+' · до конца дня')});return}
  if(b.dataset.perk){const r=buyPerk(o.save,b.dataset.perk);o.toast(r.ok?'Перк куплен':r.why);if(r.ok)o.persist();render();return}
  if(b.dataset.sec)return o.openSettings(b.dataset.sec);if(b.dataset.go)return o.act(b.dataset.go);if(b.id==='cc-end')return o.shiftEnd()});
 el.addEventListener('input',e=>{const t=e.target;if(t.dataset.vol){setVol(t.dataset.vol,t.value/100);t.style.setProperty('--v',t.value+'%')}});
 const setVol=(k,v)=>{o.vol.set(k,v);o.onVol&&o.onVol()};
 scrim.onclick=()=>setOpen(false);
 addEventListener('resize',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(sync)});
 // обновление по событиям игры: не чаще раза в 300 мс и только если панель открыта
 let rt=0;const refresh=()=>{if(!isOpen()||rt)return;rt=setTimeout(()=>{rt=0;render()},300)};
 // куда летит награда: во вкладку ТРОФЕИ, если панель открыта, иначе в рейку/кнопку панели
 const target=()=>{const m=mode();if(m==='drawer'&&!isOpen())return null;return el.querySelector('.cc-tab[data-tab="trophy"]')};
 const catchFx=()=>{const t=target();if(t){t.classList.remove('wk-catch');void t.offsetWidth;t.classList.add('wk-catch')}if(isOpen()&&ui.panelTab==='trophy')refresh()};
 return{badge,vol:()=>o.vol.get(),setVol,el,scrim,sync,toggle,tab,show,refresh,target,catchFx,isOpen,mode,setOpen}}
