/* Original typological models; all dimensions and placements are game-design assumptions. */
const ARCHITECTURE={
 casa:{label:'Casa española temprana',culture:'spanish',w:5,d:4,h:2.4,materials:['madera','barro','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 bodega:{label:'Bodega española',culture:'spanish',w:4,d:3,h:2.1,materials:['madera','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 capilla:{label:'Capilla temprana',culture:'spanish',w:5,d:4,h:2.7,materials:['madera','barro','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 rancho:{label:'Refugio español de madera',culture:'spanish',w:4,d:3,h:2,materials:['madera','paja'],review:'artistic_proxy'},
 vivienda_central:{label:'Vivienda indígena de Chile central',culture:'central_indigenous',w:4,d:3,h:2.2,materials:['madera','fibras vegetales'],review:'artistic_proxy'},
 ruka:{label:'Ruka mapuche',culture:'mapuche',w:6,d:4,h:3.3,materials:['madera','material vegetal'],ref:'https://museo.precolombino.cl/aprende/pueblos-culturas/pueblos-originarios/mapuche/',review:'typological_proxy'},
 fogon:{label:'Fogón doméstico interpretativo',culture:'local',w:1.2,d:1.2,h:.25,materials:['piedra'],review:'artistic_proxy'},
 cercado:{label:'Cercado de madera interpretativo',culture:'spanish',w:4,d:.35,h:1.4,materials:['madera'],review:'artistic_proxy'},
 corral:{label:'Corral abierto de madera',culture:'spanish',w:5,d:4,h:1.2,materials:['madera'],review:'artistic_proxy'}
};
const ARCH_LAYOUT={
 santiago:[['casa',7,-8],['bodega',7,-16],['vivienda_central',-7,-8],['fogon',-7,-14]],
 tucapel:[['rancho',7,-8],['cercado',7,-16],['ruka',-7,-8],['fogon',-7,-16]],
 mariguenu:[['rancho',7,-8],['cercado',7,-16],['ruka',-7,-8],['fogon',-7,-16]],
 mataquito:[['rancho',7,-8],['bodega',7,-16],['ruka',-7,-8],['fogon',-7,-16]],
 curalaba:[['rancho',7,-8],['cercado',7,-16],['ruka',-7,-8],['fogon',-7,-16]]
};
function architectureLayout(t,origin){
 const sample=typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain;
 const layout=ARCH_LAYOUT[t.id];if(!layout)throw Error('unknown architecture region');
 const buildings=[];
 const extras=t.id==='santiago'?[['capilla',15,-15],['vivienda_central',-15,-8],['corral',15,-5]]:[['ruka',-15,-8],['rancho',15,-8],['corral',15,-16]];
 for(const [kind,dx,dz] of [...layout,...extras]){
  const a=ARCHITECTURE[kind],x=origin.x+dx,z=origin.z+dz,y=sample(t,x,z);
  const samples=[y,...[-1,1].flatMap(i=>[-1,1].map(j=>sample(t,x+i*a.w/2,z+j*a.d/2)))];
  if(samples.some(v=>v===null)||Math.max(...samples)-Math.min(...samples)>2.5)continue;
  if(buildings.some(b=>Math.abs(x-b.x)<(a.w+b.w)/2+1&&Math.abs(z-b.z)<(a.d+b.d)/2+1))continue;
  buildings.push({...a,id:kind+'_'+buildings.length,kind,x,z,y:Math.min(...samples),groundRelief:Math.max(...samples)-Math.min(...samples),historicalCertified:false,dimensionStatus:'design_assumption'});
 }
 return buildings;
}
function architectureWalls(b){
 const {x,z,w,d,kind}=b;
 if(kind==='fogon')return [];
 if(kind==='cercado')return [[[x-w/2,z],[x+w/2,z]]];
 const oval=kind==='ruka'||kind==='vivienda_central',n=oval?(kind==='ruka'?12:8):4;
 // South-facing entrance is a gameplay choice, not a cultural claim.
 const pts=oval?Array.from({length:n},(_,i)=>{const a=Math.PI/2-Math.PI/n+i*2*Math.PI/n;return [x+Math.cos(a)*w/2,z+Math.sin(a)*d/2]}):[[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2],[x+w/2,z-d/2]];
 const walls=[];
 for(let i=0;i<n;i++){const a=pts[i],c=pts[(i+1)%n];if(i===0){const len=Math.hypot(c[0]-a[0],c[1]-a[1]),gap=Math.min(1.35,len*.88),u=(1-gap/len)/2;const p=k=>[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k];walls.push([a,p(u)],[p(1-u),c]);}else walls.push([a,c]);}
 return walls;
}
function pointSegmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,u=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)}
function architectureBlocked(b,x,z){if(b.kind==='fogon')return Math.hypot(x-b.x,z-b.z)<.75;return architectureWalls(b).some(([a,c])=>pointSegmentDistance(x,z,a,c)<.38)}
function insideBuilding(b,x,z){
 if(['fogon','cercado','corral'].includes(b.kind))return false;
 if(b.kind==='ruka'||b.kind==='vivienda_central')return ((x-b.x)/(b.w/2-.35))**2+((z-b.z)/(b.d/2-.35))**2<1;
 return Math.abs(x-b.x)<b.w/2-.35&&Math.abs(z-b.z)<b.d/2-.35;
}
function architectureMesh(b){
 const out=[],{x,y,z,w,d,h,kind}=b;
 const tri=(a,c,e,col)=>{for(const p of [a,c,e])out.push(...p,...col)};
 const cuboid=(xx,yy,zz,ww,hh,dd,col)=>{const v=[[xx-ww/2,yy,zz-dd/2],[xx+ww/2,yy,zz-dd/2],[xx+ww/2,yy,zz+dd/2],[xx-ww/2,yy,zz+dd/2],[xx-ww/2,yy+hh,zz-dd/2],[xx+ww/2,yy+hh,zz-dd/2],[xx+ww/2,yy+hh,zz+dd/2],[xx-ww/2,yy+hh,zz+dd/2]];for(const [a,c,e,f] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]){tri(v[a],v[c],v[e],col);tri(v[a],v[e],v[f],col)}};
 if(kind==='fogon'){for(let i=0;i<9;i++){const a=i*2*Math.PI/9;cuboid(x+.49*Math.cos(a),y,z+.49*Math.sin(a),.22,.18,.22,[.43,.42,.38])}cuboid(x,y+.01,z,.55,.05,.55,[.18,.13,.10]);return out}
 const oval=kind==='ruka'||kind==='vivienda_central',open=kind==='corral'||kind==='cercado';
 const relief=b.groundRelief??0,wallH=open?h:Math.max(2.05,h*.70)+relief,wall=oval?[.40,.30,.19]:kind==='casa'||kind==='capilla'?[.64,.48,.33]:[.45,.33,.19];
 const walls=architectureWalls(b);
 for(const [a,c] of walls){
  const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)continue;
  if(open){const count=Math.max(1,Math.ceil(len/.32));for(let j=0;j<=count;j++){const t=j/count;cuboid(a[0]+dx*t,y,a[1]+dz*t,.17,wallH,.17,wall)}}
  else{const nx=-dz/len*.09,nz=dx/len*.09,lo=[a[0]+nx,y,a[1]+nz],hi=[c[0]+nx,y,c[1]+nz],lo2=[a[0]-nx,y,a[1]-nz],hi2=[c[0]-nx,y,c[1]-nz],top=p=>[p[0],y+wallH,p[2]];
   for(const [u,v] of [[lo,hi],[hi2,lo2],[lo2,lo],[hi,hi2]]){tri(u,v,top(v),wall);tri(u,top(v),top(u),wall)}tri(top(lo),top(hi),top(hi2),wall);tri(top(lo),top(hi2),top(lo2),wall);
  }
 }
 if(open)return out;
 const roof=[.55,.43,.24],topY=y+wallH,peak=topY+Math.max(.55,h*.33);
 if(oval){const n=kind==='ruka'?12:8;for(let i=0;i<n;i++){const a=Math.PI/2-Math.PI/n+i*2*Math.PI/n,c=a+2*Math.PI/n;tri([x+Math.cos(a)*(w/2+.15),topY,z+Math.sin(a)*(d/2+.15)],[x+Math.cos(c)*(w/2+.15),topY,z+Math.sin(c)*(d/2+.15)],[x,peak,z],roof)}}
 else{const a=[x-w/2-.15,topY,z-d/2-.15],c=[x+w/2+.15,topY,z-d/2-.15],e=[x-w/2-.15,topY,z+d/2+.15],f=[x+w/2+.15,topY,z+d/2+.15],r=[x,peak,z-d/2-.15],s=[x,peak,z+d/2+.15];for(const t of [[a,e,s],[a,s,r],[c,r,s],[c,s,f],[a,r,c],[e,f,s]])tri(...t,roof)}
 // Open doorway and minimal interior props; no solid volume filling the dwelling.
 if(kind==='bodega')for(const dx of [-w*.28,w*.28])cuboid(x+dx,y+relief,z-d*.27,.55,.55,.55,[.33,.22,.12]);
 if(oval){for(let i=0;i<7;i++){const a=i*2*Math.PI/7;cuboid(x+.30*Math.cos(a),y+relief,z+.30*Math.sin(a),.13,.12,.13,[.39,.39,.35])}}

 return out;
}
if(typeof module!=='undefined')module.exports={ARCHITECTURE,ARCH_LAYOUT,architectureLayout,architectureMesh,architectureWalls,architectureBlocked,insideBuilding};
