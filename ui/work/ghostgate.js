// Кусок 34: «ворота» для строки призрака («ты против себя обычного», темп, питчи). Раньше она всплывала на каждый звонок.
// Теперь: рекорды и встречи — всегда (редкие и важные); «почти рекорд» — не чаще, чем раз в 4–7 звонков; обычное сравнение — раз в 7–14 звонков,
// причём интервал каждый раз новый (случайный), чтобы не было метронома. Постоянный тихий индикатор — в плашке дня (темп к обычному).
export const GATE={routine:[7,14],near:[4,7]};
export const important=g=>!!g&&(g.k==='win'||g.h==='Встреча'||g.p===1);
export function makeGhostGate(rnd=Math.random){
 const roll=([a,b])=>a+Math.floor(rnd()*(b-a+1));let calls=0,nextR=roll(GATE.routine),nextN=roll(GATE.near);
 return{pass(g){calls++;if(!g)return false;
  if(important(g)){calls=0;nextR=roll(GATE.routine);nextN=roll(GATE.near);return true}
  if(g.k==='near'){if(calls>=nextN){calls=0;nextN=roll(GATE.near);nextR=roll(GATE.routine);return true}return false}
  if(calls>=nextR){calls=0;nextR=roll(GATE.routine);nextN=roll(GATE.near);return true}return false},
  peek:()=>({calls,nextR,nextN})}}
