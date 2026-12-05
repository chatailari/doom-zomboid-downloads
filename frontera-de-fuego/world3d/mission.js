/* Fictional exploration mission, no claim of original historical layout, clothing or identities. */
function missionHeight(t,x,z){return typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain(t,x,z):sampleTerrain(t,x,z)}
function createMission(t,atlas){
 const e=atlas.events.find(x=>x.id===t.id);if(!e)throw Error('Missing historical context');
 const n=t.n,p=t.vertices,mid=(Math.floor(n/2)*n+Math.floor(n/2))*3;
 let origin=null;
 // Select a locally walkable area. Layout is generated, not a historical map.
 for(let r=0;r<=12&&!origin;r++)for(let dz=-r;dz<=r&&!origin;dz++)for(let dx=-r;dx<=r&&!origin;dx++){
  if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
  const x=p[mid]+dx*15,z=p[mid+2]+dz*15,base=missionHeight(t,x,z);
  if(base===null)continue;
  const values=[];for(let a=-12;a<=12;a+=2)for(let b=-22;b<=5;b+=2)values.push(missionHeight(t,x+a,z+b));
  if(values.every(v=>v!==null)&&Math.max(...values)-Math.min(...values)<5)origin={x,z,y:base};
 }
 if(!origin)return {status:'unavailable',reason:'No se encontró una zona de ensayo suficientemente regular',event:e};
 const at=(dx,dz)=>{const x=origin.x+dx,z=origin.z+dz;return {x,z,y:missionHeight(t,x,z)}};
 const structures=(typeof module!=='undefined'?require('./architecture.js').architectureLayout:architectureLayout)(t,origin);
 const points=[{...at(0,-5),id:'guide',type:'person',label:'Guía del escenario',text:'Exploración ficticia. '+e.fact},{...at(0,-12),id:'context',type:'marker',label:'Contexto histórico',text:e.place+' · '+e.date+' · '+e.uncertainty},{...at(0,-19),id:'finish',type:'marker',label:'Punto de retorno',text:'Recorrido completado. Este terreno moderno no reproduce la ubicación histórica exacta.'}];
 const m={status:'active',origin,event:e,points,structures,next:0,message:'Acércate al guía y pulsa INTERACTUAR.',historicalCertified:false};
 m.settlement=(typeof module!=='undefined'?require('./settlement.js').createSettlement:createSettlement)(t,m);return m;
}
function missionAction(m,player){
 if(m.status!=='active')return false;
 const target=m.points[m.next];
 if(Math.hypot(player.x-target.x,player.z-target.z)>2.2){m.message='Acércate a '+target.label;return false}
 m.message=target.text;m.next++;
 if(m.next===m.points.length)m.status='complete';
 return true;
}
function missionBlocked(m,x,z){
 const blocked=typeof module!=='undefined'?require('./architecture.js').architectureBlocked:architectureBlocked;
 return m?.status!=='unavailable'&&(m?.structures||[]).some(b=>blocked(b,x,z));
}
function missionHint(m,s){
 if(m.status!=='active')return m.status==='complete'?'Misión completada':m.reason;
 const p=m.points[m.next],d=Math.hypot(p.x-s.x,p.z-s.z),angle=Math.atan2(p.x-s.x,-(p.z-s.z))-s.yaw,a=Math.atan2(Math.sin(angle),Math.cos(angle));
 return (m.next+1)+'/3 · '+p.label+' · '+Math.ceil(d)+' m · '+(Math.abs(a)<.23?'frente':a>0?'gira derecha':'gira izquierda');
}
if(typeof module!=='undefined')module.exports={createMission,missionAction,missionBlocked,missionHint};
