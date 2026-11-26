import {test,expect} from '@playwright/test';
import ko from '../../src/lib/i18n/messages/ko.json' with {type:'json'};
import en from '../../src/lib/i18n/messages/en.json' with {type:'json'};
import {emptyExperiment,experimentStorageKey} from '../../src/lib/experiments/storage';
import {memoryProfile,memoryRecord} from '../fixtures/memory-records';

for(const locale of ['ko','en'] as const)test.describe(`phase19 student-first ${locale}`,()=>{
 test.use({locale:locale==='ko'?'ko-KR':'en-US'});
 test('clear start, valid continuation and returning memory remain honest with advanced tools on demand',async({page})=>{
  const m=locale==='ko'?ko:en;await page.setViewportSize({width:390,height:1000});await page.goto('/');
  await expect(page.getByRole('heading',{name:m.u_today,exact:true})).toBeVisible();await expect(page.getByTestId('landing-start').getByRole('link')).toHaveCount(3);
  await expect(page.getByTestId('home-waveform')).not.toHaveAttribute('open');await expect(page.getByTestId('home-instruments')).not.toHaveAttribute('open');await expect(page.getByTestId('landing-start')).toContainText(m.u_no_activity);
  const run=emptyExperiment();run.step=1;run.prediction={first:'.8',second:'-30',reason:'Authored QA continuation — 원문'};const key=experimentStorageKey('rc-low-pass'),raw=JSON.stringify(run);await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});await page.reload();await expect(page.getByRole('link',{name:m.p19_continue,exact:true})).toHaveAttribute('href','/lab/experiments/rc-low-pass');await page.getByRole('link',{name:m.p19_continue,exact:true}).click();await expect(page.getByLabel(locale==='ko'?'예측 근거':'Prediction reasoning',{exact:true})).toHaveValue(run.prediction.reason);
  await page.goto('/memory');await expect(page.getByText(m.mem_empty,{exact:true})).toHaveCount(1);await page.getByRole('button',{name:m.mem_record,exact:true}).click();await expect(page.getByLabel(m.mem_physical,{exact:true})).toBeFocused();await expect(page.getByTestId('memory-entry')).toHaveCount(0);await expect(page.getByTestId('memory-data-tools')).not.toHaveAttribute('open');
  await page.getByTestId('memory-data-tools').locator(':scope > summary').click();await page.getByLabel(m.mem_import,{exact:true}).setInputFiles({name:'SYNTHETIC-returning-learner.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,instruments:[memoryProfile()],records:[memoryRecord()]}))});
  await expect(page.getByText(m.p19_no_real,{exact:true})).toBeVisible();await expect(page.getByText(m.mem_empty,{exact:true})).toHaveCount(0);await expect(page.getByTestId('memory-analysis')).not.toHaveAttribute('open');await expect(page.getByTestId('memory-comparison')).toContainText('5.018');await expect(page.getByRole('heading',{name:m.p19_evidence,exact:true})).toBeVisible();expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
 test('one passive component at a time, meaningful error feedback, retry and optional node inspection',async({page})=>{
  const m=locale==='ko'?ko:en;await page.setViewportSize({width:390,height:1000});await page.goto('/lab/breadboard');
  const hole=(id:string)=>page.getByRole('button',{name:m.m0114.replace('{p0}',id),exact:true});
  for(const [role,id]of [['input','A.a5'],['output','A.a12'],['ground','A.BN5']]){await page.getByLabel(m.m0096,{exact:true}).selectOption(role);await hole(id).click()}
  await page.getByRole('button',{name:m.m0093,exact:true}).click();await expect(page.getByText(m.p19_resistor_task,{exact:true})).toBeVisible();await page.getByRole('button',{name:m.p19_select_resistor,exact:true}).click();await hole('A.b5').click();await hole('A.e5').click();await page.getByRole('button',{name:m.m0093,exact:true}).click();await expect(page.locator('[data-code="same-node"]')).toBeVisible();
  await page.getByRole('button',{name:m.m0123.replace('{p0}','1'),exact:true}).click();await page.getByRole('button',{name:m.p19_select_resistor,exact:true}).click();await hole('A.b5').click();await hole('A.a12').click();await expect(page.getByText(m.p19_capacitor_task,{exact:true})).toBeVisible();await page.getByRole('button',{name:m.p19_select_capacitor,exact:true}).click();await hole('A.b12').click();await hole('A.BN1').click();await expect(page.getByText(m.p19_passives_task,{exact:true})).toBeVisible();await page.getByRole('button',{name:m.m0093,exact:true}).click();
  await page.getByLabel(m.m0096,{exact:true}).selectOption('highlight');await hole('A.b12').click();await expect(page.getByTestId('board-node-details')).not.toHaveAttribute('open');await page.getByTestId('board-node-details').locator(':scope > summary').click();await expect(page.getByTestId('node-description')).toBeVisible();await expect(page.getByTestId('node-description')).toContainText('A.e12');await expect(page.getByTestId('node-description')).not.toContainText('A.f12');
 });
});
