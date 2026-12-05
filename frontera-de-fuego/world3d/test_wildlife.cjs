const test=require('node:test'),assert=require('node:assert/strict'),{updateFauna,soundMix,closestWaterDistance}=require('./wildlife.js');
const t={n:2,vertices:[0,0,0,100,0,0,0,0,100,100,0,100]};
const animal=()=>({kind:'animal',x:50,y:0,z:50,baseX:50,baseZ:50,phase:0});
test('avoid nearby player',()=>{const a=animal();updateFauna(t,[a],{x:48,z:50},.05,1);assert.equal(a.behavior,'avoid');assert.ok(a.x>50)});
test('rests and returns',()=>{const a=animal();updateFauna(t,[a],{x:0,z:0},.05,10);assert.equal(a.behavior,'rest');assert.equal(a.x,50);a.x=73;updateFauna(t,[a],{x:0,z:0},.05,0);assert.equal(a.behavior,'return');assert.ok(a.x<73)});
test('bounded displacement and terrain height',()=>{const a=animal();for(let i=0;i<8000;i++)updateFauna(t,[a],{x:49,z:50},.05,i*.05);assert.ok(Math.hypot(a.x-50,a.z-50)<=24);assert.equal(a.y,0)});
test('no water sound without verified geometry',()=>{assert.equal(soundMix({wind:.3,rain:0},Infinity).water,0);assert.ok(soundMix({wind:.3,rain:.8},0).rain>0)});
test('water distance to segment',()=>{assert.equal(closestWaterDistance([[[0,0],[10,0]]],5,3),3);assert.equal(closestWaterDistance([],0,0),Infinity)});
