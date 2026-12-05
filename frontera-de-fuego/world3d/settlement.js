/* Interpretive civilian activities and crops, not reconstructed historical occupation. */
function settlementHeight(t,x,z){return typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain(t,x,z):sampleTerrain(t,x,z)}
function settlementBlocked(buildings,x,z){const b=typeof module!=='undefined'?require('./architecture.js').architectureBlocked:architectureBlocked;return buildings.some(v=>b(v,x,z))}
function createSettlement(t,m){
 if(!m||m.status==='unavailable')return {people:[],plots:[],inventory:{grain:0},historicalCertified:false};
 const people=[],plots=[],o=m.origin;
 for(const [culture,sign] of [['spanish',1],[t.id==='santiago'?'central_indigenous':'mapuche',-1]]){
  const x=o.x+sign*10,z=o.z+1,y=settlementHeight(t,x,z);
  if(y===null||settlementBlocked(m.structures,x,z))continue;
  const p={id:culture+'_resident',culture,x,z,y,baseX:x,baseZ:z,heading:0,activity:'reposo',phase:sign===1?0:1};
  people.push(p);
  // The crop is a visual/gameplay proxy, not evidence of its planting at the event location.
  const px=x,pz=z+5,cropY=settlementHeight(t,px,pz);
  const samples=[cropY,...[-2,2].flatMap(a=>[-2,2].map(b=>settlementHeight(t,px+a,pz+b)))];
  if(samples.every(v=>v!==null)&&Math.max(...samples)-Math.min(...samples)<1.8&&!m.structures.some(b=>Math.abs(px-b.x)<b.w/2+2.4&&Math.abs(pz-b.z)<b.d/2+2.4)){
    plots.push({id:culture+'_plot',culture,x:px,z:pz,y:cropY,altitude:(t.originElevation??0)+cropY,w:4,d:4,kind:culture==='spanish'?'cereal_proxy':'maize_proxy',growth:.65,harvested:false,historicalCertified:false});
  }
 }
 return (typeof module!=='undefined'?require('./subsistence.js').initSubsistence:initSubsistence)({people,plots,historicalCertified:false},t.id);
}
function tickSettlement(t,s,buildings,hour,dt,time){
 dt=Math.max(0,Math.min(.05,dt));if(!s)return;
 for(const p of s.people){
  const day=hour>=7&&hour<19,plot=s.plots.find(a=>a.culture===p.culture);
  const target=day&&plot&&Math.sin(time*.07+p.phase)>-.15?{x:plot.x,z:plot.z-2.7}: {x:p.baseX,z:p.baseZ};
  const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
  p.activity=d>.4?'desplazamiento':day&&plot&&target.x===plot.x&&target.z!==p.baseZ?'cultivo':'reposo';
  if(d<=.4)continue;
  const x=p.x+dx/d*Math.min(d,.8*dt),z=p.z+dz/d*Math.min(d,.8*dt),y=settlementHeight(t,x,z);
  if(y!==null&&Math.abs(y-p.y)<.18&&!settlementBlocked(buildings,x,z)){p.x=x;p.z=z;p.y=y;p.heading=Math.atan2(dx,dz)}
 }
}
function harvestPlot(s,player){return (typeof module!=='undefined'?require('./subsistence.js').gatherCrop:gatherCrop)(s,player)}
if(typeof module!=='undefined')module.exports={createSettlement,tickSettlement,harvestPlot};
