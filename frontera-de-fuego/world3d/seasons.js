/* Compressed fictional agricultural calendar. No historical weather observations or agronomic advice. */
const GAME_MONTHS={santiago:9,tucapel:12,mariguenu:2,mataquito:4,curalaba:12};
const GAME_MONTH_NAMES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const GAME_SOW_MONTHS={maize:[9,10,11,12],potato:[8,9,10,11],quinoa:[9,10,11],bean:[9,10,11,12],squash:[9,10,11,12],chili:[9,10,11],wheat:[4,5,6,7,8,9],barley:[4,5,6,7,8,9]};
function gameCalendar(region,elapsed=0){
 if(!Number.isInteger(elapsed)||elapsed<0)throw Error('invalid elapsed');
 const start=GAME_MONTHS[region];if(!start)throw Error('unknown region');
 // Each fictional month lasts ten turns, intentionally not a civil date.
 const absolute=start-1+Math.floor(elapsed/10),month=absolute%12+1;
 const season=month===12||month<=2?'Verano':month<=5?'Otoño':month<=8?'Invierno':'Primavera';
 return {month,monthName:GAME_MONTH_NAMES[month-1],turn:elapsed%10+1,yearOffset:Math.floor(absolute/12),season};
}
function seasonalConditions(region,elapsed){
 const c=gameCalendar(region,elapsed),south=region==='santiago'?0:region==='mataquito'?1:2;
 const data={Verano:[25,.12,1,.8,2],Otoño:[16,.45,.75,.9,2],Invierno:[8,.75,.30,.5,3],Primavera:[18,.35,1,.9,2]}[c.season];
 // Illustrative game balance, NOT measured temperatures, rain frequencies or species behavior.
 const rainChance=Math.min(.9,data[1]+south*.065),roll=((Math.imul(elapsed+1,2654435761)>>>0)%1000)/1000;
 return {...c,temperature:data[0]-south*2,rainChance,weather:roll<rainChance?'rain':roll<rainChance+.16?'overcast':'clear',growth:data[2],activity:data[3],huntCooldown:data[4]};
}
function canSowInMonth(crop,month){return !!GAME_SOW_MONTHS[crop]?.includes(month)}
if(typeof module!=='undefined')module.exports={gameCalendar,seasonalConditions,canSowInMonth};
