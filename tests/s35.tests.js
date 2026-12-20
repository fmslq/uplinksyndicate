// Кусок 35 (r2p26): проверки всех правок из переписки 18.11–20.12.2026.
import * as A from '../core/addict.js';
import {ITEM_BUFF,itemTotals,withItems} from '../core/buffs.js';
import {OUT,purgeK} from '../core/allies.js';
import {DIR,PERKS,modsFor,applyPerks} from '../core/missions.js';
import {CONFIG as C} from '../core/config.js';
import {SHOP_ITEMS} from '../core/meta.js';
import {ITEM_LORE} from '../story/items.js';
import {dominance} from '../core/stats.js';
import {quietHours,nagMode} from '../ui/work/nag.js';
import {partyKind,partyMsFor} from '../ui/work/party.js';
import {sprHeatLevel} from '../ui/work/sprint.js';
import {makeColSim,lookOf,SKIN} from '../core/under-sim.js';
import {KEYS} from '../core/keys.js';

export function runS35Tests(){
 const o=[],T=(n,f)=>{try{o.push([n,!!f()])}catch(e){o.push([n+' ('+e.message+')',false])}};
 T('r2p26: версия проекта обновлена',()=>C.version==='r2p26');
 T('окно серии и ослабление чистки убраны из всех источников игры',()=>{
  const lootBad=A.LOOT.some(x=>x.fast||(x.relic&&x.relic.fast));
  const perkBad=A.PERKS3.some(x=>x.fast||x.id==='p_win');
  const treeBad=A.TREE.some(x=>x.id==='res'||x.id==='grit');
  const buffBad=Object.values(ITEM_BUFF).some(x=>x.fast);
  const allyBad=Object.values(OUT).some(x=>x.opts.some(o=>o.eff&&(o.eff.fast||o.eff.purgeK)));
  const dirBad=modsFor('steady',0).fast>0;
  const legacyBad=PERKS.some(x=>x[0]==='fast');
  const shard=A.lootById('shard');
  return !lootBad&&!perkBad&&!treeBad&&!buffBad&&!allyBad&&!dirBad&&!legacyBad&&shard&&!(shard.relic&&shard.relic.fast)&&purgeK({story:{ch:{b7:'wipe'}}})===1});
 T('Коммутатор: 4 ветки по 12 уровней, цена растёт круче после 6-го, миграция возвращает Сигнал',()=>{
  const root={ad:{sig:0,sigLife:0,tree:{res:2,grit:1,gold:1},perk:{pick:'p_win',until:Date.now()+60000}}};
  const a=A.ensure(root);
  const refunded=A.treeCost(0)+A.treeCost(1)+A.treeCost(0);
  const steep=A.treeCost(6)/A.treeCost(5)>A.treeCost(4)/A.treeCost(3);
  return A.TREE.length===4&&A.TREE_MAX===12&&A.THEMES.length===13&&!a.tree.res&&!a.tree.grit&&a.tree.gold===1&&a.sig===refunded&&!a.perk.pick&&steep});
 T('Коммутатор: можно купить уровни до 12 и нельзя выше 12',()=>{
  const r={ad:{sig:1e9,sigLife:1e9,tree:{}}};
  let ok=true;for(let i=0;i<12;i++)if(!A.buyTree(r,'gold').ok)ok=false;
  return ok&&r.ad.tree.gold===12&&!A.buyTree(r,'gold').ok});
 T('перки 50 звонков: у каждого есть подробное объяснение (help)',()=>A.PERKS3.every(p=>p.help&&p.help.length>30));
 T('упрёки (nag): полностью запрещены с 00:00 до 14:30 даже на паузе',()=>{
  const t=(h,m)=>new Date(2026,11,15,h,m).getTime();
  return quietHours(t(0,0))&&quietHours(t(10,30))&&quietHours(t(14,29))&&!quietHours(t(14,30))
   &&nagMode({paused:true,onCall:false,now:t(0,30),pauseAt:t(0,1),lastAct:t(0,0)})===null
   &&nagMode({paused:true,onCall:false,now:t(13,59),pauseAt:t(13,0),lastAct:t(13,0)})===null
   &&!!nagMode({paused:true,onCall:false,now:t(14,30),pauseAt:t(14,0),lastAct:t(14,0)})});
 T('разгон: 1 засчитанный статус даёт ровно 1/5, а не 4/5 из-за сдвига dayN',()=>{
  const now=new Date(2026,11,15,15,0).getTime(),root={days:{}},G={district:1,money:0,dxp:0};
  A.warmAnswer(root,now,true,0);
  A.adAfter(root,G,{cls:'TRASH',m:10,x:10},now+1000,{state:'TX',dayN:4});
  const ws=A.warmState(root,now+2000,4);
  return ws&&ws.on&&ws.n===1});
 T('ранг: стабильность (consistency) добавляет бонус за прошлые рабочие дни',()=>{
  const now=new Date(2026,11,15,15,0).getTime(),days={};
  const dk=d=>{const x=new Date(now-d*864e5);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  for(let i=0;i<8;i++)days[dk(i)]={n:60,pts:80};
  const a=dominance({days},now),b=dominance({days:Object.fromEntries([0,1,2,3,4].map(i=>[dk(i),{n:60,pts:80}]))},now);
  return a.pts>b.pts&&a.consistencyPts>0&&a.basePts===b.basePts});
 T('праздники 25 / 100 / 200 различаются по типу и длительности',()=>partyKind(25)==='sprint'&&partyKind(100)==='hundred'&&partyKind(200)==='double'&&partyMsFor(25)<partyMsFor(100)&&partyMsFor(100)<partyMsFor(200));
 T('накал шкалы спринта растёт к 25',()=>sprHeatLevel(0)===0&&sprHeatLevel(10)===1&&sprHeatLevel(18)===2&&sprHeatLevel(22)===3);
 T('d3t2 заменён с контейнера-лофта на зенитный иллюминатор с сохранением id и эффекта',()=>{
  const it=SHOP_ITEMS.find(x=>x.id==='d3t2');
  return it&&it.name==='Зенитный иллюминатор'&&!/контейнер/i.test(it.name)&&ITEM_BUFF.d3t2.mAll===2&&ITEM_LORE.d3t2&&!/контейнер/i.test(ITEM_LORE.d3t2.lore)});
 T('Коллектор: рабочий выходит из здания (away), ждёт лифт в очереди, заходит в гараж на 3 с и возвращается',()=>{
  const sim=makeColSim({maxActive:3,garageSec:3,walkSpeed:300,liftSpeed:300,liftX:96,topY:250,doorX:260});
  sim.spawn(0,400,470);sim.spawn(1,450,470);
  let sawAway=sim.away.has(0)&&sim.away.has(1),sawGarage=false,sawQueue=false,returned=false;
  for(let i=0;i<600;i++){const st=sim.step(.05,[]);if(st.queue.length>=1)sawQueue=true;if(sim.walkers.some(w=>w.st==='inGarage'&&!w.vis))sawGarage=true;if(!st.away.size){returned=true;break}}
  return sawAway&&sawGarage&&sawQueue&&returned});
 T('Коллектор: оттенки кожи реалистичные светлые, внешность различается',()=>{
  const l0=lookOf(0),l1=lookOf(1),l2=lookOf(2);
  return SKIN.includes(l0.skin)&&SKIN.includes(l1.skin)&&(l0.shirt!==l1.shirt||l0.pat!==l2.pat||l0.skin!==l1.skin)});
 T('сцены проходов k1–k6 явно объясняют, что делать',()=>KEYS.every(k=>/Что делать:/i.test(k.why)||/сделай/i.test(k.why))&&/10 разговоров/i.test(KEYS[0].why));
 T('applyPerks не расширяет fastSec даже при старом сохранении',()=>{applyPerks({legacy:{perks:{fast:1}}});const f=C.fastSec;applyPerks({});return f===C.fastSec});
 return o}
