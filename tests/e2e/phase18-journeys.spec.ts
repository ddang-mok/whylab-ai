import {test,expect} from '@playwright/test';
import ko from '../../src/lib/i18n/messages/ko.json' with {type:'json'};
import en from '../../src/lib/i18n/messages/en.json' with {type:'json'};
import {normalTopology} from '../fixtures/circuit-topologies';
import {manualGraph} from './helpers/manual-graph';

for(const locale of ['ko','en'] as const)test.describe(`phase18 integrated ${locale}`,()=>{
 test.use({locale:locale==='ko'?'ko-KR':'en-US'});
 test('manual circuit to isolated board to separately labeled memory and authored reflection',async({page})=>{
  test.setTimeout(90000);const m=locale==='ko'?ko:en;await page.setViewportSize({width:locale==='ko'?390:1440,height:1000});
  let calls=0;page.on('request',r=>{if(r.url().endsWith('/api/tutor/prelab'))calls++});
  await page.goto('/prelab');await page.getByLabel(m.m0596,{exact:true}).setInputFiles({name:'SYNTHETIC-codec-fixture.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
  await manualGraph(page,normalTopology(),m);
  await page.getByLabel(m.ci_note,{exact:true}).fill('Manual synthetic topology fixture, not image recognition or safety approval');await page.getByRole('checkbox',{name:m.ci_ack,exact:true}).check();await page.getByRole('button',{name:m.ci_confirm,exact:true}).click();
  await page.getByLabel(m.ci_predict,{exact:true}).fill('Authored QA prediction: gain below one, negative phase');await page.getByRole('button',{name:m.ci_run,exact:true}).click();await expect(page.getByTestId('import-result')).toContainText('1.693466');await page.getByRole('button',{name:m.ci_save,exact:true}).click();
  await page.getByRole('button',{name:m.p16_prepare_board,exact:true}).click();await page.getByRole('link',{name:m.p16_open_board,exact:true}).click();
  await expect(page.getByTestId('imported-board')).toContainText('1000');for(let i=0;i<4;i++)await page.getByRole('button',{name:m.m0093,exact:true}).click();
  await page.getByLabel(m.m0131,{exact:true}).fill('My QA reasoning: R joins Vin to Vout; C joins Vout to common reference.');await page.getByRole('button',{name:m.m0136,exact:true}).click();await expect(page.getByTestId('breadboard-result')).toContainText('1.693466');
  const source=await page.evaluate(()=>({graph:localStorage.getItem('whylab.circuit-import.v1'),board:localStorage.getItem('whylab.import-board.v1')}));
  await page.goto('/memory');await page.getByLabel(m.mem_physical,{exact:true}).fill('QA virtual scope — not a real instrument reading');await page.getByRole('button',{name:m.mem_register,exact:true}).click();await page.getByRole('button',{name:m.mem_record,exact:true}).click();
  await page.getByLabel(m.mem_instrument,{exact:true}).selectOption({label:'QA virtual scope — not a real instrument reading'});await page.getByLabel(m.mem_origin,{exact:true}).selectOption('simulation');await page.getByLabel(m.mem_function,{exact:true}).selectOption('Vpp');await page.getByLabel(m.mem_raw,{exact:true}).fill('1.6934660319296606');await page.getByRole('button',{name:m.mem_next,exact:true}).click();await page.getByLabel(m.mem_reference,{exact:true}).selectOption('theory');await page.getByLabel(m.mem_ref_value,{exact:true}).fill('1.6934660319296606');await page.getByLabel(m.mem_ref_source,{exact:true}).fill('Independent ideal RC calculation; manual transfer, not physical data');await page.getByRole('button',{name:m.mem_next,exact:true}).click();await page.getByRole('button',{name:m.mem_save,exact:true}).click();
  await expect(page.getByTestId('memory-comparison')).toContainText(m.mem_no_correction);const raw=await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'));expect(JSON.parse(raw!).records[0].origin).toBe('simulation');
  await page.getByRole('link',{name:m.mem_reflect,exact:true}).click();await page.getByLabel(m.mem_answer,{exact:true}).fill('My authored explanation: ideal theory agrees with the simulation; this is not calibration evidence. 원문 보존');await page.getByRole('button',{name:m.mem_reflect_save,exact:true}).click();
  await page.getByRole('button',{name:locale==='ko'?'English':'한국어',exact:true}).click();const other=locale==='ko'?en:ko;await page.reload();await page.getByRole('button',{name:other.mem_back,exact:true}).click();await expect(page.getByLabel(other.mem_answer,{exact:true})).toHaveValue(/원문 보존/);
  expect(await page.evaluate(()=>localStorage.getItem('whylab.memory.v1'))).toBe(raw);expect(await page.evaluate(()=>({graph:localStorage.getItem('whylab.circuit-import.v1'),board:localStorage.getItem('whylab.import-board.v1')}))).toEqual(source);expect(calls).toBe(0);
 });
});
