import test from 'node:test';
import assert from 'node:assert/strict';
import {equipment,offset,drift,series,demoData,actionComparison} from '../../public/digital-twin/core.mjs';
const now=Date.now();
test('action comparison uses adjacent records, matching conditions, and stops at next action',()=>{
 const t=n=>new Date(now+n*1000).toISOString();
 const row={equipment:'M1',protocol:'DC',source:'REF',settings:'DC',unit:'V',warm:true,temperature:23,reference:1};
 const records=[{...row,time:t(-10),actual:1.05},{...row,time:t(10),actual:1.002},{...row,time:t(20),actual:1.001}];
 const action={equipment:'M1',time:t(0)};
 const c=actionComparison(records,[action],action);assert.ok(c.comparable);assert.ok(Math.abs(c.reduction-0.048)<1e-10);assert.equal(c.after.actual,1.002);
 assert.equal(actionComparison(records.map((r,i)=>i?{...r,source:'OTHER'}:r),[action],action).comparable,false);
 assert.equal(actionComparison(records,[action,{equipment:'M1',time:t(5)}],action).after,null);
});
const base={id:'a',equipment:'M1',protocol:'DC',source:'REF',settings:'DC fixed',unit:'V',warm:true,temperature:23,reference:0,actual:0.01,time:new Date(now-3600000).toISOString()};
test('24 devices, six seats; offset sign and condition-isolated drift',()=>{
 assert.equal(equipment.length,24);assert.equal(new Set(equipment.map(e=>e.id)).size,24);
 const second={...base,id:'b',actual:0.02,time:new Date(now).toISOString()};
 const rows=[base,second,{...second,equipment:'M2'},{...second,temperature:24},{...second,source:'OTHER'},{...second,warm:false},{...second,settings:'AC'},{...second,protocol:'OTHER'},{...second,reference:1},{...second,synthetic:true}];
 assert.equal(offset(base),0.01);assert.equal(series(rows,base).length,2);assert.equal(drift(rows,base).perHour,0.01);assert.equal(drift([base],base),null);
});
test('synthetic before/after improves reference deviations; no real signal normalization',()=>{
 const d=demoData(now);assert.equal(d.records.length,96);assert.equal(d.actions.length,24);assert.ok(d.records.every(r=>r.synthetic));
 for(const type of ['P','O','F','M']){const rows=d.records.filter(r=>r.equipment[0]===type);const mean=phase=>{const x=rows.filter(r=>r.phase===phase);return x.reduce((s,r)=>s+Math.abs(offset(r)),0)/x.length;};assert.ok(mean('after')<mean('before'));}
});

import {buildEquipment,normalizeLayout} from '../../public/digital-twin/core.mjs';
test('configurable room keeps numbered device identities and rejects invalid dimensions',()=>{const expanded=buildEquipment({rows:4,columns:4});assert.equal(expanded.length,64);assert.equal(new Set(expanded.map(e=>e.id)).size,64);assert.equal(expanded.find(e=>e.id==='M11').seat,11);assert.deepEqual(expanded.slice(0,24),equipment);assert.deepEqual(normalizeLayout({rows:0,columns:99}),{rows:2,columns:3});assert.equal(buildEquipment({rows:1,columns:1}).length,4);});
