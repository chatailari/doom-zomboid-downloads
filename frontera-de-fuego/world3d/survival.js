/* Fictional survival balance; not medical or food-preservation guidance. */
function initSurvival(s){
 s.needs={satiety:100,hydration:100,warmth:100,energy:100};
 s.inventory.water=4;s.inventory.preserved=0;s.storage.preserved=0;
 s.supplies={water:8,renewedDay:0};return s;
}
function clampNeed(x){return Math.max(0,Math.min(100,x))}
function nearCamp(player,origin){return Math.hypot(player.x-origin.x,player.z-origin.z)<=3}
function shelterState(player,buildings){
 const inside=typeof module!=='undefined'?require('./architecture.js').insideBuilding:insideBuilding;
 return {inside:buildings.some(b=>inside(b,player.x,player.z)),hearth:buildings.some(b=>b.kind==='fogon'&&Math.hypot(player.x-b.x,player.z-b.z)<=2.5)};
}
function survivalTurn(s,conditions,shelter={inside:false,hearth:false}){
 const n=s.needs;
 n.satiety=clampNeed(n.satiety-8);
 n.hydration=clampNeed(n.hydration-(conditions.season==='Verano'?12:8));
 const chill=conditions.season==='Invierno'?16:conditions.season==='Otoño'?8:3;
 n.warmth=clampNeed(n.warmth+(shelter.hearth?22:shelter.inside?5:-chill-(conditions.weather==='rain'?4:0)));
 const hardship=[n.satiety,n.hydration,n.warmth].filter(v=>v<25).length;
 n.energy=clampNeed(n.energy+(hardship?-7*hardship: shelter.inside||shelter.hearth?5:1));
 // Abstract spoilage: one unit per turn in each stock, not a real preservation timetable.
 s.inventory.meat=Math.max(0,s.inventory.meat-1);
 s.storage.meat=Math.max(0,s.storage.meat-1);
 if(s.day-s.supplies.renewedDay>=3){s.supplies.water=8;s.supplies.renewedDay=s.day}
}
function survivalAction(s,action,player,origin,buildings){
 const n=s.needs,i=s.inventory,b=s.storage,sh=shelterState(player,buildings);
 const store=buildings.some(v=>v.kind==='bodega'&&Math.hypot(player.x-v.x,player.z-v.z)<=2);
 switch(action){
 case 'eat':
  if(n.satiety>=100)return false;
  if(i.preserved>0)i.preserved--;else if(i.grain>0)i.grain--;else return false;
  n.satiety=clampNeed(n.satiety+26);return true;
 case 'drink':
  if(i.water<=0||n.hydration>=100)return false;
  i.water--;n.hydration=clampNeed(n.hydration+30);return true;
 case 'refill':
  if(!nearCamp(player,origin)||i.water>=4||s.supplies.water<=0)return false;
  {const count=Math.min(4-i.water,s.supplies.water);i.water+=count;s.supplies.water-=count;return true}
 case 'preserve':
  if(!sh.hearth||i.meat<=0)return false;
  i.meat--;i.preserved++;return true;
 case 'warm':
  if(!sh.hearth||n.warmth>=100)return false;
  n.warmth=clampNeed(n.warmth+20);return true;
 case 'withdraw':
  if(!store||b.grain+b.meat+b.preserved<=0)return false;
  for(const key of ['grain','meat','preserved']){i[key]+=b[key];b[key]=0}return true;
 default:return false;
 }
}
function survivalSpeed(s){return !s?.needs?1:Math.max(.35,Math.min(1,.4+s.needs.energy*.006))}
if(typeof module!=='undefined')module.exports={initSurvival,shelterState,survivalTurn,survivalAction,survivalSpeed};
