// Кусок 34: босс больше не выскакивает на экран сам. Когда до него дошла очередь:
//  1) бой откладывается (core/bosslater.js: урон копится, шкала района стоит, XP и $ идут как обычно) — ты звонишь, как звонил;
//  2) иконка «Карта» в левой панели мигает и переливается цветами;
//  3) внизу появляется плашка с объявлением по сюжету (story/bosslore.js READY) и двумя кнопками: «Что о нём известно» и «Позже»;
//  4) «Что о нём известно» — досье: сцены (BRIEF + «звонок изнутри»), в конце спрашивает «Начать бой?». «Начать бой» возвращает на рабочую панель и бой идёт в окне района.
// То же самое доступно с карты («Босс ждёт — досье и бой») и из «губы» окна района. Прочитанное досье не показывается второй раз автоматически, но кнопка ведёт к бою сразу.
import {DIST} from '../../core/meta.js';
import {readyOf} from '../../story/bosslore.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const briefKey=d=>'brief-'+d;
export function makeBossReady({G,save,persist,isReady,play,ask,sfx=()=>{},begin,canShow=()=>true,storyOff=()=>false,tabBtn=()=>document.querySelector('.cc-tab[data-tab="map"]'),mount=document.body}){
 let el=null;const dismissed=new Set();
 const meta=()=>{const m=save.meta||(save.meta={});return m.bossBrief||(m.bossBrief={})};
 const briefed=d=>!!meta()[d];
 const blink=on=>{const b=tabBtn();if(b)b.classList.toggle('boss-ping',!!on)};
 const hide=()=>{if(el){const e=el;e.classList.add('out');setTimeout(()=>e.remove(),300);el=null}};
 const offer=d=>ask({title:'Начать бой?',tone:'warn',ok:'Начать бой',cancel:'Позже',text:`<b>${esc(DIST[d-1][3])}</b> ждёт. Бой пойдёт на рабочей панели, в окне района, а дайлер останется под рукой.<br><small>«Позже» — босс подождёт: XP и $ идут как обычно, накопленный урон не пропадёт. Начать можно с карты, из плашки сверху или из полосы района.</small>`}).then(y=>{if(y)begin(d)});
 // досье → вопрос «Начать бой?». Сцены можно пролистать (Esc), вопрос появится в любом случае.
 const brief=d=>{hide();dismissed.add(d);const done=()=>{meta()[d]=Date.now();persist();offer(d)};if(storyOff())return done();play([briefKey(d)],done)};
 // кнопка «Начать бой»: если досье ещё не читали — сначала оно; если читали — сразу вопрос
 const start=d=>{hide();dismissed.add(d);if(briefed(d))offer(d);else brief(d)};
 const bar=d=>{if(el||!canShow())return;el=document.createElement('div');el.className='wk-bossbar';el.setAttribute('role','status');
  el.innerHTML=`<i class="bb-ic"></i><div class="bb-t"><em>БОСС РАЙОНА · ${esc(DIST[d-1][3])}</em><b>${esc(readyOf(d))}</b></div><div class="bb-b"><button class="pri" data-bb="brief">${briefed(d)?'К бою':'Что о нём известно'}</button><button data-bb="later">Позже</button></div>`;
  el.onclick=e=>{const b=e.target.closest('[data-bb]');if(!b)return;if(b.dataset.bb==='later'){dismissed.add(d);hide()}else start(d)};mount.appendChild(el);sfx('chime')};
 // вызывать часто (из hud): мигание иконки, показ/скрытие плашки
 const sync=()=>{const g=G(),r=isReady(),d=g.district;blink(r);if(!r){hide();return}if(!dismissed.has(d)){if(canShow())bar(d);else hide()}};
 return{sync,start,brief,hide,briefed,isOn:()=>!!el,dismissed}}
