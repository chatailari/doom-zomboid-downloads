/* Artistic seasonal surface model, NOT a historical climate reconstruction.
   Conservative snow gate excludes the five currently supplied low-elevation crops. */
function localClimate(c,elevation,hour,weather=c.weather){
 if(!Number.isFinite(elevation)||!Number.isFinite(hour))throw Error('invalid climate coordinates');
 const h=((hour%24)+24)%24,diurnal=Math.cos((h-15)*Math.PI/12)*6;
 const altitudePenalty=Math.max(0,elevation-300)*.006;
 const temp=c.temperature+diurnal-altitudePenalty-(weather==='rain'?1:0);
 const snow=weather==='rain'&&elevation>=1200&&temp<=0;
 const frost=c.season==='Invierno'&&temp<=0&&weather==='clear';
 return {temperature:temp,frost,snow,wet:weather==='rain'&&!snow};
}
const GROUND_PALETTES={Primavera:[.25,.47,.20],Verano:[.43,.44,.25],Otoño:[.40,.39,.24],Invierno:[.27,.39,.25]};
function surfaceColor(c,elevation,hour,weather,variation=1){
 const local=localClimate(c,elevation,hour,weather),base=GROUND_PALETTES[c.season]||GROUND_PALETTES.Primavera;
 const color=local.snow?[.83,.88,.91]:local.frost?base.map((x,i)=>x*.58+[.73,.80,.83][i]*.42):base.map(x=>x*(local.wet?.77:1));
 return color.map(x=>Math.max(0,Math.min(1,x*variation)));
}
function seasonalTerrainVertices(t,c,hour,weather){
 const out=[],p=t.vertices;
 for(let i=0;i<p.length;i+=3){const y=p[i+1],altitude=t.originElevation+y,variation=.88+.12*Math.sin(p[i]*.03)*Math.cos(p[i+2]*.02)+.1*Math.min(1,y/Math.max(1,t.relief));out.push(p[i],y,p[i+2],...surfaceColor(c,altitude,hour,weather,variation))}
 return out;
}
function seasonalLeafColor(color,season){
 // The current four tree proxies retain their canopy. No fictitious autumn leaf drop.
 const factor=season==='Verano'?[1.05,.90,.87]:season==='Invierno'?[.91,.92,1.04]:season==='Otoño'?[1.03,.95,.91]:[.98,1.05,.98];
 return color.map((x,i)=>Math.min(1,x*factor[i]));
}
function frostGrowthFactor(c,altitude){
 return localClimate(c,altitude,4,c.weather).frost?.55:1;
}
if(typeof module!=='undefined')module.exports={localClimate,surfaceColor,seasonalTerrainVertices,seasonalLeafColor,frostGrowthFactor};
