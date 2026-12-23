// ИТОГ СМЕНЫ (вынесено из work.js в куске 26): разметка окна «Закончить смену». r — результат endShift().
import {AD} from '../../core/addict.js';
const money=v=>'$'+Math.round(v||0).toLocaleString('ru');
// оценка смены по числу звонков относительно дневной нормы
export const shiftGrade=(calls,norm=AD.norm)=>{const k=norm>0?calls/norm:0;return k>=2?'S':k>=1.5?'A':k>=1?'B':k>=.5?'C':'D'};
const sumHtml=r=>{const g=shiftGrade(r.calls),d=r.yesterday?r.calls-r.yesterday.n:null,data={calls:r.calls,talks:r.talks,booked:r.booked,disc:r.disc,best:r.bestStreak,xp:r.xp,money:Math.round(r.money||0),min:r.minutes,grade:g,date:new Date().toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'}),d};
 const tile=(v,l,f='')=>`<div class="t"><b data-n="${v}" ${f?`data-f="${f}"`:''}>${f}${Math.round(v).toLocaleString('ru')}</b><small>${l}</small></div>`;
 return `<div class="wk-sum" data-sum="${encodeURIComponent(JSON.stringify(data))}"><div class="g g-${g}"><span>${g}</span><i>оценка смены</i>${d!=null?`<em class="${d>=0?'up':'dn'}">${d>=0?'+':''}${d} к вчера</em>`:''}</div><div class="tl">${tile(r.calls,'звонков')}${tile(r.talks,'владельцев')}${tile(r.booked,'встреч')}${tile(r.bestStreak,'лучшая серия')}${tile(r.xp,'XP')}${tile(Math.round(r.money||0),'заработано','$')}</div></div>`};
export function shiftEndHtml(r,AX){return `<div class="wk-wh"><h3>ИТОГ СМЕНЫ</h3><button class="wk-x" id="e-x"><svg class="ic" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div><div class="wk-wb">
   ${sumHtml(r)}
   <div class="wk-kv" style="font-size:15px">Звонков: <b>${r.calls}</b> · владелец на линии: <b>${r.talks}</b> (${r.talkShare}%) · встреч: <b>${r.booked}</b> · discovery: <b>${r.disc}</b><br>Лучшая серия: <b>${r.bestStreak}</b> · Overdrive: <b>${r.od}</b> · время: <b>${r.minutes} мин</b><br>
   За день: <b>${r.xp} XP</b> · <b>${money(r.money)}</b>${r.paid?` · выплата за смену <b>+${money(r.paid)}</b>`:''}${r.lp?` · очки наследия <b>+${r.lp}</b>`:''}${r.again?'<br>Смена сегодня уже закрыта: это повторный итог.':''}
   ${r.yesterday?`<br>Вчера: ${r.yesterday.n} звонков`:''}${r.avg7?` · среднее 7 дней: ${r.avg7.n}`:''}</div>
   ${AX.summary()}
   <p class="wk-kv" style="margin-top:12px">Есть история звонков Zoom? Загрузи её в Настройках → Zoom (можно в любой момент).</p><div class="wk-btns" style="margin-top:12px"><button class="wk-btn pri" id="e-ok">Продолжить работу</button><button class="wk-btn" data-sumsave>Сохранить картинкой</button></div></div>`}
