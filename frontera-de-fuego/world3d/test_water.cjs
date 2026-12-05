const test=require('node:test'),assert=require('node:assert/strict'),{waterGeometry}=require('./water_geometry.js');
const t={n:2,vertices:[0,0,0,100,0,0,0,10,100,100,10,100]};
test('missing data stays empty',()=>assert.deepEqual(waterGeometry(t,[]),[]));
test('line follows metric terrain',()=>{const g=waterGeometry(t,[[[10,10],[10,90]]]);assert.ok(g.length>12);assert.ok(Math.abs(g[1]-1.35)<1e-8);assert.ok(Math.abs(g[g.length-5]-9.35)<1e-8);assert.equal(g.length%12,0)});
test('outside crop not fabricated',()=>assert.deepEqual(waterGeometry(t,[[[-30,-30],[-20,-20]]]),[]));
