/* Original low-poly visual approximations. Shape ratios and colors are artistic, not measured anatomy. */
function modelTriangle(out,a,b,c,color){for(const p of [a,b,c])out.push(...p,...color)}
function modelOval(out,x,y,z,rx,ry,rz,color,n=6,rings=4){
 const point=(j,i)=>{const a=j*Math.PI/rings,b=i*2*Math.PI/n;return [x+rx*Math.sin(a)*Math.cos(b),y+ry*Math.cos(a),z+rz*Math.sin(a)*Math.sin(b)]};
 for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const a=point(j,i),b=point(j+1,i),c=point(j+1,i+1),d=point(j,i+1),shade=.84+.16*i/(n-1),col=color.map(v=>v*shade);if(j<rings-1)modelTriangle(out,a,b,c,col);if(j>0)modelTriangle(out,a,c,d,col)}
}
function modelBranch(out,a,b,r0,r1,color,n=5){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);if(!l)return;
 const v=[dx/l,dy/l,dz/l],k=Math.abs(v[1])>.9?[1,0,0]:[0,1,0];
 const q=[v[1]*k[2]-v[2]*k[1],v[2]*k[0]-v[0]*k[2],v[0]*k[1]-v[1]*k[0]],ql=Math.hypot(...q),u=q.map(i=>i/ql),w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
 const p=(o,r,i)=>o.map((x,j)=>x+r*(u[j]*Math.cos(i*2*Math.PI/n)+w[j]*Math.sin(i*2*Math.PI/n)));
 for(let i=0;i<n;i++){const aa=p(a,r0,i),ab=p(a,r0,i+1),ba=p(b,r1,i),bb=p(b,r1,i+1);modelTriangle(out,aa,ba,bb,color);modelTriangle(out,aa,bb,ab,color)}
}
const treeStyles={quillay:{spread:.32,crown:.30,color:[.35,.48,.23],trunk:[.40,.32,.23]},peumo:{spread:.25,crown:.34,color:[.18,.39,.22],trunk:[.42,.34,.25]},lingue:{spread:.27,crown:.27,color:[.24,.43,.18],trunk:[.31,.27,.23]},araucaria:{spread:.20,crown:.16,color:[.16,.34,.20],trunk:[.42,.32,.22]}};
function plantMesh(p,time,wind,detail=true,season=null){
 const out=[],s=treeStyles[p.id];if(!s||p.measure!=='tree_height'||!(p.scale>0))return out;
 const leaf=season?(typeof module!=='undefined'?require('./seasonal_landscape.js').seasonalLeafColor:seasonalLeafColor)(s.color,season):s.color;
 const h=p.scale,x=p.x,y=p.y,z=p.z,sway=Math.sin(time*1.5+p.phase)*h*.012*wind,base=[x,y,z];
 const stem=[x+sway*.4,y+h*(p.id==='araucaria'?.86:.68),z];modelBranch(out,base,stem,h*.025,h*.009,s.trunk,detail?6:4);
 if(p.id==='araucaria'){
  for(const f of [.53,.70,.84]){const r=h*s.spread*(1-(f-.53));modelOval(out,x+sway*f,y+h*f,z,r,h*.045,r,leaf,detail?8:5,3)}
  modelOval(out,x+sway,y+h*.92,z,h*.16,h*.08,h*.16,leaf,detail?8:5,3);
 }else{
  const count=detail?4:1;
  for(let i=0;i<count;i++){const a=i*Math.PI*2/count+p.phase,ox=count===1?0:Math.cos(a)*h*s.spread*.48,oz=count===1?0:Math.sin(a)*h*s.spread*.48,cy=y+h*(.73+.04*(i%2)),center=[x+ox+sway,cy,z+oz];if(detail)modelBranch(out,[x,y+h*.47,z],center,h*.012,h*.004,s.trunk);const ry=h*(1-(cy-y)/h),rx=h*s.spread*(count===1?1:.62);modelOval(out,...center,rx,ry,rx*.92,leaf,detail?6:5,detail?4:3)}
 }
 return out;
}
function animalMesh(p,time,detail=true){
 const out=[],s=p.scale;if(!(s>0))return out;
 const yaw=p.heading??p.phase??0,co=Math.cos(yaw),si=Math.sin(yaw);
 const transform=v=>[p.x+co*v[0]-si*v[2],p.y+v[1],p.z+si*v[0]+co*v[2]];
 const local=[],n=detail?6:5,r=detail?4:3,step=p.behavior==='rest'?0:Math.sin(time*8+p.phase)*.1;
 const oval=(x,y,z,rx,ry,rz,c)=>modelOval(local,x*s,y*s,z*s,rx*s,ry*s,rz*s,c,n,r);
 const limb=(a,b,w,c)=>modelBranch(local,a.map(v=>v*s),b.map(v=>v*s),w*s,w*.65*s,c,4);
 if(p.id==='pudu'&&p.measure==='shoulder_height'){
  const c=[.45,.28,.16];oval(0,.72,0,.52,.24,.21,c);oval(.49,.92,0,.20,.19,.13,c);oval(.63,.89,0,.10,.09,.10,[.32,.22,.16]);
  for(const z of [-.13,.13]){oval(.42,1.12,z,.055,.14,.045,c);for(const x of [-.33,.30])limb([x,.58,z],[x+step*(x*z>0?1:-1),.01,z],.045,c)}
 }else if(p.id==='monito_del_monte'&&p.measure==='total_length'){
  const c=[.39,.30,.24];oval(-.06,.14,0,.24,.13,.12,c);oval(.20,.17,0,.14,.11,.105,c);for(const z of [-.075,.075]){oval(.17,.27,z,.035,.04,.035,c);oval(.12,.025,z,.05,.025,.035,c)}limb([-.26,.11,0],[-.5,.10,0],.023,c);
 }else if(['torcaza','rayadito'].includes(p.id)&&p.measure==='total_length'){
  const c=p.id==='torcaza'?[.46,.46,.51]:[.49,.35,.19];oval(-.02,.16,0,.28,.15,.12,c);oval(.22,.28,0,.105,.105,.09,c);oval(.36,.26,0,.065,.025,.028,[.30,.23,.16]);oval(-.33,.14,0,.17,.045,.065,c);
  for(const z of [-.10,.10]){oval(-.08,.18,z,.24,.055,.065,[.29,.29,.26]);limb([.03,.10,z*.55],[.06,.005,z*.55],.012,[.38,.23,.17])}
 }else{return out}
 for(let i=0;i<local.length;i+=6)out.push(...transform(local.slice(i,i+3)),...local.slice(i+3,i+6));return out;
}
function ecologyGeometry(items,state,time,wind,quality='low',season=null){
 const out=[],limit=quality==='high'?180000:90000;
 const ordered=items.map(p=>({p,d:Math.hypot(p.x-state.x,p.z-state.z)})).filter(x=>x.d<=220).sort((a,b)=>a.d-b.d);
 for(const {p,d} of ordered){const detail=d<(quality==='high'?85:45),v=p.kind==='plant'?plantMesh(p,time,wind,detail,season):animalMesh(p,time,detail);if(out.length+v.length>limit*6)break;for(const x of v)out.push(x)}
 return out;
}
if(typeof module!=='undefined')module.exports={plantMesh,animalMesh,ecologyGeometry};
