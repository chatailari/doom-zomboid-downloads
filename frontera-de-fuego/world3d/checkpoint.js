/* Offline versioned checkpoint, bounded and checksummed to detect corruption, not tampering. */
const SAVE_KEY='frontera-world-v1', SAVE_LIMIT=250000;
function saveHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
function checkpoint(region,player,mission,hour,weather){
 const m=mission?.settlement?{next:mission.next,status:mission.status,settlement:mission.settlement}:null;
 const payload={version:1,region,player:{x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch},mission:m,hour,weather};
 const body=JSON.stringify(payload);if(body.length>SAVE_LIMIT)throw Error('partida demasiado grande');
 return JSON.stringify({body,checksum:saveHash(body)});
}
function readCheckpoint(raw,terrains){
 if(typeof raw!=='string'||raw.length>SAVE_LIMIT*2)throw Error('partida no válida');
 const e=JSON.parse(raw);if(typeof e.body!=='string'||e.body.length>SAVE_LIMIT||saveHash(e.body)!==e.checksum)throw Error('integridad incorrecta');
 const p=JSON.parse(e.body),t=terrains.find(t=>t.id===p.region);
 const height=typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain;
 if(p.version!==1||!t||!p.player||!['x','z','yaw','pitch'].every(k=>Number.isFinite(p.player[k]))||Math.abs(p.player.pitch)>.71||height(t,p.player.x,p.player.z)===null||!Number.isFinite(p.hour)||p.hour<0||p.hour>=24||!['auto','clear','overcast','rain','mist'].includes(p.weather))throw Error('posición o formato inválido');
 if(p.mission){
  const m=p.mission,s=m.settlement;
  const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
  if(!['active','complete'].includes(m.status)||!integer(m.next)||m.next>3||!s||!integer(s.day)||!Array.isArray(s.plots)||s.plots.length>2||!Array.isArray(s.people)||s.people.length>2||!s.hunt||!integer(s.hunt.cooldown)||!Array.isArray(s.hunt.history)||!s.needs||!['satiety','hydration','warmth','energy'].every(k=>Number.isFinite(s.needs[k])&&s.needs[k]>=0&&s.needs[k]<=100)||!s.inventory||!['grain','meat','seeds','water','preserved'].every(k=>integer(s.inventory[k]))||!s.storage||!['grain','meat','preserved'].every(k=>integer(s.storage[k]))||!s.supplies||!integer(s.supplies.water)||!integer(s.supplies.renewedDay))throw Error('recursos inválidos');
  if(s.plots.some(v=>!v||!Number.isFinite(v.growth)||v.growth<0||v.growth>1||!['maize','potato','quinoa','bean','squash','chili','wheat','barley'].includes(v.crop)))throw Error('cultivo inválido');
 }
 return p;
}
function restoreCheckpoint(p,t,atlas){
 const create=typeof module!=='undefined'?require('./mission.js').createMission:createMission;
 const height=typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain;
 const blocked=typeof module!=='undefined'?require('./mission.js').missionBlocked:missionBlocked;
 let mission=null;
 if(p.mission){
  mission=create(t,atlas);if(mission.status==='unavailable')throw Error('escenario incompatible');
  const original=mission.settlement,s=p.mission.settlement;
  if(s.plots.length!==original.plots.length||s.people.length!==original.people.length||s.plots.some((v,i)=>v.id!==original.plots[i].id||!original.plots[i].cropOptions.includes(v.crop)))throw Error('parcelas incompatibles');
  for(let i=0;i<s.plots.length;i++){const a=s.plots[i],b=original.plots[i];Object.assign(b,{crop:a.crop,growth:a.growth,harvested:!!a.harvested,plantedDay:Number.isSafeInteger(a.plantedDay)?a.plantedDay:0})}
  original.day=s.day;for(const k of ['grain','meat','seeds','water','preserved'])original.inventory[k]=s.inventory[k];
  for(const k of ['grain','meat','preserved'])original.storage[k]=s.storage[k];
  for(const k of ['satiety','hydration','warmth','energy'])original.needs[k]=s.needs[k];
  original.supplies.water=s.supplies.water;original.supplies.renewedDay=s.supplies.renewedDay;
  original.hunt.cooldown=s.hunt.cooldown;original.hunt.available=s.hunt.cooldown===0;original.hunt.history=s.hunt.history.slice(-100);
  mission.next=p.mission.next;mission.status=mission.next===3?'complete':'active';mission.message='Partida recuperada. Combate reiniciado por seguridad.';
 }
 let player={...p.player,y:height(t,p.player.x,p.player.z)+1.7};
 if(blocked(mission,player.x,player.z))throw Error('posición bloqueada');
 return {player,mission,hour:p.hour,weather:p.weather};
}
if(typeof module!=='undefined')module.exports={SAVE_KEY,checkpoint,readCheckpoint,restoreCheckpoint,saveHash};
