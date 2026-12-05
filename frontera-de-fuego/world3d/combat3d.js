/* Fictional game-only skirmish, not a reenactment of any historical attack. */
function combatHeight(t,x,z){return (typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain)(t,x,z)}
function combatWall(m,x,z){return (typeof module!=='undefined'?require('./mission.js').missionBlocked:missionBlocked)(m,x,z)}
function combatDistance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function combatClear(t,m,a,b){
 const n=Math.max(1,Math.ceil(combatDistance(a,b)/.2));
 for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(combatWall(m,x,z)||combatHeight(t,x,z)===null)return false}
 return true;
}
function createCombat(t,m,side){
 if(!m||m.status==='unavailable'||!['spanish','indigenous'].includes(side))return {status:'unavailable',units:[],health:100};
 const o=m.origin,other=side==='spanish'?'indigenous':'spanish',units=[];
 for(const [i,dx,dz,team] of [[0,-2,-2,side],[1,2,-2,side],[2,-2,-11,other],[3,2,-11,other],[4,0,-15,other]]){
  const x=o.x+dx,z=o.z+dz,y=combatHeight(t,x,z);
  if(y!==null&&!combatWall(m,x,z))units.push({id:i,x,z,y,team,health:60,cooldown:0,heading:0,moving:false});
 }
 if(!units.some(u=>u.team===other)||!units.some(u=>u.team===side))return {status:'unavailable',units:[],health:100};
 return {status:'active',side,other,units,health:100,cooldown:0,paused:true,elapsed:0,message:'Pulsa Iniciar para comenzar la batalla ficticia.'};
}
function combatResult(c){
 if(c.health<=0){c.health=0;c.status='lost';c.message='Derrota · reinicia para volver a jugar.'}
 else if(!c.units.some(u=>u.team===c.other&&u.health>0)){c.status='won';c.message='Victoria · objetivo completado.'}
}
function playerAttack(t,m,c,p){
 if(c.status!=='active'||c.paused||c.cooldown>0)return false;
 c.cooldown=.65;
 const target=c.units.filter(u=>u.team===c.other&&u.health>0&&combatDistance(u,p)<=2.6&&Math.abs(Math.atan2(Math.sin(Math.atan2(u.x-p.x,-(u.z-p.z))-p.yaw),Math.cos(Math.atan2(u.x-p.x,-(u.z-p.z))-p.yaw)))<.65&&combatClear(t,m,p,u)).sort((a,b)=>combatDistance(a,p)-combatDistance(b,p))[0];
 if(!target){c.message='Sin rival al alcance.';return false}
 target.health=Math.max(0,target.health-25);c.message='Impacto registrado.';combatResult(c);return true;
}
function tickCombat(t,m,c,p,dt){
 if(c.status!=='active'||c.paused)return;
 dt=Math.max(0,Math.min(.05,dt));c.elapsed+=dt;c.cooldown=Math.max(0,c.cooldown-dt);
 for(const u of c.units){
  u.moving=false;if(u.health<=0)continue;u.cooldown=Math.max(0,u.cooldown-dt);
  const candidates=c.units.filter(v=>v.team!==u.team&&v.health>0);
  if(u.team===c.other)candidates.push({...p,player:true});
  candidates.sort((a,b)=>combatDistance(u,a)-combatDistance(u,b));const v=candidates[0];if(!v)continue;
  const dx=v.x-u.x,dz=v.z-u.z,d=Math.hypot(dx,dz);u.heading=Math.atan2(dx,-dz);
  if(d<=1.65&&combatClear(t,m,u,v)){if(u.cooldown===0){u.cooldown=1.2;if(v.player)c.health=Math.max(0,c.health-8);else v.health=Math.max(0,v.health-12)}}
  else if(d>1.3){const step=Math.min(d,1.6*dt);for(const angle of [0,.65,-.65,1.3,-1.3]){const a=u.heading+angle,x=u.x+Math.sin(a)*step,z=u.z-Math.cos(a)*step,y=combatHeight(t,x,z);if(y===null||Math.abs(y-u.y)>.3||combatWall(m,x,z)||combatDistance({x,z},p)<.8||c.units.some(w=>w!==u&&w.health>0&&combatDistance(w,{x,z})<.7))continue;u.x=x;u.z=z;u.y=y;u.moving=true;break}}
 }
 combatResult(c);
}
if(typeof module!=='undefined')module.exports={createCombat,combatClear,playerAttack,tickCombat,combatResult};
