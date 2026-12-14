import test from 'node:test';import assert from 'node:assert/strict';
import {deviceState,inventory,candidates,matchingRows} from '../../public/digital-twin/monitor.mjs';
import {comparisonKey} from '../../public/digital-twin/core.mjs';
const now=Date.now(),row={id:'r1',equipment:'O1',protocol:'DC',source:'REF',settings:'DC 2V',unit:'V',reference:1,actual:1.005,warm:true,temperature:23,time:new Date(now-1000).toISOString()};
test('KPI statuses preserve original guide priority and never count unmeasured as normal',()=>{
 assert.equal(deviceState('M1',[row],[],.01,now).key,'empty');assert.equal(deviceState('O1',[row],[],null,now).key,'review');
 assert.equal(deviceState('O1',[row],[],.01,now).key,'within');assert.equal(deviceState('O1',[{...row,actual:1.05}],[],.01,now).key,'over');
 assert.equal(deviceState('O1',[{...row,warm:false,actual:1.05}],[],.01,now).key,'review');
 assert.equal(deviceState('O1',[{...row,unit:'A'}],[],.01,now).key,'review');
 assert.equal(deviceState('O1',[row],[{equipment:'O1',time:new Date(now).toISOString()}],.01,now).key,'review');
 const all=inventory([row],[],.01,now);assert.equal(all.length,24);assert.equal(all.filter(e=>e.key==='empty').length,23);
});
test('recommendations require multiple recent matching measurements and user criterion',()=>{
 const before={...row,id:'r0',time:new Date(now-2000).toISOString()};
 assert.deepEqual(candidates([row,before],[],['O'],{O:row},.01,now),[1]);
 assert.deepEqual(candidates([row],[],['O'],{O:row},.01,now),[]);
 assert.deepEqual(candidates([row,before],[],['O'],{O:row},null,now),[]);
 assert.deepEqual(candidates([row,before],[],['O','F'],{O:row},.01,now),[]);
 assert.deepEqual(candidates([row,before],[],['O'],{O:{...row,source:'OTHER'}},.01,now),[]);
});
test('date and search filters keep condition groups and units isolated',()=>{
 const rows=[row,{...row,id:'diff',unit:'A'},{...row,id:'source',source:'other'},{...row,id:'synthetic',synthetic:true}];
 assert.equal(matchingRows(rows,row,{query:'REF'}).length,1);
 assert.equal(matchingRows(rows,row,{start:'2099-01-01'}).length,0);
 assert.notEqual(comparisonKey(row),comparisonKey({...row,unit:'A'}));
});
