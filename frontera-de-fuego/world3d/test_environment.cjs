const test=require('node:test'),assert=require('node:assert/strict'),{solarAltitude,seasonName,atmosphere}=require('./environment.js');
test('southern hemisphere seasons',()=>{assert.equal(seasonName(1),'Verano');assert.equal(seasonName(7),'Invierno');assert.ok(solarAltitude(-38,1,12)>solarAltitude(-38,7,12))});
test('day brighter than night',()=>assert.ok(atmosphere(-33,9,12,'clear').light>atmosphere(-33,9,0,'clear').light));
test('rain reduces light and visibility',()=>{const a=atmosphere(-37,12,12,'clear'),b=atmosphere(-37,12,12,'rain');assert.ok(b.light<a.light&&b.fog>a.fog&&b.rain>0&&b.wind>a.wind)});
test('mist without rain',()=>{const a=atmosphere(-35,4,8,'mist');assert.equal(a.rain,0);assert.ok(a.fog>.005)});
test('input validation',()=>{assert.throws(()=>solarAltitude(-33,0,12));assert.throws(()=>atmosphere(-33,9,12,'unknown'));assert.throws(()=>seasonName(13))});
test('bounded atmosphere',()=>{for(let m=1;m<=12;m++)for(let h=0;h<24;h++)for(const mode of ['clear','rain','mist','overcast']){const a=atmosphere(-38,m,h,mode);assert.ok(a.light>=0&&a.light<=1);assert.ok(a.sky.every(x=>x>=0&&x<=1));}});
