/* Frontera metric world lab. No third party runtime. */
function sampleTerrain(t,x,z){
 const p=t.vertices,n=t.n, x0=p[0],z0=p[2],ex=p[(n-1)*3]-x0,ez=p[(n-1)*3+2]-z0,fx=p[(n-1)*n*3]-x0,fz=p[(n-1)*n*3+2]-z0;
 const det=ex*fz-ez*fx;if(Math.abs(det)<1e-8)throw Error('degenerate terrain');
 const u=((x-x0)*fz-(z-z0)*fx)/det*(n-1),v=(ex*(z-z0)-ez*(x-x0))/det*(n-1);
 if(u<0||v<0||u>n-1||v>n-1)return null;
 const i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),a=u-i,b=v-j;
 const y=(r,c)=>p[(r*n+c)*3+1];
 // Same diagonal as the exported OBJ. UTM grid is approximated by affine axes.
 return a+b<=1?y(j,i)*(1-a-b)+y(j,i+1)*a+y(j+1,i)*b:y(j+1,i+1)*(a+b-1)+y(j,i+1)*(1-b)+y(j+1,i)*(1-a);
}
function walk(t,state,forward,strafe,dt){
 dt=Math.max(0,Math.min(.05,dt));const scale=Math.max(1,Math.hypot(forward,strafe)),speed=5.0*dt/scale;
 const x=state.x+(Math.sin(state.yaw)*forward+Math.cos(state.yaw)*strafe)*speed,z=state.z+(-Math.cos(state.yaw)*forward+Math.sin(state.yaw)*strafe)*speed;
 const h=sampleTerrain(t,x,z);
 if(h!==null&&Math.abs(h-(state.y-1.7))<=Math.max(.2,speed*1.1)){state.x=x;state.z=z;state.y=h+1.7;}
 return state;
}
function seedRandom(seed){let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function makePopulation(t,profile,measurements,seed=42){
 const rng=seedRandom(seed),out=[],p=t.vertices,n=t.n,cx=p[(Math.floor(n/2)*n+Math.floor(n/2))*3],cz=p[(Math.floor(n/2)*n+Math.floor(n/2))*3+2];
 const measured=new Map(measurements.map(m=>[m.id,m]));
 const choose=(ids,count,kind)=>{
  const eligible=ids.filter(id=>{const m=measured.get(id);return m&&(kind==='plant'?m.measure==='tree_height':m.measure==='shoulder_height'||m.measure==='total_length')});
  if(!eligible.length)return;
  for(let i=0;i<count;i++){const id=eligible[i%eligible.length],m=measured.get(id),x=cx+(rng()-.5)*320,z=cz+(rng()-.5)*320,y=sampleTerrain(t,x,z);if(y===null||Math.hypot(x-cx,z-cz)<12)continue;
   // A visual proxy scale, not a sampled historical size distribution.
   const reference=m.value??m.max,scale=kind==='plant'?(m.stat.startsWith('maximum')?reference*(.25+.35*rng()):reference*(.65+.3*rng())):reference;
   out.push({id,kind,x,y,z,scale,measure:m.measure,phase:rng()*Math.PI*2,baseX:x,baseZ:z,provisional:true});
  }
 };
 choose(profile.plants,90,'plant');choose(profile.animals,12,'animal');return out;
}
function animatePopulation(t,items,time){
 for(const p of items){if(p.kind!=='animal')continue;const x=p.baseX+Math.sin(time*.35+p.phase)*4,z=p.baseZ+Math.cos(time*.35+p.phase)*4,y=sampleTerrain(t,x,z);if(y!==null){p.x=x;p.y=y;p.z=z}}
}
if(typeof module!=='undefined')module.exports={sampleTerrain,walk,seedRandom,makePopulation,animatePopulation};
