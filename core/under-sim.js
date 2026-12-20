// Симуляция прогулок рабочих Коллектора и очереди на лифт (r2p26). Чистая логика без DOM.
// Рабочий выходит из здания (становится на 1 меньше внутри) → идёт к лифту → ждёт в очереди → поднимается →
// выходит из лифта и идёт к входу в гараж → заходит внутрь на 3 с → выходит, идёт к лифту → спускается → возвращается в здание (+1 внутри).
export const SKIN=['#f5dac3','#ecc7a7','#e3b893','#d8a782','#f0d0b4','#e8bf9c'];
export const SHIRT=['#2c5a6e','#5a3a2c','#2f5a3f','#4a3f6a','#6b4c28','#354a5c','#6e3a42','#3d5c58'];
export const ACCENT=['#e2b640','#ff7a2b','#3ad7ff','#a6e26b','#e8e8ec','#ff8fa8'];
export const lookOf=i=>({skin:SKIN[Math.abs(i)%SKIN.length],shirt:SHIRT[Math.abs(i*3+1)%SHIRT.length],accent:ACCENT[Math.abs(i*5+2)%ACCENT.length],pat:Math.abs(i)%3});

export function makeColSim({maxActive=3,garageSec=3,walkSpeed=110,liftSpeed=120,liftX=96,topY=250,doorX=260,waitGap=16}={}){
 let lift={y:topY,busy:null,queue:[],dir:0};
 const walkers=[],away=new Set();
 let timer=0;
 const spawn=(id,slotX,floorY)=>{if(away.has(id)||walkers.length>=maxActive)return false;
  away.add(id);walkers.push({id,slotX,floorY,x:slotX,y:floorY,st:'toLift',t:0,vis:true,look:lookOf(id)});return true};
 const moveTo=(w,tx,sp,dt)=>{const dx=tx-w.x;if(Math.abs(dx)<=sp*dt){w.x=tx;return true}w.x+=Math.sign(dx)*sp*dt;return false};
 const moveLift=(ty,dt)=>{const dy=ty-lift.y;if(Math.abs(dy)<=liftSpeed*dt){lift.y=ty;return true}lift.y+=Math.sign(dy)*liftSpeed*dt;return false};
 const step=(dt,candidates=[],rnd=Math.random)=>{
  dt=Math.min(.1,Math.max(0,dt));
  // периодически отправляем случайного рабочего в гараж (не больше maxActive одновременно)
  timer+=dt;if(timer>=2.2&&candidates.length&&walkers.length<maxActive){timer=0;const free=candidates.filter(c=>!away.has(c.id));if(free.length){const c=free[Math.floor(rnd()*free.length)];spawn(c.id,c.x,c.y)}}
  // назначаем лифт первому в очереди, если свободен
  if(!lift.busy&&lift.queue.length){lift.busy=lift.queue.shift()}
  for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];
   if(w.st==='toLift'){if(moveTo(w,liftX,walkSpeed,dt)){w.st='waitLift';lift.queue.push(w)}}
   else if(w.st==='waitLift'){const idx=lift.queue.indexOf(w);if(idx>=0)w.x=liftX+18+idx*waitGap;if(lift.busy===w){w.x=liftX;w.st='fetchLift'}}
   else if(w.st==='fetchLift'){if(moveLift(w.floorY,dt)){w.st='rideUp'}}
   else if(w.st==='rideUp'){w.x=liftX;const done=moveLift(topY,dt);w.y=lift.y;if(done){lift.busy=null;w.st='toGarage'}}
   else if(w.st==='toGarage'){w.y=topY;if(moveTo(w,doorX,walkSpeed,dt)){w.st='inGarage';w.t=0;w.vis=false}}
   else if(w.st==='inGarage'){w.t+=dt;if(w.t>=garageSec){w.vis=true;w.st='fromGarage'}}
   else if(w.st==='fromGarage'){w.y=topY;if(moveTo(w,liftX,walkSpeed,dt)){w.st='waitTop';lift.queue.push(w)}}
   else if(w.st==='waitTop'){const idx=lift.queue.indexOf(w);if(idx>=0)w.x=liftX-18-idx*waitGap;if(lift.busy===w){w.x=liftX;w.st='fetchTop'}}
   else if(w.st==='fetchTop'){if(moveLift(topY,dt)){w.st='rideDown'}}
   else if(w.st==='rideDown'){w.x=liftX;const done=moveLift(w.floorY,dt);w.y=lift.y;if(done){lift.busy=null;w.st='toBld'}}
   else if(w.st==='toBld'){w.y=w.floorY;if(moveTo(w,w.slotX,walkSpeed,dt)){away.delete(w.id);walkers.splice(i,1)}}}
  return{liftY:lift.y,busy:lift.busy?lift.busy.id:null,queue:lift.queue.map(w=>w.id),walkers,away}};
 return{spawn,step,away,walkers,lift:()=>lift,clear:()=>{walkers.length=0;away.clear();lift={y:topY,busy:null,queue:[],dir:0};timer=0}}}
