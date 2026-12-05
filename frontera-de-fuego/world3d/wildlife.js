/* Provisional behavior model, not species-specific ethology. */
function updateFauna(t,items,player,dt,time){
 const height=typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain;
 dt=Math.max(0,Math.min(.05,dt));
 for(const p of items){
  if(p.kind!=='animal')continue;
  const dx=p.x-player.x,dz=p.z-player.z,dist=Math.hypot(dx,dz);
  const home=Math.hypot(p.x-p.baseX,p.z-p.baseZ);
  if(home>22)p.behavior='return';
  else if(dist<9)p.behavior='avoid';
  else p.behavior=Math.sin(time*.45+p.phase)>.05?'wander':'rest';
  if(p.behavior==='rest')continue;
  let angle=p.behavior==='return'?Math.atan2(p.baseZ-p.z,p.baseX-p.x):p.behavior==='avoid'?Math.atan2(dz,dx):p.phase+Math.sin(time*.12+p.phase);
  const speed=p.behavior==='avoid'?1.4:.45;
  for(const offset of [0,.8,-.8]){
   const a=angle+offset,x=p.x+Math.cos(a)*speed*dt,z=p.z+Math.sin(a)*speed*dt,h=height(t,x,z);
   if(h!==null&&Math.abs(h-p.y)<=.12&&Math.hypot(x-p.baseX,z-p.baseZ)<=24){p.x=x;p.z=z;p.y=h;p.heading=a;break}
  }
 }
}
function soundMix(air,waterDistance){
 const water=Number.isFinite(waterDistance)?Math.max(0,1-waterDistance/35):0;
 return {wind:Math.min(.1,Math.max(0,air.wind*.17)),rain:Math.min(.12,Math.max(0,air.rain*.14)),water:water*.06};
}
function closestWaterDistance(paths,x,z){
 let best=Infinity;
 for(const path of paths||[])for(let i=1;i<path.length;i++){
  const [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az,d=dx*dx+dz*dz;
  const u=d?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/d)):0;
  best=Math.min(best,Math.hypot(x-ax-u*dx,z-az-u*dz));
 }
 return best;
}
if(typeof module!=='undefined')module.exports={updateFauna,soundMix,closestWaterDistance};
