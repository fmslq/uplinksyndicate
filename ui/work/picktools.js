// Кусок 34: два запасных инструмента в меню «Выбрать лида» (внизу окна, мелко): открыть таблицу в соседней вкладке
// и скопировать следующие 50 номеров без статуса из штата текущего лида (для анализа кодов региона).
import {lstate} from '../../dialer/geo.js';
const OK=/^https:\/\/docs\.google\.com\/spreadsheets\//;
// Адрес таблицы: источник «таблица» (id и gid) → иначе последняя вставленная ссылка из настроек. Пусто — открыть нечего.
export const sheetUrl=d=>{const s=d&&d.t&&d.t.src;if(s&&s.id)return 'https://docs.google.com/spreadsheets/d/'+encodeURIComponent(s.id)+'/edit'+(s.gid!=null&&s.gid!==''?'#gid='+encodeURIComponent(s.gid):'');const u=d&&d.P&&d.P.lastSheetUrl;return OK.test(u||'')?u:''};
// От выбранного (текущего) лида вперёд по списку: тот же штат, статуса нет, номер корректный, без повторов. Лид без штата — ничего не копируем.
export function nextNumbers(t,start,limit=50){const i0=t.L.indexOf(start);if(i0<0)return{err:'nolead',phones:[]};const st=lstate(t,start);if(!st)return{err:'nostate',phones:[]};
 const out=[],seen=new Set();for(let i=i0;i<t.L.length&&out.length<limit;i++){const l=t.L[i];if(t.res(l)||lstate(t,l)!==st)continue;const p=t.ph(l);if(!p||seen.has(p))continue;seen.add(p);out.push(p)}
 return{phones:out,state:st,limit}}
const pl=(n,a,b,c)=>{const m=n%100,k=n%10;return m>10&&m<20?c:k===1?a:k>=2&&k<=4?b:c};
export const numbersMsg=r=>r.err==='nolead'?'Нет текущего лида: выбери лида и повтори':r.err==='nostate'?'У текущего лида не определён штат: номера не скопированы':
 !r.phones.length?`Нет подходящих номеров: дальше по списку нет лидов без статуса в штате ${r.state}`:
 r.phones.length>=r.limit?`Скопировано ${r.limit} номеров (штат ${r.state})`:`Скопировано ${r.phones.length} ${pl(r.phones.length,'номер','номера','номеров')} (штат ${r.state}): в списке меньше ${r.limit} подходящих номеров`;
const copy=async text=>{try{await navigator.clipboard.writeText(text);return true}catch(e){try{const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e2){return false}}};
export function makePickTools({d,toast=()=>{}}){
 const html=()=>`<span class="pk-tools"><button class="pk-t" data-pk="sheet" title="Открыть таблицу в соседней вкладке"${sheetUrl(d)?'':' disabled'}>Таблица ↗</button><button class="pk-t" data-pk="nums" title="Скопировать следующие 50 номеров без статуса из штата текущего лида">50 номеров</button></span>`;
 const bind=ft=>{if(!ft)return;ft.onclick=async e=>{const b=e.target.closest('[data-pk]');if(!b||b.disabled)return;e.stopPropagation();
  if(b.dataset.pk==='sheet'){const u=sheetUrl(d);if(!u){toast('Ссылка на таблицу не задана','bad');return}window.open(u,'_blank','noopener');return}
  const r=nextNumbers(d.t,d.cur,50);if(r.err||!r.phones.length){toast(numbersMsg(r),'bad');return}
  toast((await copy(r.phones.join('\n')))?numbersMsg(r):'Браузер не дал скопировать: разреши доступ к буферу обмена','')}};
 return{html,bind}}
