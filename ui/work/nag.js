// J3 (кусок 21): упрёки за простой — в духе Гоггинса, чем дольше простой, тем злее и личнее.
// Когда: (1) пауза И нет звонка; (2) без паузы — если на часах 13:59–02:00, нет звонка и 5+ минут без звонка (или с открытия игры).
// Сообщение не исчезает само: висит, пока его не сменит следующее, более злое. Начал звонить — пропадает.
// Кусок 34: «окна тишины»: пока ты на карте или в базе — первые 60 с, в меню выбора лида — первые 15 с упрёк не показывается. Вернулся на главную панель — он сразу на месте (если ему положено), с тем же текстом и без звука.
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const NAG_T=[
 ['Перерыв — нормально. Посмотрим, станет ли он привычкой.','Кофе остыл? Отличный повод нажать «Позвонить».','Ты сел передохнуть. Таблица от этого не уменьшилась.','Окей, выдохнул. Теперь набирай.'],
 ['Сколько номеров ты мог уже набрать? Восемь? Десять?','Ты сейчас не отдыхаешь. Ты прячешься.','Где-то другой парень прямо сейчас звонит твоим клиентам. Ему не лень.','Кнопка весит ноль грамм. Тебе правда тяжело её нажать?','Тебе никто не должен. Ни клиенты, ни город, ни этот день.'],
 ['Ты собрался чего-то добиться в этой жизни, если не можешь нажать одну кнопку?','Лень сильнее тебя? Вот эта мелкая, жалкая лень — сильнее?','Утром ты говорил себе, что сегодня будет по-другому. Помнишь?','Подожди ещё. Нищета терпеливая, она подождёт вместе с тобой.','Ты не устал. Ты просто разрешил себе быть слабым.','Хватит жевать сопли. Номер на экране. Звони.'],
 ['Знаешь, кем становятся люди, которые каждый день «чуть-чуть отдыхают»? Посмотри на них. Ты идёшь туда же.','Ты хочешь денег, свободы, уважения — и сидишь. Определись уже, чего ты хочешь на самом деле.','Никто не придёт тебя спасать. Ни мама, ни удача, ни понедельник.','Жди дальше. Может, клиенты сами тебе позвонят. Ага.','Сейчас ты ровно тот человек, которого ты презираешь. Нравится?','Ты, блять, серьёзно? Вот так и пройдёт твоя жизнь — в ожидании настроения?'],
 ['Целый час твоей жизни ушёл в никуда. Его не вернуть. Ни секунды.','Ты слабак? Нет? Тогда докажи. Прямо сейчас. Одна кнопка.','Все твои оправдания — красивая упаковка для слова «лень».','Хоть раз скажи себе правду: тебе просто лень. Не «устал», не «потом». Лень.','Через год ты будешь там же, где сейчас. И будешь точно знать почему. Из-за таких вот часов.','Ты не хочешь успеха. Ты хочешь хотеть успеха. Разница — вот этот час.','Ты сам себя сливаешь. Никто другой. Ты.']];
// пороги (минуты простоя) — новый упрёк на каждом; дальше каждые 10 минут
const STEP_P=[1,3,5,8,11,15,19,24,30,37,45,55,65],STEP_I=[5,8,11,15,19,24,30,37,45,55,65];
const tierOf=m=>m<6?0:m<15?1:m<30?2:m<60?3:4;
export const quietHours=t=>{const d=new Date(t),m=d.getHours()*60+d.getMinutes();return m<14*60+30};
export const lateHours=t=>!quietHours(t);
export function nagMode({paused,onCall,now,pauseAt,lastAct}){if(onCall||quietHours(now))return null;if(paused)return{k:'p',from:pauseAt};
 if(lateHours(now)&&now-lastAct>=5*60000)return{k:'i',from:lastAct};return null}
// ctx() → 'world' (карта/база) | 'picker' (меню лидов) | null (главная панель). Возвращает quiet(t): true, пока идёт окно тишины текущего места.
export const QUIET_MS={world:60000,picker:15000};
export const makeQuiet=ctx=>{let k=null,since=0;return t=>{const c=ctx()||null;if(c!==k){k=c;since=t}return !!c&&t-since<(QUIET_MS[c]||0)}};
export function makeNag({now=Date.now,state,sfx=()=>{},mount=document.body,fmt=s=>s,quiet=()=>false}){
 let el=null,lv=-1,mk='',used={},cur=null;
 const hide=()=>{if(el){const e=el;e.classList.add('out');setTimeout(()=>e.remove(),400);el=null}lv=-1;mk='';cur=null};
 const draw=(m,min,snd)=>{el=document.createElement('div');el.className='wk-nag l'+cur.tr;el.setAttribute('role','status');
  el.innerHTML=`<em>${head(m,min)}</em><b>${esc(cur.txt)}</b><span>${m.k==='p'?'P — снять паузу':'Space — позвонить'}</span>`;mount.appendChild(el);if(snd)sfx(cur.tr>=3?'del':'chime')};
 const pick=t=>{const P=NAG_T[t],u=used[t]||(used[t]=[]);if(u.length>=P.length)u.length=0;let i;do i=Math.random()*P.length|0;while(u.includes(i));u.push(i);return P[i]};
 const tick=()=>{const t=now(),s=state(),m=nagMode({...s,now:t});if(!m){if(el)hide();return}
  if(m.k+m.from!==mk){hide();mk=m.k+m.from}
  if(quiet(t)){if(el){el.remove();el=null}return}   // окно тишины: карта/база/меню лидов
  const min=(t-m.from)/60000,ST=m.k==='p'?STEP_P:STEP_I;let L=-1;for(let i=0;i<ST.length;i++)if(min>=ST[i])L=i;if(min>=ST[ST.length-1])L=ST.length-1+Math.floor((min-ST[ST.length-1])/10);
  if(L<0){if(el)el.querySelector('em').textContent=head(m,min);return}
  if(L!==lv){lv=L;const tr=tierOf(min);cur={tr,txt:pick(tr)};if(el)el.remove();draw(m,min,true)}
  else if(el)el.querySelector('em').textContent=head(m,min);
  else if(cur)draw(m,min,false)};   // вернулся из окна тишины: то же сообщение, без звука
 const head=(m,min)=>m.k==='p'?'ПАУЗА '+fmt(min*60):'БЕЗ ЗВОНКОВ '+Math.floor(min)+' МИН';
 return{tick,hide}}
