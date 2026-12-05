/* Illustrative atmosphere: solar geometry approximate, weather fictional. */
function solarAltitude(latitude,month,hour){
 const rad=Math.PI/180,days=[15,46,74,105,135,166,196,227,258,288,319,349],day=days[month-1];
 if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!day||!Number.isFinite(hour))throw Error('invalid solar input');
 const dec=23.44*rad*Math.sin(2*Math.PI*(284+day)/365),lat=latitude*rad,ha=(hour-12)*15*rad;
 return Math.asin(Math.max(-1,Math.min(1,Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha))))/rad;
}
function seasonName(month){if(!Number.isInteger(month)||month<1||month>12)throw Error('invalid month');return month===12||month<=2?'Verano':month<=5?'Otoño':month<=8?'Invierno':'Primavera'}
function atmosphere(latitude,month,hour,weather){
 const alt=solarAltitude(latitude,month,hour),day=Math.max(0,Math.min(1,(alt+8)/25)),twilight=Math.max(0,1-Math.abs(alt)/13);
 const modes={clear:{name:'Despejado',fog:.00012,rain:0,wind:.14,dim:1},overcast:{name:'Nublado',fog:.00075,rain:0,wind:.27,dim:.72},rain:{name:'Lluvia',fog:.0018,rain:.8,wind:.45,dim:.55},mist:{name:'Niebla',fog:.007,rain:0,wind:.08,dim:.72}};
 const m=modes[weather];if(!m)throw Error('invalid weather');
 const sky=[(.035+.46*day+.12*twilight)*m.dim,(.055+.59*day)*m.dim,(.12+.64*day)*m.dim];
 return {alt,season:seasonName(month),hour,light:(.16+.84*day)*m.dim,sky,fog:m.fog,rain:m.rain,wind:m.wind,weather:m.name};
}
if(typeof module!=='undefined')module.exports={solarAltitude,seasonName,atmosphere};
