// Кусок 34: окно «Запись в таблицу». По нажатию на «Sheets» вверху: сколько записей ждёт, какие таблица не принимает и почему,
// когда была последняя успешная запись и последняя ошибка, готовый текст отчёта для копирования. Кнопки: повторить / убрать отклонённые.
export function makeSheetDiag({d,ask,esc,toast=()=>{}}){
 const open=async()=>{const sh=d.sheets;if(!sh||!sh.diag){toast('Запись в таблицу не настроена','bad');return}
  const g=sh.diag(),rej=g.rejected.length;
  const body=`<div style="text-align:left;font-size:13px;line-height:1.45"><p>${g.on?'Запись включена.':'<b>Запись в таблицу выключена</b>: статусы остаются только в приложении. Включи в Настройки → Таблица и база.'}</p><p>В очереди: <b>${g.pending}</b>${rej?` · таблица не принимает: <b>${rej}</b>`:''}</p>${rej?`<p>Не принимаются, например: ${g.rejected.slice(0,3).map(x=>esc((x.biz||x.phone)+' · «'+x.res+'»')).join('; ')}. Причина: ${esc(g.rejected[0].why)}</p>`:''}<textarea readonly rows="7" style="width:100%;margin-top:6px;background:#0c1116;color:#cfe;border:1px solid #2a3a44;border-radius:6px;padding:6px;font:12px/1.4 monospace" onclick="this.select()">${esc(g.report)}</textarea><small>Нажми на текст и скопируй, чтобы прислать разработчику.</small></div>`;
  const y=await ask({title:'Запись в таблицу',tone:'warn',text:body,ok:rej?'Убрать отклонённые и повторить':'Повторить сейчас',cancel:'Закрыть'});
  if(!y)return;if(rej){const n=sh.dropRejected();toast('Убрано отклонённых записей: '+n+'. Статусы у лидов остались.','')}sh.retry()};
 return{open}}
