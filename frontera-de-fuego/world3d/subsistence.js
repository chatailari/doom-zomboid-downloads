/* Historical subsistence categories, fictional accelerated game economy. */
const CROP_CATALOG={
 maize:{label:'Maíz',days:3,yield:4,color:[.74,.62,.25],height:1.1},
 potato:{label:'Papa',days:2,yield:4,color:[.38,.55,.23],height:.35},
 quinoa:{label:'Quínoa',days:3,yield:3,color:[.65,.43,.22],height:.8},
 bean:{label:'Poroto',days:2,yield:3,color:[.42,.56,.23],height:.5},
 squash:{label:'Zapallo',days:3,yield:4,color:[.76,.43,.14],height:.28},
 chili:{label:'Ají',days:3,yield:2,color:[.72,.22,.16],height:.45},
 wheat:{label:'Trigo',days:3,yield:4,color:[.75,.63,.32],height:.65},
 barley:{label:'Cebada',days:2,yield:3,color:[.68,.58,.25],height:.6}
};
const SUBSISTENCE_SOURCES={
 indigenous:'https://www.scielo.cl/scielo.php?pid=S0716-078X2002000400008&script=sci_arttext',
 horticulture:'https://ichan.ciesas.edu.mx/aproximacion-al-desarrollo-de-la-agricultura-y-horticultura-mapuche-notas-para-la-comprension-diacronica-de-la-actividad-agricola-mapuche-en-el-centro-sur-de-chile/',
 spanish:'https://www.scielo.cl/scielo.php?pid=S0718-23762005000200005&script=sci_arttext',
 hunting:'https://www.memoriachilena.gob.cl/602/w3-article-92904.html'
};
function availableCrops(culture,region){
 if(culture==='spanish')return ['wheat',...(region==='santiago'?[]:['barley'])];
 return region==='santiago'?['maize','bean','squash']:['maize','potato','quinoa','bean','squash','chili'];
}
function initSubsistence(s,region){
 s.inventory={grain:0,meat:0,seeds:6,food:0,byCrop:{}};
 s.storage={grain:0,meat:0};s.day=0;s.region=region;s.hunt={available:true,cooldown:0,history:[],species:'guanaco',abstract:true};
 for(const p of s.plots){p.cropOptions=availableCrops(p.culture,region);p.crop=p.cropOptions[0];p.growth=1;p.harvested=false;p.plantedDay=0}
 return (typeof module!=='undefined'?require('./survival.js').initSurvival:initSurvival)(s);
}
function nearPlot(s,player,predicate){return s?.plots.find(p=>predicate(p)&&Math.hypot(player.x-p.x,player.z-p.z)<=3)}
function subsistenceSeason(s){return (typeof module!=='undefined'?require('./seasons.js').seasonalConditions:seasonalConditions)(s.region,s.day)}
function allowedSeasonalSeed(s,id){return (typeof module!=='undefined'?require('./seasons.js').canSowInMonth:canSowInMonth)(id,subsistenceSeason(s).month)}
function sowCrop(s,player,id){
 const p=nearPlot(s,player,p=>p.harvested&&p.cropOptions.includes(id));if(!p||s.inventory.seeds<1||!allowedSeasonalSeed(s,id))return false;
 s.inventory.seeds--;p.crop=id;p.growth=.08;p.harvested=false;p.plantedDay=s.day;return true;
}
function nextFarmDay(s,shelter){
 s.day++;
 const c=subsistenceSeason(s),frost=typeof module!=='undefined'?require('./seasonal_landscape.js').frostGrowthFactor:frostGrowthFactor;
 for(const p of s.plots)if(!p.harvested)p.growth=Math.min(1,p.growth+c.growth*frost(c,p.altitude??0)/CROP_CATALOG[p.crop].days);
 s.hunt.cooldown=Math.max(0,s.hunt.cooldown-1);s.hunt.available=s.hunt.cooldown===0;
 (typeof module!=='undefined'?require('./survival.js').survivalTurn:survivalTurn)(s,subsistenceSeason(s),shelter);
}
function gatherCrop(s,player){
 const p=nearPlot(s,player,p=>!p.harvested&&p.growth>=1);if(!p)return false;
 const amount=CROP_CATALOG[p.crop].yield;p.harvested=true;s.inventory.grain+=amount;s.inventory.byCrop[p.crop]=(s.inventory.byCrop[p.crop]||0)+amount;s.inventory.seeds++;return true;
}
function huntingExpedition(s,player,origin){
 // Abstract fictional expedition; no real hunting technique, weapon handling, or historical kill location.
 if(!s?.hunt.available||Math.hypot(player.x-origin.x,player.z-origin.z)<12)return false;
 const season=subsistenceSeason(s),foodUnits=season.season==='Invierno'?1:2;s.hunt.available=false;s.hunt.cooldown=season.huntCooldown;s.hunt.history.push({day:s.day,species:s.hunt.species,foodUnits,simulation:true});s.inventory.meat+=foodUnits;return true;
}
function storeFood(s,player,buildings){
 const b=buildings.find(b=>b.kind==='bodega'&&Math.hypot(b.x-player.x,b.z-player.z)<=2);
 if(!b||s.inventory.grain+s.inventory.meat+s.inventory.preserved===0)return false;
 for(const key of ['grain','meat','preserved']){s.storage[key]+=s.inventory[key];s.inventory[key]=0}return true;
}
if(typeof module!=='undefined')module.exports={CROP_CATALOG,availableCrops,initSubsistence,sowCrop,nextFarmDay,gatherCrop,huntingExpedition,storeFood,subsistenceSeason,allowedSeasonalSeed};
