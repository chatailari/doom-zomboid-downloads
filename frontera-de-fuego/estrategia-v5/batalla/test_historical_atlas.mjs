import test from 'node:test';import assert from 'node:assert/strict';import {HISTORICAL_ATLAS as a} from './historical_atlas.mjs';
test('chronology ordered and precise only where established',()=>{assert.equal(a.events.length,5);assert.deepEqual(a.events.map(x=>x.date),['1541-09-11','1553-12','1554-02','1557-04','1598']);for(const x of a.events){assert.equal(x.date.length,{day:10,month:7,year:4}[x.precision]);assert.ok(x.uncertainty)}});
test('references resolve',()=>{for(const x of [...a.events,...Object.values(a.materialCulture),a.geography])for(const id of x.refs)assert.match(a.sources[id],/^https:\/\//)});
test('no fictional battlefield certified',()=>{assert.equal(a.simulation.historicalReplay,false);assert.ok(a.events.every(x=>x.mapStatus==='pending'));assert.equal(a.simulation.terrain,'fictional_grid')});
test('central Chile groups not generalized',()=>assert.equal(a.events[0].groups[0],'Poblaciones indígenas de Chile central'));
test('material culture remains qualified',()=>{assert.ok(a.materialCulture.spanish.limit);assert.ok(a.materialCulture.mapuche.limit);assert.equal(a.simulation.equipment,'generic_placeholder')});
