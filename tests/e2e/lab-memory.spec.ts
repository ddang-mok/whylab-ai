import {test,expect} from '@playwright/test';
import ko from '../../src/lib/i18n/messages/ko.json' with {type:'json'};
import en from '../../src/lib/i18n/messages/en.json' with {type:'json'};
import {memoryRecord,memoryProfile} from '../fixtures/memory-records';
for(const locale of ['ko','en'] as const)test.describe(`memory ${locale}`,()=>{
 test.use({locale:locale==='ko'?'ko-KR':'en-US'});
 test('scripted entry saves a user-declared actual/theory comparison without correction, preserves language, and reflects offline',async({page})=>{
  const m=locale==='ko'?ko:en;await page.setViewportSize({width:390,height:900});let aiCalls=0;await page.route('**/api/tutor/**',route=>{aiCalls++;return route.abort()});
  await page.goto('/memory');await expect(page.getByText(m.mem_empty,{exact:true}).first()).toBeVisible();
  await page.getByLabel(m.mem_physical,{exact:true}).fill('Scripted DMM fixture — not physical observations');await page.getByRole('button',{name:m.mem_register,exact:true}).click();
  await page.getByRole('button',{name:m.mem_record,exact:true}).click();
  await page.getByLabel(m.mem_instrument,{exact:true}).selectOption({label:'Scripted DMM fixture — not physical observations'});
  await page.getByLabel(m.mem_origin,{exact:true}).selectOption('actual');await page.getByLabel(m.mem_raw,{exact:true}).fill('5.018');
  const notes='QA observation notes: 원문 보존 <not markup>';await page.getByLabel(m.mem_notes,{exact:true}).fill(notes);
  await page.getByRole('button',{name:m.mem_next,exact:true}).click();await page.getByLabel(m.mem_reference,{exact:true}).selectOption('theory');await page.getByLabel(m.mem_ref_value,{exact:true}).fill('5');await page.getByLabel(m.mem_ref_source,{exact:true}).fill('Synthetic theory example for browser QA, not a lab measurement');
  await page.getByRole('button',{name:m.mem_next,exact:true}).click();await page.getByRole('button',{name:m.mem_save,exact:true}).click();
  const stored=await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'));const record=JSON.parse(stored!).records[0];expect(record.raw).toBe(5.018);expect(record.timestampBasis).toBe('entry');expect(record.reference.type).toBe('theory');
  await expect(page.getByTestId('memory-comparison')).toContainText(m.mem_no_correction);
  await expect(page.getByRole('region',{name:m.mem_notes,exact:true})).toContainText(notes);
  await page.getByRole('button',{name:locale==='ko'?'English':'한국어',exact:true}).click();const other=locale==='ko'?en:ko;await expect(page.getByRole('heading',{name:other.mem_title,exact:true})).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'))).toBe(stored);
  await page.reload();await expect(page.getByTestId('memory-comparison')).toContainText('5.018');
  await expect(page.getByRole('region',{name:other.mem_notes,exact:true})).toContainText(notes);expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('whylab.memory.v1')))!).records[0].notes).toBe(notes);
  await page.getByRole('link',{name:other.mem_reflect,exact:true}).click();await expect(page.getByRole('heading',{name:other.mem_offline_reflection,exact:true})).toBeVisible();
  await page.getByLabel(other.mem_answer,{exact:true}).fill('My authored reflection: theory differences are not automatically an instrument offset.');await page.getByRole('button',{name:other.mem_reflect_save,exact:true}).click();await page.reload();await expect(page.getByRole('heading',{name:other.mem_question2,exact:true})).toBeVisible();await page.getByRole('button',{name:other.mem_back,exact:true}).click();await expect(page.getByLabel(other.mem_answer,{exact:true})).toHaveValue(/My authored reflection/);
  expect(aiCalls).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
 test('explicit synthetic reference import keeps demo estimates separate, exports raw history and deletes only confirmed data',async({page})=>{
  const m=locale==='ko'?ko:en;await page.setViewportSize({width:1440,height:1000});await page.goto('/memory');
  const rows=Array.from({length:6},(_,i)=>memoryRecord(i));const state={version:1,instruments:[memoryProfile()],records:rows};
  await page.getByLabel(m.mem_import,{exact:true}).setInputFiles({name:'synthetic-only-memory.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});
  await expect(page.getByTestId('memory-comparison')).toContainText(m.mem_synthetic);await expect(page.getByTestId('memory-comparison')).toContainText(m.mem_no_correction);
  await page.getByTestId('memory-analysis').locator(':scope > summary').click();await expect(page.getByLabel(m.mem_corrected,{exact:true})).toBeDisabled();await page.getByLabel(m.mem_demo,{exact:true}).check();await expect(page.getByLabel(m.mem_corrected,{exact:true})).toBeEnabled();await page.getByLabel(m.mem_corrected,{exact:true}).check();await expect(page.getByTestId('memory-corrected')).toContainText('-0.018');
  expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('whylab.memory.v1')))!).records[0].raw).toBe(5.018);
  await page.getByTestId('memory-analysis').locator(':scope > summary').click();await expect(page.getByTestId('memory-demo-banner')).toBeVisible();
  await page.getByTestId('memory-data-tools').locator(':scope > summary').click();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:m.mem_export,exact:true}).click();expect((await download).suggestedFilename()).toBe('whylab-memory.json');
  await page.getByTestId('memory-history').locator(':scope > summary').click();await page.getByTestId('memory-history').getByRole('button',{name:m.mem_delete,exact:true}).first().click();expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('whylab.memory.v1')))!).records).toHaveLength(6);await page.getByRole('button',{name:m.mem_delete_yes,exact:true}).click();await page.reload();expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('whylab.memory.v1')))!).records).toHaveLength(5);
 });
});
test('corrupt memory remains untouched until explicit backed-up recovery; older lesson keys are preserved',async({page})=>{
 await page.goto('/memory');await page.evaluate(()=>{localStorage.setItem('whylab.memory.v1','{invalid original');localStorage.setItem('whylab.learning.v1',JSON.stringify({version:1,completedLessons:['110v'],completedExperiments:[],reflections:[],prediction:{currentMA:'',reason:''}}))});await page.reload();await expect(page.getByText(ko.mem_storage,{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:ko.mem_record,exact:true})).toBeDisabled();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'))).toBe('{invalid original');
 await page.getByRole('button',{name:ko.mem_recover,exact:true}).click();await page.getByRole('button',{name:ko.mem_delete_yes,exact:true}).click();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1.recovery'))).toBe('{invalid original');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('whylab.learning.v1')!).completedLessons)).toContain('110v');
});

test('tablet memory is keyboard accessible, retains local privacy boundaries and can explicitly erase backups/reflections',async({page})=>{
 await page.setViewportSize({width:768,height:1000});await page.goto('/memory');
 const state={version:1,instruments:[memoryProfile()],records:[memoryRecord()]};
 await page.getByLabel(ko.mem_import,{exact:true}).setInputFiles({name:'synthetic-demo.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});await expect(page.getByTestId('memory-comparison')).toBeVisible();
 await page.evaluate(()=>{localStorage.setItem('whylab.memory.v1.recovery','synthetic backup');localStorage.setItem('whylab.memory.reflection.v1.fixture','synthetic reflection');localStorage.setItem('whylab.theme','light')});
 await page.getByTestId('memory-data-tools').locator(':scope > summary').click();
 await page.getByRole('button',{name:ko.mem_clear_all,exact:true}).click();await expect(page.getByTestId('memory-comparison')).toBeVisible();await page.getByRole('button',{name:ko.mem_delete_yes,exact:true}).click();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1.recovery'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.reflection.v1.fixture'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('whylab.theme'))).toBe('light');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.keyboard.press('Tab');expect(await page.locator(':focus').count()).toBe(1);
});

test('stale local state cannot overwrite records added by another view',async({page})=>{
 await page.goto('/memory');await expect(page.getByLabel(ko.mem_physical,{exact:true})).toBeVisible();const external={version:1,instruments:[memoryProfile()],records:[memoryRecord()]};await page.evaluate(value=>localStorage.setItem('whylab.memory.v1',JSON.stringify(value)),external);
 await page.getByLabel(ko.mem_physical,{exact:true}).fill('New local profile');await page.getByRole('button',{name:ko.mem_register,exact:true}).click();await expect(page.getByText(ko.mem_concurrent,{exact:true})).toBeVisible();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('whylab.memory.v1')!).records)).toHaveLength(1);
 await page.getByRole('button',{name:ko.mem_register,exact:true}).click();const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('whylab.memory.v1')!));expect(saved.records).toHaveLength(1);expect(saved.instruments).toHaveLength(2);
});
