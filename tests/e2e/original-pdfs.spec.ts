import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import ko from '../../src/lib/i18n/messages/ko.json' with {type:'json'};
import en from '../../src/lib/i18n/messages/en.json' with {type:'json'};
import {normalTopology,faultTopology} from '../fixtures/circuit-topologies';
import {manualGraph} from './helpers/manual-graph';

// Private originals are supplied by the operator; never commit them or a replacement.
const directory=process.env.WHYLAB_ORIGINAL_PDF_DIR;
const originals=[
 {id:'01',size:45173,sha:'72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781'},
 {id:'02',size:45349,sha:'84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b'}
] as const;

for(const locale of ['ko','en'] as const)for(const width of [390,1440])for(const original of originals){
 test.describe(`original PDF ${original.id} ${locale} ${width}`,()=>{
  test.use({locale:locale==='ko'?'ko-KR':'en-US'});
  test('original bytes upload, explicit manual topology, honest offline analysis and normal/short distinction',async({page},info)=>{
   test.skip(!directory,'Set WHYLAB_ORIGINAL_PDF_DIR to authorized, unmodified originals.');
   test.setTimeout(90000);
   const file=join(directory!,`WhyLab_RC_Schematic_${original.id}.pdf`),bytes=readFileSync(file);
   expect(bytes.length).toBe(original.size);expect(createHash('sha256').update(bytes).digest('hex')).toBe(original.sha);
   const m=locale==='ko'?ko:en;let analysisCalls=0;
   page.on('request',r=>{if(new URL(r.url()).pathname==='/api/tutor/prelab')analysisCalls++;});
   await page.setViewportSize({width,height:1000});await page.goto('/prelab');
   await page.getByLabel(m.m0596,{exact:true}).setInputFiles(file);
   await manualGraph(page,original.id==='01'?normalTopology():faultTopology(),m);
   await expect(page.getByText(m.ci_unavailable,{exact:true})).toBeVisible();
   await page.getByLabel(m.ci_note,{exact:true}).fill(`Manual review of original PDF ${original.id}: R Vin-Vout; C Vout-GND; FG Vin-GND; ${original.id==='02'?'W1 Vout-GND.':'no W1.'} Not AI recognition. High-Z is an explicit QA amplitude-reference assumption; zero-ohm source and no probe loading are stated in the original.`);
   await page.getByRole('checkbox',{name:m.ci_ack,exact:true}).check();
   await page.getByRole('button',{name:m.ci_confirm,exact:true}).click();
   if(original.id==='01'){
    await expect(page.getByTestId('import-validation')).toContainText(m.ci_ready);
    await page.getByLabel(m.ci_predict,{exact:true}).fill('Manual ideal-RC prediction: gain 0.846733, phase -32.1419 degrees. 원문 보존.');
    await page.getByRole('button',{name:m.ci_run,exact:true}).click();
    await expect(page.getByTestId('import-result')).toContainText('1.693466');
    await expect(page.getByTestId('import-result')).toContainText('0.846733');
    await page.getByRole('button',{name:m.p16_prepare_board,exact:true}).click();
   }else{
    await expect(page.locator('[data-import-code="short"]')).toBeVisible();
    await expect(page.locator('[data-import-code="same"]')).toBeVisible();
    await expect(page.getByRole('button',{name:m.ci_run,exact:true})).toHaveCount(0);
    await expect(page.getByTestId('import-result')).toHaveCount(0);
   }
   await page.getByRole('button',{name:m.ci_save,exact:true}).click();
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('whylab.circuit-import.v1')!));
   expect(saved.sha256).toBe(original.sha);expect(saved.origin).toBe('manual');expect(saved.name).toBe(`WhyLab_RC_Schematic_${original.id}.pdf`);
   await page.screenshot({path:info.outputPath('original-pdf-reviewed.png'),fullPage:true});
   if(original.id==='01'){
    await page.getByRole('link',{name:m.p16_open_board,exact:true}).click();
    await expect(page.getByTestId('imported-board')).toContainText('1000');
    for(let i=0;i<4;i++)await page.getByRole('button',{name:m.m0093,exact:true}).click();
    await page.getByLabel(m.m0131,{exact:true}).fill('Manual original-PDF topology: R between Vin and Vout; C between Vout and reference. Virtual probes only.');
    await page.getByRole('button',{name:m.m0136,exact:true}).click();
    await expect(page.getByTestId('breadboard-result')).toContainText('1.693466');
    await page.screenshot({path:info.outputPath('original-pdf-imported-board.png'),fullPage:true});
   }
   expect(analysisCalls).toBe(0);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   expect(createHash('sha256').update(readFileSync(file)).digest('hex')).toBe(original.sha);
   await info.attach('provenance',{body:JSON.stringify({original:original.id,sha256:original.sha,bytes:original.size,mode:'manual',liveAI:'BLOCKED',locale,width,analysisCalls}),contentType:'application/json'});
  });
 });
}

test('actual local offline HTTP responses do not imply a live provider call',async({request,baseURL})=>{
 const session=await request.get('/api/tutor/session');expect(session.status()).toBe(200);expect(await session.json()).toEqual({onlineAvailable:false});
 for(const route of ['/api/tutor','/api/tutor/prelab']){
  const response=await request.post(route,{headers:{origin:baseURL!},data:{}});
  expect(response.status()).toBe(503);expect(await response.json()).toMatchObject({error:'ONLINE_UNAVAILABLE'});
 }
 const crossSite=await request.post('/api/tutor/prelab',{headers:{origin:'https://example.invalid'},data:{}});
 expect(crossSite.status()).toBe(403);expect(await crossSite.json()).toMatchObject({error:'ORIGIN_REJECTED'});
});
