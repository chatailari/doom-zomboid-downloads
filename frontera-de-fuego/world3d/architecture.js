/* Original typological models; all dimensions and placements are game-design assumptions. */
const ARCHITECTURE={
 casa:{label:'Casa española temprana',culture:'spanish',w:5,d:4,h:2.4,materials:['madera','barro','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 bodega:{label:'Bodega española',culture:'spanish',w:4,d:3,h:2.1,materials:['madera','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 capilla:{label:'Capilla temprana',culture:'spanish',w:5,d:4,h:2.7,materials:['madera','barro','paja'],ref:'https://www.memoriachilena.gob.cl/602/w3-article-634.html',review:'typological_proxy'},
 rancho:{label:'Refugio español de madera',culture:'spanish',w:4,d:3,h:2,materials:['madera','paja'],review:'artistic_proxy'},
 vivienda_central:{label:'Vivienda indígena de Chile central',culture:'central_indigenous',w:4,d:3,h:2.2,materials:['madera','fibras vegetales'],review:'artistic_proxy'},
 ruka:{label:'Ruka mapuche',culture:'mapuche',w:6,d:4,h:3.3,materials:['madera','material vegetal'],ref:'https://museo.precolombino.cl/aprende/pueblos-culturas/pueblos-originarios/mapuche/',review:'typological_proxy'},
 fogon:{label:'Fogón doméstico interpretativo',culture:'local',w:1.2,d:1.2,h:.25,materials:['piedra'],review:'artistic_proxy'},
 cercado:{label:'Cercado de madera interpretativo',culture:'spanish',w:4,d:.35,h:1.4,materials:['madera'],review:'artistic_proxy'}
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
 for(const [kind,dx,dz] of layout){
  const a=ARCHITECTURE[kind],x=origin.x+dx,z=origin.z+dz,y=sample(t,x,z);
  const samples=[y,...[-1,1].flatMap(i=>[-1,1].map(j=>sample(t,x+i*a.w/2,z+j*a.d/2)))];
  if(samples.some(v=>v===null)||Math.max(...samples)-Math.min(...samples)>2.5)continue;
  buildings.push({...a,id:kind,kind,x,z,y:Math.min(...samples),historicalCertified:false,dimensionStatus:'design_assumption'});
 }
 return buildings;
}
function architectureMesh(b){
 const out=[],{x,y,z,w,d,h,kind}=b;
 const tri=(a,c,e,col)=>{for(const p of [a,c,e])out.push(...p,...col)};
 const cuboid=(xx,yy,zz,ww,hh,dd,col)=>{const v=[[xx-ww/2,yy,zz-dd/2],[xx+ww/2,yy,zz-dd/2],[xx+ww/2,yy,zz+dd/2],[xx-ww/2,yy,zz+dd/2],[xx-ww/2,yy+hh,zz-dd/2],[xx+ww/2,yy+hh,zz-dd/2],[xx+ww/2,yy+hh,zz+dd/2],[xx-ww/2,yy+hh,zz+dd/2]];for(const [a,c,e,f] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]){tri(v[a],v[c],v[e],col);tri(v[a],v[e],v[f],col)}};
 if(kind==='fogon'){for(let i=0;i<9;i++){const a=i*2*Math.PI/9;cuboid(x+.49*Math.cos(a),y,z+.49*Math.sin(a),.22,.18,.22,[.43,.42,.38])}cuboid(x,y+.01,z,.55,.05,.55,[.18,.13,.10]);return out}
 if(kind==='cercado'){for(let i=0;i<13;i++)cuboid(x-w/2+i*w/12,y,z,.22,h,.24,[.42,.31,.19]);return out}
 if(kind==='ruka'||kind==='vivienda_central'){
  const rings=kind==='ruka'?12:8,wall=h*.47;
  for(let i=0;i<rings;i++){const a=i*2*Math.PI/rings,c=(i+1)*2*Math.PI/rings,p=(angle,yy,k=1)=>[x+Math.cos(angle)*w/2*k,y+yy,z+Math.sin(angle)*d/2*k],A=p(a,0),B=p(c,0),C=p(c,wall),D=p(a,wall),E=p(a,h*.88,.33),F=p(c,h*.88,.33),shade=.85+.15*(i%3)/2,roof=[.54*shade,.43*shade,.23*shade];tri(A,B,C,[.39,.30,.19]);tri(A,C,D,[.39,.30,.19]);tri(D,C,F,roof);tri(D,F,E,roof);tri(E,F,[x,y+h,z],roof)}
  cuboid(x,y,z+d/2+.015,.72,wall*.92,.035,[.14,.10,.07]);return out
 }
 const wall=kind==='casa'||kind==='capilla'?[.64,.48,.33]:[.45,.33,.19],roof=[.58,.45,.25];
 cuboid(x,y,z,w,h*.7,d,wall);
 const a=[x-w/2-.15,y+h*.7,z-d/2-.15],c=[x+w/2+.15,y+h*.7,z-d/2-.15],e=[x-w/2-.15,y+h*.7,z+d/2+.15],f=[x+w/2+.15,y+h*.7,z+d/2+.15],r=[x,y+h,z-d/2-.15],s=[x,y+h,z+d/2+.15];
 for(const t of [[a,e,s],[a,s,r],[c,r,s],[c,s,f],[a,r,c],[e,f,s]])tri(...t,roof);
 cuboid(x,y,z+d/2+.02,.75,h*.62,.04,[.15,.11,.08]);
 for(const dx of [-w*.4,w*.4])cuboid(x+dx,y,z+d/2+.03,.12,h*.7,.1,[.35,.24,.14]);
 return out;
}
if(typeof module!=='undefined')module.exports={ARCHITECTURE,ARCH_LAYOUT,architectureLayout,architectureMesh};
