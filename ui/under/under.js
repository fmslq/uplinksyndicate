// К24: КОЛЛЕКТОР — отдельная локация (вид в разрезе, как в тайкунах). Наверху — твоя база (гараж → лофт → офис → башня),
// от люка вниз идёт шахта, под ней три уровня кабельных тоннелей «Зари». В каждом тоннеле 6 мест под здания,
// в зданиях сидят связисты. Клик по зданию — панель справа: улучшение, кто внутри, обучение, приборы.
// Почему база переезжает, а коллектор остаётся: тоннели «Зари» идут под всем городом и сходятся к одному узлу,
// люк есть под любой базой (STORY_BIBLE §12.4). Логика — core/collector.js; здесь только DOM и картинка.
import * as CO from '../../core/collector.js';
import * as A from '../../core/addict.js';
import {hearerOf} from '../../story/systems.js';
import {DIST,baseStage} from '../../core/meta.js';
import {dayKey} from '../../core/stats.js';
import {makeColSim,lookOf} from '../../core/under-sim.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $m=v=>'$'+Math.round(v).toLocaleString('ru');
const pc=v=>'+'+(Math.round(v*10)/10).toLocaleString('ru')+'%';
const TC=r=>(A.TIER[r]||['','#9aa'])[1];
const dn=d=>(DIST[d-1]||[''])[0];
const RM=typeof matchMedia!=='undefined'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const XI='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const LOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
// ---------- геометрия разреза ----------
const W=1200,GY=250,LY0=300,LH=210,LG=34,TX=150,TW=1030,SN=6,SW=TW/SN,SX=96;
const ly=pi=>LY0+pi*(LH+LG);
const rng=seed=>()=>(seed=Math.imul(seed^seed>>>15,2246822519)+1>>>0)/4294967296;
const STG=['Гараж','Лофт в доках','Офис в Downtown','Башня'];
// город на горизонте
function skyline(){const r=rng(7);let b='',w='';for(let x=-10;x<W+10;){const bw=34+r()*70,bh=40+r()*140;b+=`M${x} ${GY}V${GY-bh}h${bw}V${GY}z`;for(let y=GY-bh+10;y<GY-8;y+=13)for(let k=x+5;k<x+bw-6;k+=11)if(r()<.16)w+=`M${k} ${y}h4v6h-4z`;x+=bw+3}
 return`<path d="${b}" fill="#0b1119"/><path class="ug-win" d="${w}" fill="#ffc46b"/>`}
// база наверху — по стадии
function baseArt(st){const x=SX+60;
 if(st===0)return`<g class="ug-base"><path d="M${x} ${GY}V${GY-92}l140 -26 140 26V${GY}z" fill="#2a2f33" stroke="#05070a" stroke-width="3"/>
  ${Array.from({length:14},(_,i)=>`<path d="M${x+10+i*20} ${GY-2}V${GY-88+Math.abs(7-i)*-3.5+24}" stroke="#20252a" stroke-width="6"/>`).join('')}
  <rect x="${x+86}" y="${GY-70}" width="108" height="70" fill="#0d1012"/><rect class="ug-glow" x="${x+86}" y="${GY-26}" width="108" height="26" fill="#ffb347" opacity=".55"/>
  ${Array.from({length:6},(_,i)=>`<path d="M${x+86} ${GY-70+i*8}h108" stroke="#3a4248" stroke-width="5"/>`).join('')}
  <circle cx="${x+330}" cy="${GY-14}" r="14" fill="#141414" stroke="#2a2a2a" stroke-width="5"/><circle cx="${x+356}" cy="${GY-12}" r="12" fill="#141414" stroke="#2a2a2a" stroke-width="5"/>
  <path d="M${x+300} ${GY-60}v60M${x+300} ${GY-60}l30 -40" stroke="#4b5257" stroke-width="4"/></g>`;
 if(st===1)return`<g class="ug-base"><rect x="${x}" y="${GY-70}" width="230" height="70" fill="#7a2418" stroke="#05070a" stroke-width="3"/><rect x="${x+40}" y="${GY-140}" width="230" height="70" fill="#14606a" stroke="#05070a" stroke-width="3"/>
  ${Array.from({length:11},(_,i)=>`<path d="M${x+10+i*20} ${GY-66}v62" stroke="#5e1a10" stroke-width="5"/><path d="M${x+50+i*20} ${GY-136}v62" stroke="#0e464e" stroke-width="5"/>`).join('')}
  <rect class="ug-glow" x="${x+70}" y="${GY-122}" width="60" height="30" fill="#ffc46b"/><rect class="ug-glow" x="${x+160}" y="${GY-122}" width="60" height="30" fill="#ffc46b"/><rect x="${x+20}" y="${GY-52}" width="50" height="52" fill="#120806"/>
  <path d="M${x+330} ${GY}V${GY-200}h-150M${x+330} ${GY-200}l40 30" stroke="#3a3f44" stroke-width="6" fill="none"/><path d="M${x+200} ${GY-200}v40" stroke="#3a3f44" stroke-width="2"/></g>`;
 if(st===2)return`<g class="ug-base"><rect x="${x}" y="${GY-235}" width="250" height="235" fill="#101a24" stroke="#05070a" stroke-width="3"/>
  ${Array.from({length:9},(_,r)=>Array.from({length:8},(_,c)=>`<rect class="${(r*8+c)%5===2?'ug-glow':''}" x="${x+12+c*29}" y="${GY-225+r*24}" width="20" height="15" fill="${(r*7+c*3)%4?'#29475e':'#ffc46b'}"/>`).join('')).join('')}
  <rect x="${x+95}" y="${GY-36}" width="60" height="36" fill="#3ad7ff" opacity=".35"/><text x="${x+125}" y="${GY-244}" text-anchor="middle" class="ug-sign">UPLINK</text></g>`;
 return`<g class="ug-base"><path d="M${x+60} ${GY}V${GY-230}l60 -20 60 20V${GY}z" fill="#0f1620" stroke="#05070a" stroke-width="3"/>
  ${Array.from({length:12},(_,r)=>Array.from({length:4},(_,c)=>`<rect class="${(r+c)%3===0?'ug-glow':''}" x="${x+72+c*27}" y="${GY-222+r*18}" width="18" height="11" fill="${(r+c)%3?'#2b4a66':'#ffc46b'}"/>`).join('')).join('')}
  <path d="M${x+120} ${GY-250}V${GY-300}" stroke="#8a96a3" stroke-width="3"/><circle class="ug-led" cx="${x+120}" cy="${GY-302}" r="4" fill="#ff1f3d"/>
  <ellipse cx="${x+20}" cy="${GY-170}" rx="70" ry="12" fill="#1c2630" opacity=".8"/><ellipse cx="${x+250}" cy="${GY-120}" rx="80" ry="12" fill="#1c2630" opacity=".8"/></g>`}
// человечек за столом: голова, плечи, наушники, телефон; внешность разная (кожа в светлой гамме, цвет/узор одежды); d — прибор, lv — уровень
const man=(x,y,s,d,lv,k,i,walk=false)=>{const L=lookOf(i),pat=L.pat===1?`<path d="M-4 -10h8" stroke="${L.accent}" stroke-width="1.6"/>`:L.pat===2?`<rect x="1" y="-11" width="3.5" height="3.5" fill="${L.accent}"/>`:'';
 return`<g class="ug-man${d?' dv':''}${walk?' walk':''}" data-op="${i}" transform="translate(${x} ${y}) scale(${s})" style="--dl:${(i*0.37%2.4).toFixed(2)}s;--sk:${L.skin};--sr:${L.shirt}${d?`;--dc:${TC(d.r)}`:''}">
 ${d?'<circle class="halo" cx="0" cy="-20" r="13"/>':''}<rect class="desk" x="-11" y="-4" width="22" height="5" rx="1"/><rect class="ph" x="4" y="-8" width="6" height="4" rx="1"/>
 <g class="bd"><path class="sh" d="M-8 -4q0-11 8-11t8 11z"/>${pat}<circle class="hd" cx="0" cy="-20" r="5.4"/><path class="hs" d="M-6 -21a6 6 0 0 1 12 0"/><rect class="ear" x="-7.4" y="-22" width="2.6" height="4" rx="1"/></g>
 ${lv?`<g class="lv">${Array.from({length:lv},(_,j)=>`<rect x="${-9+j*3.2}" y="2.6" width="2.4" height="2.4"/>`).join('')}</g>`:''}<title>${esc(k)}</title></g>`};
const seatDot=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect class="ug-seat" x="-9" y="-4" width="18" height="4" rx="1"/><circle class="ug-seat" cx="0" cy="-14" r="4"/></g>`;
// здание в слоте: w×h, пол на y+h
function bldArt(B,x,y,w,h){const cx=x+w/2,f=y+h;
 if(B.id==='tent')return`<path d="M${x+8} ${f}L${cx} ${y+34}L${x+w-8} ${f}z" fill="#3f4a2c" stroke="#05070a" stroke-width="2.5"/><path d="M${cx} ${y+34}L${cx-12} ${f}M${cx} ${y+34}L${cx+16} ${f}" stroke="#2c3520" stroke-width="2"/>
  <path d="M${x+22} ${f}L${cx} ${y+60}L${x+w-22} ${f}z" fill="#141a10"/><path d="M${cx} ${y+12}V${y+34}" stroke="#555" stroke-width="1.5"/><circle class="ug-lamp" cx="${cx}" cy="${y+12}" r="4" fill="#ffc46b"/>
  <rect x="${x+w-30}" y="${f-14}" width="18" height="14" fill="#5a4025" stroke="#05070a"/>`;
 if(B.id==='room')return`<rect x="${x+8}" y="${y+40}" width="${w-16}" height="${h-40}" fill="#4a2a22" stroke="#05070a" stroke-width="2.5"/>${Array.from({length:6},(_,i)=>`<path d="M${x+8} ${y+52+i*16}h${w-16}" stroke="#3a1e18" stroke-width="1.5"/>`).join('')}
  <path d="M${x+2} ${y+42}L${cx} ${y+20}L${x+w-2} ${y+42}z" fill="#2c3238" stroke="#05070a" stroke-width="2.5"/><rect x="${x+16}" y="${y+50}" width="${w-32}" height="${h-58}" fill="#160d0b"/>
  <rect class="ug-glow" x="${x+16}" y="${y+50}" width="${w-32}" height="${h-58}" fill="#ffb347" opacity=".14"/><text class="ug-plate" x="${cx}" y="${y+36}" text-anchor="middle">ОБХОДЧИК</text>`;
 if(B.id==='hall')return`<rect x="${x+2}" y="${y+22}" width="${w-4}" height="${h-22}" rx="4" fill="#15222c" stroke="#05070a" stroke-width="2.5"/>
  ${[0,1,2,3,4].map(i=>`<rect x="${x+10+i*27}" y="${y+28}" width="20" height="30" fill="#0b1218" stroke="#24384a"/>${[0,1,2].map(j=>`<circle class="ug-led" style="--dl:${((i*3+j)*.29%1.7).toFixed(2)}s" cx="${x+14+i*27+j*6}" cy="${y+34+j*8}" r="1.6" fill="${['#39ff14','#3ad7ff','#ffc400'][(i+j)%3]}"/>`).join('')}`).join('')}
  ${[0,1,2].map(i=>`<path d="M${x+20+i*50} ${y+22}q10 -14 24 0" stroke="#1d2f3d" stroke-width="3" fill="none"/>`).join('')}`;
 return`<rect x="${x}" y="${y+14}" width="${w}" height="${h-14}" rx="6" fill="#1b1424" stroke="#05070a" stroke-width="2.5"/>
  ${[-1,1].map(s=>`<path d="M${cx+s*w/2} ${y+40}C${cx+s*30} ${y+40} ${cx+s*20} ${y+30} ${cx} ${y+30}" stroke="#c46a2a" stroke-width="4" fill="none"/>`).join('')}
  <circle cx="${cx}" cy="${y+30}" r="13" fill="#0b0710" stroke="#ff2bd6" stroke-width="2"/><circle class="ug-core" cx="${cx}" cy="${y+30}" r="6" fill="#ff2bd6"/>
  ${[0,1,2,3,4,5].map(i=>`<rect x="${x+6+i*24}" y="${y+48}" width="16" height="12" fill="#0e0a14" stroke="#3a2650"/><circle class="ug-led" style="--dl:${(i*.41%1.7).toFixed(2)}s" cx="${x+10+i*24}" cy="${y+54}" r="1.5" fill="#ff2bd6"/>`).join('')}`}
// места внутри здания: ряды у пола (отсутствующие в away — вышли на прогулку/в гараж, место пустое)
function seatsArt(n,occ,o,x,y,w,h,away=null){const cols=n<=2?2:5,rows=Math.ceil(n/cols),s=n<=5?1:n<=10?.82:.62,gx=(w-16)/cols,gy=n<=10?28:20,y0=y+h-8-(rows-1)*gy;
 return occ.map((p,k)=>{const X=x+8+gx*(k%cols)+gx/2,Y=y0+Math.floor(k/cols)*gy;if(p==null||(away&&away.has(p)))return seatDot(X,Y,s);const nm=hearerOf(p)[0];return man(X,Y,s,CO.devOf((o.dev||{})[p]),CO.lvOf(o,p),nm+' · ур. '+CO.lvOf(o,p),p)}).join('')}
export function underSvg({o,st,district,sel,n,away=null}){const seat=CO.seating(o),H=ly(CO.COL.plots.length)+20;
 let s=`<defs><linearGradient id="ug-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060914"/><stop offset="1" stop-color="#1a1030"/></linearGradient>
  <linearGradient id="ug-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1712"/><stop offset="1" stop-color="#0b0a09"/></linearGradient>
  <linearGradient id="ug-tun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a1f"/><stop offset="1" stop-color="#0a0f12"/></linearGradient>
  <radialGradient id="ug-lit" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#ffc46b" stop-opacity=".16"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${GY}" fill="url(#ug-sky)"/>${skyline()}<rect y="${GY}" width="${W}" height="${H-GY}" fill="url(#ug-earth)"/>
  ${(()=>{const r=rng(3);let p='';for(let i=0;i<90;i++)p+=`M${(r()*W).toFixed(0)} ${(GY+20+r()*(H-GY-30)).toFixed(0)}h${(4+r()*14).toFixed(0)}`;return`<path d="${p}" stroke="#2a241c" stroke-width="3" stroke-linecap="round"/>`})()}
  <path d="M0 ${GY}H${W}" stroke="#3a3328" stroke-width="5"/>${baseArt(st)}
  <text class="ug-cap" x="${SX+60}" y="${GY+26}">ТВОЯ БАЗА · ${esc(STG[st].toUpperCase())}</text>
  <text class="ug-cap dim" x="${W-20}" y="${GY+26}" text-anchor="end">медные линии «Зари» идут под всеми районами</text>
  <rect x="${SX-18}" y="${GY-6}" width="36" height="8" rx="2" fill="#3a3f44" stroke="#05070a" stroke-width="2"/>
  <rect x="${SX-14}" y="${GY+2}" width="28" height="${H-GY-30}" fill="#07090b" stroke="#2a2f33" stroke-width="2"/>
  <path d="M${SX-8} ${GY+6}V${H-30}M${SX+8} ${GY+6}V${H-30}" stroke="#3a3f44" stroke-width="2"/>${Array.from({length:Math.floor((H-GY-40)/14)},(_,i)=>`<path d="M${SX-8} ${GY+12+i*14}h16" stroke="#4a5056" stroke-width="2"/>`).join('')}
  <g class="ug-lift" id="ug-lift" transform="translate(0 0)"><rect x="${SX-12}" y="${GY-30}" width="24" height="30" rx="2" fill="none" stroke="#ffc400" stroke-width="2"/></g>`;
 CO.COL.plots.forEach((p,pi)=>{const y=ly(pi),own=pi<(o.plot|0),can=pi===(o.plot|0),lk=district<p.d,fl=y+LH-18;
  s+=`<path d="M${SX+14} ${fl-10}H${TX}" stroke="#2a2f33" stroke-width="22"/><text class="ug-cap dim" x="${SX+22}" y="${y+LH/2-16}">−${pi+1}</text>
   <rect class="ug-tun${own?' own':''}" x="${TX}" y="${y}" width="${TW}" height="${LH}" rx="30" fill="url(#ug-tun)"/>
   ${own?`<rect x="${TX}" y="${y}" width="${TW}" height="${LH}" rx="30" fill="url(#ug-lit)"/>${Array.from({length:6},(_,i)=>`<circle class="ug-lamp" style="--dl:${(i*.7).toFixed(1)}s" cx="${TX+80+i*175}" cy="${y+12}" r="3" fill="#ffc46b"/>`).join('')}`:''}
   <path class="ug-cab${own?' on':''}" d="M${TX+16} ${fl+8}H${TX+TW-16}"/>${own?`<path class="ug-pulse" d="M${TX+16} ${fl+8}H${TX+TW-16}"/>`:''}
   <text class="ug-lvl" x="${TX+24}" y="${y+28}">${esc(p.n.toUpperCase())}</text>`;
  for(let k=0;k<SN;k++){const gi=pi*SN+k,x=TX+8+k*SW,yy=y+38,w=SW-16,h=LH-78,B=own&&CO.bldOf((o.bld||[])[gi]),z=seat.find(q=>q.slot===gi);
   if(!own)continue;
   s+=`<g class="ug-slot${B?' has':''}${sel===gi?' sel':''}" data-ug-slot="${gi}" tabindex="0" role="button" aria-label="${esc(B?B.n:'Пустое место — построить')}">
    <rect class="ug-hit" x="${x-4}" y="${yy-6}" width="${w+8}" height="${h+12}" rx="10"/>
    ${B?bldArt(B,x,yy,w,h)+seatsArt(B.cap,z?z.seats:[],o,x,yy,w,h,away)+`<text class="ug-bn" x="${x+w/2}" y="${yy+h+17}" text-anchor="middle">${esc(B.n)} · ${(z?z.seats.filter(v=>v!=null&&!(away&&away.has(v))).length:0)}/${B.cap}</text>`
     :`<rect class="ug-empty" x="${x+6}" y="${yy+14}" width="${w-12}" height="${h-14}" rx="8"/><text class="ug-plus" x="${x+w/2}" y="${yy+h/2+14}" text-anchor="middle">+</text><text class="ug-bn dim" x="${x+w/2}" y="${yy+h/2+36}" text-anchor="middle">построить</text>`}</g>`}
  if(!own)s+=`<g class="ug-lock${can&&!lk?' can':''}${sel==='p'+pi?' sel':''}" data-ug-plot="${pi}" tabindex="0" role="button" aria-label="${esc(p.n)}">
   <rect x="${TX}" y="${y}" width="${TW}" height="${LH}" rx="30" fill="#05070a" opacity=".72"/>
   ${Array.from({length:7},(_,i)=>`<path d="M${TX+60+i*150} ${y+40}l40 ${LH-70}" stroke="#14181c" stroke-width="16"/>`).join('')}
   <text class="ug-lt" x="${TX+TW/2}" y="${y+LH/2-4}" text-anchor="middle">${lk?'ЗАВАЛЕНО':can?'УЧАСТОК ПРОДАЁТСЯ':'ЗАКРЫТО'}</text>
   <text class="ug-ls" x="${TX+TW/2}" y="${y+LH/2+22}" text-anchor="middle">${lk?`откроется в районе ${p.d} · ${esc(dn(p.d))}`:can?`${$m(p.cost)} · нажми, чтобы купить`:'сначала купи участок выше'}</text></g>`});
 return{svg:s+`<g id="ug-walkers"></g>`,H}}
export function makeUnder(o){ // o: {save, G:()=>G, persist, toast, sfx, fx, now, dayN, onClose}
 let el=null,sel=-1,sim=makeColSim({liftX:SX,topY:GY,doorX:SX+198,garageSec:3}),raf=0,lastT=0,lastAwayKey='';
 const a=()=>A.ensure(o.save()),G=()=>o.G(),D=()=>G().district||1,ops=()=>CO.colEnsure(a());
 const reduce=()=>RM.matches||(o.fx&&o.fx()==='off');
 const isOpen=()=>!!el;
 const kpi=()=>{const x=ops(),cap=CO.capOf(x),n=x.n|0,b=CO.opsBonus({ops:x}),c=A.OPS.opCost(n);
  return`<div class="ug-kpi"><span><small>Связистов</small><b>${n}<i>/${cap}</i></b></span><span><small>Прибавка к XP и $</small><b class="g">${pc(b)}</b></span>
   <span><small>Следующий связист</small><b>${pc(CO.COL.perOp)}</b></span><span><small>Деньги</small><b class="m">${$m(G().money)}</b></span></div>
   <button class="ug-hire" data-ug-hire ${n>=cap||G().money<c?'disabled':''}><b>Взять связиста</b><small>${n>=cap?(cap?'нет свободных мест':'сначала построй здание'):$m(c)}</small></button>`};
 // --- боковая панель ---
 const resident=(x,i)=>{const [nm,bio]=hearerOf(i),lv=CO.lvOf(x,i),d=CO.devOf((x.dev||{})[i]),cap=CO.lvCap(D()),cost=CO.COL.train.cost(lv),inv=Object.entries(x.inv||{}).filter(([,k])=>k>0);
  const tr=lv>=CO.COL.train.max?`<span class="ug-tr max">Максимальный уровень</span>`
   :lv>=cap?`<span class="ug-tr lk">${LOCK}Уровень ${lv+1} — с района ${CO.lvFromD(lv)} (${esc(dn(CO.lvFromD(lv)))}), ${pc(CO.COL.train.per)}</span>`
   :`<button class="ug-tr" data-ug-train="${i}" ${G().money<cost?'disabled':''}><b>Обучить</b><span>до ур. ${lv+1} · ${pc(CO.COL.train.per)}</span><em>${$m(cost)}</em></button>`;
  return`<li${d?` style="--dc:${TC(d.r)}"`:''}><div class="ug-r1"><i class="ug-av">${i+1}</i><div><b>${esc(nm)}</b><small>${esc(bio)}</small></div><em>${pc(CO.opGain(x,i))}</em></div>
   <div class="ug-r2"><span class="ug-lvb">ур. ${lv}<i style="--p:${(lv/CO.COL.train.max*100).toFixed(0)}%"></i></span>
    <select data-ug-eq="${i}" aria-label="Прибор для ${esc(nm)}"><option value="">${d?'Снять прибор':'Без прибора'}</option>${d?`<option value="${d.id}" selected>${esc(d.n)} (${pc(d.b)})</option>`:''}${inv.map(([id,k])=>{const Dv=CO.devOf(id);return Dv?`<option value="${id}">${esc(Dv.n)} ${pc(Dv.b)} · ${k} шт</option>`:''}).join('')}</select></div>${tr}</li>`};
 const optBtn=(x,slot,b)=>{const c=CO.buildCost(x,slot,b.id),lk=D()<(b.d||1),cur=CO.bldOf((x.bld||[])[slot]);
  return lk?`<div class="ug-opt lk">${LOCK}<b>${esc(b.n)}</b><small>${b.cap} мест · откроется в районе ${b.d} (${esc(dn(b.d))})</small></div>`
   :`<button class="ug-opt" data-ug-build="${slot}|${b.id}" ${G().money<c?'disabled':''}><b>${cur?'Улучшить до: ':''}${esc(b.n)}</b><small>${b.cap} мест${cur?` (сейчас ${cur.cap})`:''} · ${esc(b.t)}</small><em>${$m(c)}</em></button>`};
 const side=()=>{const x=ops();
  if(typeof sel==='string'){const pi=+sel.slice(1),p=CO.COL.plots[pi],lk=D()<p.d,can=pi===(x.plot|0);
   return`<h3>${esc(p.n)}</h3><p class="ug-t">${esc(p.t)}</p><p class="ug-t">Участок даёт ${p.slots} мест под здания.</p>
    ${lk?`<div class="ug-note lk">${LOCK}Тоннель завален. Расчистить его можно с района ${p.d} (${esc(dn(p.d))}).</div>`:can?`<button class="ug-big" data-ug-plot-buy ${G().money<p.cost?'disabled':''}>Купить участок · ${$m(p.cost)}</button>`:'<div class="ug-note">Сначала купи участок уровнем выше.</div>'}`}
  if(sel>=0){const B=CO.bldOf((x.bld||[])[sel]),z=CO.seating(x).find(q=>q.slot===sel),who=z?z.seats.filter(v=>v!=null):[],up=CO.COL.BLD.filter(b=>!B||b.cap>B.cap);
   const pl=CO.COL.plots[Math.floor(sel/SN)];
   return`<h3>${B?esc(B.n):'Пустое место'}</h3><p class="ug-sub">${esc(pl.n)} · место ${sel%SN+1}${B?` · занято ${who.length} из ${B.cap}`:''}</p>
    ${B?`<p class="ug-t">${esc(B.t)}</p>`:'<p class="ug-t">Здесь можно поставить здание. Чем больше здание, тем больше в нём мест для связистов.</p>'}
    <h4>${B?'Улучшить здание':'Построить'}</h4>${up.length?`<div class="ug-opts">${up.map(b=>optBtn(x,sel,b)).join('')}</div>${B?'<p class="ug-foot">При улучшении половина цены старого здания засчитывается.</p>':''}`:'<div class="ug-note">Это самое большое здание. Больше мест — только в новом здании рядом.</div>'}
    ${B?`<h4>Кто внутри · ${who.length}</h4>${who.length?`<ul class="ug-res">${who.map(i=>resident(x,i)).join('')}</ul>`:''}${who.length<B.cap?`<div class="ug-note">Свободно мест: ${B.cap-who.length}. Новый связист сядет на первое свободное место — кнопка «Взять связиста» наверху.</div>`:''}`:''}`}
  const st=CO.devStock(a(),dayKey(o.now?o.now():Date.now()),o.dayN?o.dayN():0),inv=Object.entries(x.inv||{}).filter(([,k])=>k>0),defs=x.def||[];
  return`<h3>Как это работает</h3><ol class="ug-how"><li><b>Участок.</b> Сначала купи у Лома кусок тоннеля. На нём есть место под ${SN} зданий.</li>
    <li><b>Здание.</b> Палатка, каморка, аппаратная или узловая. Чем больше здание, тем больше в нём мест.</li>
    <li><b>Связист.</b> Каждый связист навсегда добавляет ${pc(CO.COL.perOp)} к XP и деньгам за звонки.</li>
    <li><b>Обучение.</b> Нажми на здание и обучи связиста: каждый уровень даёт ещё ${pc(CO.COL.train.per)}. Новые уровни открываются с новыми районами.</li>
    <li><b>Прибор.</b> Каждому связисту можно выдать один прибор, он добавляет ещё. Приборы продаёт Лом в магазине базы.</li></ol>
   ${!(x.plot|0)?`<div class="ug-lom"><b>Лом</b><p>Участок у главного кабеля — мой. Ну как мой: я просто спустился сюда первым. Продам. Строить будешь сам.</p><button class="ug-big" data-ug-plot-buy ${G().money<CO.COL.plots[0].cost?'disabled':''}>Купить «${esc(CO.COL.plots[0].n)}» · ${$m(CO.COL.plots[0].cost)}</button></div>`:''}
   <h4>Ящик приборов · ${inv.reduce((s,[,k])=>s+k,0)}</h4>${inv.length?`<div class="ug-inv">${inv.map(([id,k])=>{const Dv=CO.devOf(id);return Dv?`<span style="--dc:${TC(Dv.r)}"><b>${esc(Dv.n)}</b> ${pc(Dv.b)}${k>1?' ×'+k:''}</span>`:''}).join('')}</div>`:''}
   <p class="ug-foot">${st.open?`Лом сегодня спустился с ящиком: в магазине базы на вкладке «Девайсы» есть ${st.items.filter(q=>!q.sold).length} шт.`:`Лом приносит приборы только в те дни, когда сделано ${CO.COL.devDay} звонков. Сегодня осталось ${st.need}.`} Выдать прибор — в карточке связиста.</p>
   ${defs.length?`<h4>Перебежчики · ${defs.length}</h4><ul class="ug-defs">${defs.map(q=>`<li><b>${esc(q.nm)}</b> ${esc(q.b)} <em>${pc(CO.COL.perOp)}</em></li>`).join('')}</ul>`:''}`};
 const draw=()=>{if(!el)return;const x=ops(),{svg,H}=underSvg({o:x,st:baseStage(D()),district:D(),sel,n:x.n|0,away:sim.away});
  const sc=el.querySelector('.ug-scene'),top=sc?sc.scrollTop:0,sd=el.querySelector('.ug-side'),stp=sd?sd.scrollTop:0,same=el.dataset.sel===String(sel);
  el.innerHTML=`<header class="ug-top"><div class="ug-ttl"><small>ПОД БАЗОЙ</small><b>Коллектор</b><span>кабельные тоннели «Зари»</span></div>${kpi()}
    <button class="ug-x" data-ug-x aria-label="Наверх">${XI}<span>Наверх</span><kbd>Esc</kbd></button></header>
   <div class="ug-main"><div class="ug-scene"><svg class="ug-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Коллектор в разрезе: база, шахта, тоннели, здания и связисты">${svg}</svg></div>
    <aside class="ug-side${sel===-1?' home':''}">${sel!==-1?`<button class="ug-back" data-ug-back>← Обзор</button>`:''}${side()}</aside></div>`;
  el.dataset.sel=String(sel);const sc2=el.querySelector('.ug-scene');sc2.scrollTop=top;if(same)el.querySelector('.ug-side').scrollTop=stp;bind()};
 const done=(r,msg,snd='ching')=>{if(!r.ok){o.toast&&o.toast(r.why,'bad');o.sfx&&o.sfx('error');return false}o.sfx&&o.sfx(snd);o.persist&&o.persist();msg&&o.toast&&o.toast(msg,'gold');return true};
 const bind=()=>{
  el.querySelectorAll('[data-ug-slot]').forEach(g=>{g.onclick=()=>{const v=+g.dataset.ugSlot;sel=sel===v?-1:v;o.sfx&&o.sfx('tick');draw()};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}});
  el.querySelectorAll('[data-ug-plot]').forEach(g=>{g.onclick=()=>{const v='p'+g.dataset.ugPlot;sel=sel===v?-1:v;o.sfx&&o.sfx('tick');draw()};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}});
  el.querySelectorAll('[data-ug-plot-buy]').forEach(b=>b.onclick=()=>{const r=CO.buyPlot(a(),G(),D());if(done(r,`Участок «${r.plot&&r.plot.n}» твой. Нажми на пустое место, чтобы построить`,'levelup'))sel=(ops().plot-1)*SN;draw()});
  el.querySelectorAll('[data-ug-build]').forEach(b=>b.onclick=()=>{const [sl,id]=b.dataset.ugBuild.split('|');const r=CO.build(a(),G(),+sl,id,D());done(r,r.b&&`${r.b.n}: ${r.b.cap} мест`);draw()});
  el.querySelectorAll('[data-ug-train]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ugTrain,r=CO.trainOp(a(),G(),i,D());done(r,r.ok&&`${hearerOf(i)[0]}: уровень ${r.lv}, ещё ${pc(CO.COL.train.per)}`,'levelup');draw()});
  el.querySelectorAll('[data-ug-eq]').forEach(s=>s.onchange=()=>{const i=+s.dataset.ugEq,v=s.value,r=v?CO.equipDev(a(),i,v):CO.unequipDev(a(),i);done(r.ok||!v?{ok:true}:r,null,v?'levelup':'tick');draw()});
  const h=el.querySelector('[data-ug-hire]');if(h)h.onclick=()=>{const r=A.hireOp(o.save(),G());if(done(r,`Новый связист: ${hearerOf((ops().n|0)-1)[0]}. Ещё ${pc(CO.COL.perOp)} к XP и $`)){const z=CO.seating(ops()).find(q=>q.seats.includes((ops().n|0)-1));if(z)sel=z.slot}draw()};
  el.querySelector('[data-ug-x]').onclick=close;const bk=el.querySelector('[data-ug-back]');if(bk)bk.onclick=()=>{sel=-1;draw()}};
 const kd=e=>{if(!el)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(sel!==-1){sel=-1;draw()}else close()}};
 const cands=()=>{const x=ops(),seat=CO.seating(x),out=[];for(const z of seat){const pi=Math.floor(z.slot/SN),k=z.slot%SN,bx=TX+8+k*SW+(SW-16)/2,fy=ly(pi)+LH-18;for(const p of z.seats)if(p!=null)out.push({id:p,x:bx,y:fy})}return out};
 const anim=t=>{if(!el)return;if(reduce()){raf=0;return}const dt=lastT?Math.min(.08,(t-lastT)/1000):.016;lastT=t;
  const st=sim.step(dt,cands()),ak=[...st.away].sort().join(',');if(ak!==lastAwayKey){lastAwayKey=ak;draw()}
  const lf=el.querySelector('#ug-lift');if(lf)lf.setAttribute('transform',`translate(0 ${(st.liftY-GY).toFixed(1)})`);
  const wg=el.querySelector('#ug-walkers');if(wg)wg.innerHTML=st.walkers.filter(w=>w.vis).map(w=>man(w.x.toFixed(1),w.y.toFixed(1),.9,null,0,hearerOf(w.id)[0],w.id,true)).join('');
  raf=requestAnimationFrame(anim)};
 function open(){if(el){draw();return}el=document.createElement('div');el.className='ug'+(reduce()?' still':'');el.setAttribute('role','dialog');el.setAttribute('aria-label','Коллектор');
  document.body.appendChild(el);addEventListener('keydown',kd,true);sel=-1;sim.clear();lastT=0;lastAwayKey='';draw();if(!reduce())raf=requestAnimationFrame(anim);requestAnimationFrame(()=>el&&el.classList.add('in'));o.sfx&&o.sfx('tick')}
 function close(){if(!el)return;cancelAnimationFrame(raf);raf=0;sim.clear();const e=el;el=null;removeEventListener('keydown',kd,true);e.classList.remove('in');setTimeout(()=>e.remove(),reduce()?0:240);o.onClose&&o.onClose()}
 return{open,close,isOpen,draw}}
export function runUnderTests(){const o=[],T=(nm,f)=>{try{o.push([nm,!!f()])}catch(e){o.push([nm+' ('+e.message+')',false])}};
 const x=CO.colEnsure({ops:{n:3}});x.plot=2;x.bld=['tent','hall',null,null,null,null,'node'];x.lv={0:2};
 const r=underSvg({o:x,st:1,district:6,sel:1,n:3});
 T('Коллектор-локация: разрез рисует базу, 2 своих тоннеля и закрытый третий',()=>r.svg.includes('ТВОЯ БАЗА · ЛОФТ В ДОКАХ')&&(r.svg.match(/data-ug-slot=/g)||[]).length===12&&(r.svg.match(/data-ug-plot=/g)||[]).length===1&&r.svg.includes('откроется в районе 10'));
 T('Коллектор-локация: в зданиях видно связистов и свободные места',()=>(r.svg.match(/class="ug-man(?! walk)/g)||[]).length===3&&r.svg.includes('ug-seat'));
 return o}
