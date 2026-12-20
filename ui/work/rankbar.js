// Кусок 34: шкала ранга в верхней полосе (вместо полоски целей дня «Наборы 1/60»). Ранг считается за последние 3 рабочих дня (dominance).
// Без абсолютных цифр: миниатюра значка, название ранга и шкала пути до следующего. Цвет шкалы меняется по мере заполнения.
// Нажатие открывает вкладку «Ранг» в левой панели (та же анимация, что при выборе слева).
import {dominance,rankOf,RANKS} from '../../core/stats.js';
import {emblem,RANKC} from './panel.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const rankState=(save,now)=>{const dm=dominance(save,now),ri=rankOf(dm.pts),top=ri>=RANKS.length-1,
 p=top?1:Math.max(0,Math.min(1,(dm.pts-RANKS[ri][0])/(RANKS[ri+1][0]-RANKS[ri][0])));
 return{ri,p,top,name:RANKS[ri][1],next:top?'':RANKS[ri+1][1],idle:!!dm.idle,streakDays:dm.streakDays||0}};
// оттенок шкалы: холодный голубой → зелёный → жёлтый → оранжевый у самого порога
export const rankHue=p=>Math.round(195-Math.max(0,Math.min(1,p))*175);
export const rankKey=st=>st.ri+':'+Math.round(st.p*50)+(st.idle?'i':'')+':'+st.streakDays;
export const rankBarHtml=st=>{const c=RANKC[st.ri]||RANKC[0],stxt=st.streakDays>0?` Стабильность: ${st.streakDays} раб. дн. подряд.`:'',tip=`Ранг ${st.name}. ${st.top?'Высший ранг: держи его.':'Шкала — путь до ранга '+st.next+'.'}${stxt}${st.idle&&st.ri>0?' Три рабочих дня без звонков — ранг упадёт.':''} Нажми, чтобы открыть.`;
 return `<button class="adx-rk${st.top?' top':''}${st.idle?' idle':''}" data-ax="rank" style="--rc:${c};--rp:${(st.p*100).toFixed(1)}%;--rh:${rankHue(st.p)}" title="${esc(tip)}" aria-label="${esc(tip)}">${emblem(st.ri,c)}<span class="rk-n">${esc(st.name)}</span><span class="rk-b"><i></i></span></button>`};
