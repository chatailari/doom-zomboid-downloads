function waterGeometry(terrain,paths){
 const out=[];
 for(const path of paths||[])for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],[xx,zz]=path[i];if(![x,z,xx,zz].every(Number.isFinite))continue;
 const length=Math.hypot(xx-x,zz-z),n=Math.max(1,Math.ceil(length/8));
 if(n>1500)continue;
 for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n,px=x+(xx-x)*a,pz=z+(zz-z)*a,qx=x+(xx-x)*b,qz=z+(zz-z)*b;
 const sample=typeof module!=='undefined'?require('./terrain_core.js').sampleTerrain:sampleTerrain;const h=sample(terrain,px,pz),hh=sample(terrain,qx,qz);
 if(h===null||hh===null)continue;
 out.push(px,h+.35,pz,.10,.55,.85,qx,hh+.35,qz,.10,.55,.85);
 }}
 return out;
}
if(typeof module!=='undefined'){module.exports={waterGeometry};}
