const test=require('node:test'),assert=require('node:assert/strict'),{plantMesh,animalMesh,ecologyGeometry}=require('./ecology_models.js');
const p={id:'quillay',kind:'plant',measure:'tree_height',scale:12,x:0,y:10,z:0,phase:0};
test('tree preserves measured scale reference',()=>{const g=plantMesh(p,0,.1);const ys=g.filter((_,i)=>i%6===1);assert.ok(ys.every(Number.isFinite));assert.ok(Math.abs(Math.max(...ys)-22)<1e-8);assert.ok(Math.min(...ys)>=10)});
test('distinct tree geometry',()=>assert.notDeepEqual(plantMesh(p,0,.1),plantMesh({...p,id:'peumo'},0,.1)));
test('unknown biological measure not rendered',()=>{assert.deepEqual(plantMesh({...p,measure:'length_unspecified'},0,.1),[]);assert.deepEqual(animalMesh({...p,id:'coipo'},0),[])});
test('distinct animal proxies and valid triangles',()=>{const a={...p,kind:'animal',id:'pudu',measure:'shoulder_height',scale:.4};const g=animalMesh(a,0);assert.ok(g.length>0&&g.length%18===0);assert.ok(g.every(Number.isFinite));assert.notDeepEqual(g,animalMesh({...a,id:'rayadito',measure:'total_length',scale:.15},0))});
test('distance LOD and vertex cap',()=>{const far={...p,x:500};assert.deepEqual(ecologyGeometry([far],{x:0,z:0},0,.1),[]);assert.ok(plantMesh(p,0,.1,false).length<plantMesh(p,0,.1,true).length);assert.ok(ecologyGeometry(Array.from({length:500},()=>p),{x:0,z:0},0,.1).length<=90000*6)});
