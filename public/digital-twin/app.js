import {equipment,seatCount,offset,condition,seriesKey,comparisonKey,series,drift,demoData,actionComparison} from './core.mjs';
import {dashboardExamples} from './examples.mjs';
import {createWorkspace} from './workspace.mjs';
let workspace=null;
const $=s=>document.querySelector(s),KEY='whylab-mvp-v1';
const empty=()=>({records:[],actions:[],experiments:[],models:[],checklists:{}});let state=empty();
let activeDevice='M1'; try{const previousDevice=sessionStorage.getItem('whylab-active-device');if(equipment.some(e=>e.id===previousDevice))activeDevice=previousDevice;}catch{}
const overviewExamples=dashboardExamples();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(7)).toString():'—';
const date=t=>new Date(t).toLocaleString('ko-KR');const tag=r=>r?.synthetic?' [합성]':'';
const latest=rows=>rows.slice().sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0];
const keysight={
  P:{model:'EDU36311A',name:'전원 공급기',purpose:'회로에 필요한 전원을 공급해요.',spec:'출력 3개 · 최대 총 90 W',image:'prd/smart-bench-essentials/edu36311a/EDU36311A-LED-TRANSP-01_1600x900.png',product:'EDU36311A/smart-bench-essentials-dc-power-supply-triple-outputs.html',sheet:'https://www.keysight.com/it/en/assets/3121-1003/data-sheets/EDU36311A-Triple-Output-Bench-Power-Supply.pdf'},
  O:{model:'DSOX1202G',name:'오실로스코프',purpose:'시간에 따라 신호가 어떻게 바뀌는지 봐요.',spec:'입력 2개 · 기본 70 MHz',image:'migrated/scene7/products/1a/PROD-3049567-01.png',product:'DSOX1202G/oscilloscope-70-100-200-mhz-2-analog-channels-waveform-generator.html',sheet:'https://www.keysight.com/us/en/assets/7018-06411/data-sheets/5992-3484.pdf'},
  F:{model:'EDU33212A',name:'함수 발생기',purpose:'실험에 쓸 여러 모양의 신호를 만들어요.',spec:'출력 2개 · 최대 20 MHz',image:'prd/smart-bench-essentials/edu33212a/EDU33212A-LED-TRANSP-01_1600x900.png',product:'EDU33212A/waveform-generator-20mhz-2-channel.html',sheet:'https://www.keysight.com/us/en/assets/3121-1004/data-sheets/EDU33210-Series-20-MHz-Function-Arbitrary-Waveform-Generators.pdf'},
  M:{model:'EDU34450A',name:'멀티미터',purpose:'전압·전류·저항 등을 숫자로 확인해요.',spec:'5½자리 표시 · 전압·전류·저항 등 측정',image:'prd/smart-bench-essentials/edu34450a/EDU34450A-TRANSP-01_1600x900.png',product:'EDU34450A/smart-bench-essentials-digital-multimeter-5-5-digit.html',sheet:'https://www.keysight.com/gb/en/assets/3121-1002/data-sheets/EDU34450A-5-5-Digit-Dual-Display-Digital-Multimeter.pdf'}
};
function equipmentInfo(e){const k=keysight[e.type];return `<img class="equipment-photo" src="https://keysight-h.assetsadobe.com/is/image/content/dam/keysight/en/img/${k.image}?wid=480" alt="Keysight ${k.model} ${k.name} 사진" loading="lazy" referrerpolicy="no-referrer"><strong>${k.name} <span class="device-id">${e.id}</span></strong><small>Keysight ${k.model} · 예시 모델</small><p>${k.purpose}</p><details class="equipment-links"><summary>장비 자료 보기</summary><small>${k.spec}</small><a href="${k.sheet}" target="_blank" rel="noopener noreferrer">공식 데이터시트 ↗</a><br><a href="https://www.keysight.com/us/en/product/${k.product}" target="_blank" rel="noopener noreferrer">사진·제품 정보 ↗</a></details>`;}
function equipmentStatus(e){
  const r=latest(state.records.filter(r=>r.equipment===e.id));
  const a=latest(state.actions.filter(a=>a.equipment===e.id));
  const pending=a&&(!r||Date.parse(a.time)>=Date.parse(r.time));
  if(!r)return '<div class="device-status"><strong>아직 기준 측정을 안 했어요</strong><p>알고 있는 기준 신호를 측정해 주세요.</p><a href="#baseline">측정값 입력하기 →</a></div>';
  const difference=offset(r);
  const reading=difference===0?'이번 측정은 기준값과 같아요':`기준보다 ${esc(fmt(Math.abs(difference)))} ${esc(r.unit)} ${difference>0?'높게':'낮게'} 나왔어요`;
  const next=r.synthetic?'실제 사용할 장비로 기준 신호를 측정해 주세요.':pending?'장비에 작업한 뒤 다시 측정해 주세요.':!r.warm?'예열 상태를 확인하고 다시 측정해 주세요.':'지금도 같은 설정과 연결인지 확인해 주세요.';
  return `<div class="device-status">${r.synthetic?'<span class="demo-badge">합성 데이터 · 연습용 예시</span>':''}<strong>${reading}</strong><p class="next-step">${next}</p><details><summary>측정 내용 보기</summary><dl><dt>기준값</dt><dd>${esc(fmt(r.reference))} ${esc(r.unit)}</dd><dt>측정한 값</dt><dd>${esc(fmt(r.actual))} ${esc(r.unit)}</dd><dt>측정한 시각</dt><dd>${esc(date(r.time))}</dd><dt>측정 방법</dt><dd>${esc(r.protocol)}</dd><dt>기준 신호·장비</dt><dd>${esc(r.source)}</dd><dt>장비 설정</dt><dd>${esc(r.settings)}</dd><dt>예열</dt><dd>${r.warm?'완료':'미완료'}</dd><dt>주변 온도</dt><dd>${esc(r.temperature)} °C</dd></dl></details></div>`;
}
function msg(s){$('#message').textContent=s;}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved){if(!['records','actions','experiments','models'].every(k=>Array.isArray(saved[k])))throw Error();state=saved;}$('#storage-status').textContent='이 브라우저에 저장돼요. 브라우저 데이터 삭제 시 기록도 지워져요.';}catch{$('#storage-status').textContent='저장 데이터 읽기에 실패했습니다. 현재는 빈 상태입니다. 초기화로 복구할 수 있습니다.';}
function commit(next){try{
  next={...next,progress:{...(next.progress||{})}};
  for(const [key,field] of [['records','recordId'],['actions','actionId'],['experiments','experimentId']]){
    if(next[key].length!==state[key].length+1)continue;
    const item=next[key].at(-1),seat=item.equipment.slice(1),previous=next.progress[seat]||{};
    next.progress[seat]={...previous,[field]:item.id,...(key!=='experiments'?{reviewed:false,experimentId:null}:{})};
  }
  next={...next,checklists:{...(next.checklists||{})}};
  if(next.actions.length>state.actions.length){
    const seat=next.actions.at(-1).equipment.slice(1);
    const previous=next.checklists[seat];
    if(previous)next.checklists[seat]={...previous,checks:{},updatedAt:new Date().toISOString()};
  }
  if(next.records.length>state.records.length){
    const seat=next.records.at(-1).equipment.slice(1),list=next.checklists[seat];
    if(list)next.checklists[seat]={...list,checks:{...list.checks,baseline:false}};
  }
  localStorage.setItem(KEY,JSON.stringify(next));state=next;renderProgress();return true;
}catch{msg('저장하지 못했어요. 브라우저 저장 공간이나 접근 권한을 확인해 주세요.');return false;}}
function table(headers,rows){return rows.length?`<table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p>기록이 없습니다.</p>';}
function options(el,items){const old=el.value;el.innerHTML=items.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');if(items.some(([v])=>v===old))el.value=old;}
function label(r){return `${r.equipment} · ${r.protocol} · ${r.source} · 기준 ${fmt(r.reference)} ${r.unit} · ${r.settings} · 예열 ${r.warm?'완료':'미완료'} · ${r.temperature}°C${tag(r)}`;}
function selectedAnchor(){return state.records.find(r=>r.id===$('#series-select').value);}
function localTime(){const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,19);}
function renderProgress(){
  const seat=$('#seat').value,p=state.progress?.[seat]||{},r=state.records.find(r=>r.id===p.recordId),a=state.actions.find(a=>a.id===p.actionId);
  const checks=currentChecklist().checks||{};
  const done=[checklistItems.every(([key])=>checks[key]===true),!!r,!!p.reviewed,!!a&&!!r&&a.equipment===r.equipment&&Date.parse(r.time)>Date.parse(a.time),state.experiments.some(e=>e.id===p.experimentId)];
  workspace?.updateProgress();
  const feedback=$('#save-feedback');if(!feedback)return;
  feedback.hidden=!r;if(r){const difference=offset(r);$('#save-feedback-text').textContent=`${r.equipment} 저장했어요 · 기준 차이 ${difference>0?'+':''}${fmt(difference)} ${r.unit}${tag(r)}`;}
}
function updateEquipmentHelp(){
  const type=$('#baseline-form [name=equipment]').value[0];
  $('#equipment-help').textContent=['P','F'].includes(type)?'출력값을 별도 기준 장비로 확인해 주세요.':type==='O'?'알고 있는 신호를 넣고 O의 표시값을 적으세요.':'검증된 신호를 넣고 M의 표시값을 적으세요.';
  if(['P','F'].includes(type))$('#equipment-help').textContent='기준값: 출력 설정값 / 측정한 값: 별도 기준 장비로 확인한 값';
}
function chooseDevice(id){
  if($('#baseline-form [name=equipment]').value!==id){$('#baseline-form [name=equipment]').value=id;clearMeasurement();}
  activeDevice=id;document.querySelectorAll('.equipment').forEach(select=>select.value=id);
  updateEquipmentHelp();renderExperimentOptions();renderHistory();renderContext();workspace?.refresh();
}
function renderContext(){
  const id=$('#baseline-form [name=equipment]').value;
  if($('#session-device'))$('#session-device').textContent=`${$('#seat').value}번 자리 · ${id} ${keysight[id[0]]?.name||''}`;
  workspace?.context();
}
function renderDashboard(){workspace?.refresh();}
document.addEventListener('change',event=>{if(event.target.matches('.equipment'))chooseDevice(event.target.value);});
$('#fill-example').onclick=()=>{
  const form=$('#baseline-form');const values={reference:'1',actual:'1.05',unit:'V',protocol:'DC 1V 연습',source:'SYN-DEMO-REF',settings:'DC / 2V 범위 / 합성 예시',warm:'true',warmMinutes:'30',temperature:'23',time:localTime()};
  for(const [key,value] of Object.entries(values))form.elements[key].value=value;
  form.elements.synthetic.checked=true;$('#measurement-details').open=true;previewDifference();msg('합성 예시예요. 입력 내용을 확인한 뒤 저장하세요.');
};
function previewDifference(){
  const form=$('#baseline-form'),a=form.elements.actual,b=form.elements.reference;
  $('#difference-preview').textContent=a.value!==''&&b.value!==''&&Number.isFinite(a.valueAsNumber)&&Number.isFinite(b.valueAsNumber)?`기준값과의 차이: ${fmt(a.valueAsNumber-b.valueAsNumber)} ${form.elements.unit.value}`:'두 값을 넣으면 차이가 여기에 보여요.';
}
function clearMeasurement(){const form=$('#baseline-form');for(const key of ['protocol','source','settings','warm','warmMinutes','temperature','reference','actual'])form.elements[key].value='';form.elements.time.value=localTime();$('#measurement-details').open=true;previewDifference();}
$('#measurement-now').onclick=()=>{$('#baseline-form [name=time]').value=localTime();};
$('#baseline-form').addEventListener('input',previewDifference);
$('#baseline-form').addEventListener('invalid',event=>{const details=event.target.closest('details');if(details)details.open=true;},true);
$('#baseline-form [name=equipment]').addEventListener('change',()=>{clearMeasurement();updateEquipmentHelp();});
$('#seat-map').addEventListener('click',event=>{const button=event.target.closest('button[data-seat]');if(!button||button.dataset.seat===$('#seat').value)return;$('#seat').value=button.dataset.seat;clearMeasurement();render();});
$('#reuse-settings').onclick=()=>{
  const form=$('#baseline-form'),record=latest(state.records.filter(r=>r.equipment===form.elements.equipment.value&&!r.synthetic));
  if(!record){msg('이 장비로 직접 측정한 기록이 아직 없어요. 아래 예시를 보고 입력해 주세요.');return;}
  for(const key of ['protocol','source','settings','unit'])form.elements[key].value=record[key];
  form.elements.warm.value='';form.elements.temperature.value='';form.elements.time.value=localTime();previewDifference();
  msg('지난 설정을 불러왔어요. 지금 장비와 같은지 확인하고 예열 여부와 온도도 적어 주세요.');
};
$('#seat').innerHTML=Array.from({length:seatCount},(_,i)=>`<option>${i+1}</option>`).join('');
function render(){ try{sessionStorage.setItem('whylab-active-device',activeDevice[0]+document.querySelector('#seat').value);}catch{}
  const seat=Number($('#seat').value);const devices=equipment.filter(e=>e.seat===seat);
  $('#seat-picked').textContent=`${seat}번 자리를 선택했어요. 아래에서 장비를 확인해 주세요.`;
  if($('#seat-summary'))$('#seat-summary').textContent=`${seat}번 자리 · 자리/장비 변경`;
  activeDevice=activeDevice[0]+seat;
  document.querySelectorAll('.equipment').forEach(el=>{options(el,devices.map(e=>[e.id,`${keysight[e.type].name} · ${e.id}`]));el.value=activeDevice;});
  renderContext();
  updateEquipmentHelp();
  $('#dataset').textContent=state.records.some(r=>r.synthetic)?'합성 데이터 포함 — 실제 계측 결과와 구분하세요.':'실측 기록 모드';
  $('#cards').innerHTML=devices.map(e=>`<div class="card">${equipmentInfo(e)}${equipmentStatus(e)}</div>`).join('');
  renderNextActions();renderSeatTracking();renderChecklist();renderHistory();renderActions();renderCompare();renderDemo();renderExperimentOptions();renderExperiments();renderProgress();workspace?.refresh();
}
function renderNextActions(){
  const limitInput=$('#action-limit'),limit=limitInput.value===''?null:limitInput.valueAsNumber;
  $('#next-actions-table').innerHTML=equipment.filter(e=>e.seat===Number($('#seat').value)).map(e=>{
    const r=latest(state.records.filter(r=>r.equipment===e.id)),a=latest(state.actions.filter(a=>a.equipment===e.id));
    let status,action,check;
    if(!r){status='기준 측정 없음';action='기준 신호를 측정해 주세요.';check='기준값·단위·측정 조건 확인';}
    else if(a&&Date.parse(a.time)>=Date.parse(r.time)){status='작업 후 재측정 필요';action='같은 기준 신호로 다시 측정하세요.';check='작업 이후의 측정 시각으로 저장';}
    else if(!r.warm){status='예열 필요';action='장비 안내에 따라 예열 후 측정하세요.';check='예열 여부·켜 둔 시간·온도 기록';}
    else if(Date.now()-Date.parse(r.time)>86400000){status='최근 측정 필요';action='이번 실험 조건으로 다시 측정하세요.';check='하루 경과는 재확인 기준이며 고장 기준은 아니에요.';}
    else if(r.unit==='V'&&Number.isFinite(limit)&&limit>=0&&Math.abs(offset(r))>limit){status='허용 차이 초과';action='연결·설정을 확인하고 다시 측정하세요.';check='계속 크면 기록과 함께 조교에게 문의';}
    else{status='조건 확인';action='설정·연결·예열·온도를 확인하세요.';check=series(state.records,r).length<2?'같은 조건으로 한 번 더 측정':'최근 차이와 비교. 정확도 보장은 아니에요.';}
    const tip={P:'P: 전압·전류 제한·출력 ON 확인',F:'F: 출력·크기·중심 전압·부하 확인',O:'O: 채널·DC/AC·배율·범위·트리거 확인',M:'M: DC/AC·범위·단자 확인'}[e.type];
    return `<article class="action-card ${status==='허용 차이 초과'?'needs-attention':''}"><header><strong>${esc(e.id)} · ${keysight[e.type].name}</strong>${r?.synthetic?'<span class="demo-badge">합성 예시</span>':''}</header><span class="action-state">${status}</span><p>${action}</p><button type="button" data-measure="${e.id}">${r?'다시 측정하기':'기준 측정하기'} →</button><details><summary>확인할 항목</summary><small>${tip}</small><small>${check}</small></details></article>`;
  }).join('');
}
$('#next-actions-table').addEventListener('click',event=>{const button=event.target.closest('[data-measure]');if(!button)return;const select=$('#baseline-form [name=equipment]');if(select.value!==button.dataset.measure){select.value=button.dataset.measure;clearMeasurement();}updateEquipmentHelp();location.hash='baseline';$('#baseline').scrollIntoView({behavior:'smooth',block:'start'});$('#baseline-form [name=reference]').focus({preventScroll:true});});
$('#action-limit').addEventListener('input',()=>{$('#board-limit').value=$('#action-limit').value===''?'':Number($('#action-limit').value)*1000;renderNextActions();renderDashboard();});
$('#symptom').onchange=()=>{$('#symptom-guide').textContent={none:'',missing:'P/F 출력·연결·접지 → O 채널·트리거 / M 단자·모드 확인 → 작업 기록·재측정',unstable:'예열·온도·접촉·접지·잡음 확인 → 범위 고정 → 같은 기준 신호 반복 측정',different:'O의 최고·최저값과 M의 DC 평균값은 달라요. 같은 지점·모드·항목인지 확인하세요.',persistent:'기준 신호·장비 확인 → 같은 조건으로 재측정 → 기록과 함께 조교에게 문의. 값은 임의로 고치지 마세요.'}[$('#symptom').value];};
function renderSeatTracking(){
  const seat=Number($('#seat').value),devices=equipment.filter(e=>e.seat===seat),ids=devices.map(e=>e.id);
  $('#tracking-title').textContent=`${seat}번 자리 · 장비별 변화 추적`;
  $('#tracking-table').innerHTML=table(['장비','같은 조건의 첫 차이','최근 차이','시간에 따른 변화','다음 확인'],devices.map(e=>{
    const r=latest(state.records.filter(r=>r.equipment===e.id));
    if(!r)return[`${e.id} ${keysight[e.type].name}`,'—','—','기록 없음','기준 신호를 먼저 측정해 주세요.'];
    const rows=series(state.records,r),first=rows[0],d=drift(state.records,r),a=latest(state.actions.filter(a=>a.equipment===e.id));
    const change=d?`${d.change>0?'+':''}${fmt(d.change)} ${r.unit} / ${fmt(d.hours)}시간`:'같은 조건으로 한 번 더 측정해 주세요.';
    const next=r.synthetic?'합성 예시 · 실제 장비로 확인해 주세요.':a&&Date.parse(a.time)>=Date.parse(r.time)?'장비 작업 후 다시 측정해 주세요.':!r.warm?'예열 후 다시 측정해 주세요.':'지금도 측정 조건이 같은지 확인해 주세요.';
    return[`${e.id} ${keysight[e.type].name}${tag(r)}`,`${fmt(offset(first))} ${r.unit} (${date(first.time)})`,`${fmt(offset(r))} ${r.unit} (${date(r.time)})`,change,next];
  }));
  const events=[...state.records.filter(r=>ids.includes(r.equipment)).map(r=>({time:r.time,row:[date(r.time),r.equipment,'기준 신호 측정'+tag(r),`기준 ${fmt(r.reference)} → 측정 ${fmt(r.actual)} ${r.unit} · 차이 ${fmt(offset(r))} ${r.unit} · 예열 ${r.warm?'완료':'미완료'} · ${r.temperature}°C · ${r.protocol} / ${r.source} / ${r.settings}`]})),...state.actions.filter(a=>ids.includes(a.equipment)).map(a=>({time:a.time,row:[date(a.time),a.equipment,'장비 작업'+tag(a),`${a.kind} · ${a.note}`]}))].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
  $('#tracking-timeline').innerHTML=table(['시각 (최근 순)','장비','한 일','내용'],events.map(e=>e.row));
}
const checklistItems=[
  ['power','입력 전원이 장비와 맞는지 확인했나요?','라벨·입력 설정·퓨즈·접지 확인. 모르면 연결 전 담당자에게 문의하세요.'],
  ['warm','장비를 충분히 예열했나요?','설명서·수업에서 안내한 시간을 지키세요.'],
  ['connection','케이블과 연결 상태를 확인했나요?','케이블·프로브·접지를 확인하세요.'],
  ['settings','측정 설정을 맞췄나요?','범위·채널·DC/AC·부하·온도를 확인하세요.'],
];
const today=()=>new Date().toLocaleDateString('sv-SE');
function currentChecklist(){const value=state.checklists?.[$('#seat').value];return value?.day===today()?value:{day:today(),checks:{}};}
function renderChecklist(){
  const list=currentChecklist(),checked=list.checks||{},done=checklistItems.filter(([key])=>checked[key]===true).length;
  $('#input-power').value=list.inputPower||'unknown';
  $('#checklist-items').innerHTML=checklistItems.map(([key,title,help])=>`<label class="checklist-item"><input type="checkbox" data-check="${key}" ${checked[key]===true?'checked':''}><span>${esc(title)}<small>${esc(help)}</small></span></label>`).join('');
  $('#checklist-progress').textContent=`${$('#seat').value}번 좌석 · ${done} / ${checklistItems.length}개 확인${list.updatedAt?` · 마지막 확인 ${date(list.updatedAt)}`:''}`;
  const next=checklistItems.find(([key])=>checked[key]!==true);
  $('#checklist-next').textContent=next?`다음 확인: ${next[1]}`:'확인 완료. 기준 기록도 확인하세요.';
  const rows=equipment.filter(e=>e.seat===Number($('#seat').value)).map(e=>{
    const r=latest(state.records.filter(r=>r.equipment===e.id));const a=latest(state.actions.filter(a=>a.equipment===e.id));
    if(!r)return[e.id,'기준 신호를 측정한 기록이 없어요. 사용할 장비라면 먼저 측정해 주세요.'];
    const pending=a&&Date.parse(a.time)>=Date.parse(r.time);
    return[e.id,`${r.synthetic?'[합성 예시 · 실제 확인용이 아닙니다] ':''}${pending?'장비에 작업한 뒤 다시 측정해 주세요.':!r.warm?'최근 기록은 예열 전 측정이에요. 예열 상태를 확인해 주세요.':'기록이 있어요. 지금도 같은 설정·연결·온도인지 확인해 주세요.'} 최근 측정: ${date(r.time)}`];
  });
  $('#checklist-records').innerHTML=table(['장비','사용 전 확인할 내용'],rows);
}
$('#checklist-items').addEventListener('change',event=>{
  const key=event.target.dataset.check;if(!checklistItems.some(([id])=>id===key))return;
  const list=currentChecklist(),seat=$('#seat').value;
  if(commit({...state,checklists:{...(state.checklists||{}),[seat]:{...list,updatedAt:new Date().toISOString(),checks:{...list.checks,[key]:event.target.checked}}}})){renderChecklist();msg('확인한 내용을 저장했어요.');}else renderChecklist();
});
$('#checklist-restart').onclick=()=>{const lists={...(state.checklists||{})},seat=$('#seat').value;delete lists[seat];if(commit({...state,checklists:lists,progress:{...(state.progress||{}),[seat]:{}}})){renderChecklist();msg('새 실험을 시작해요. 준비부터 다시 확인해 주세요.');}};
window.addEventListener('focus',renderChecklist);
$('#input-power').onchange=()=>{const list=currentChecklist(),seat=$('#seat').value;if(commit({...state,checklists:{...(state.checklists||{}),[seat]:{...list,inputPower:$('#input-power').value,checks:{...list.checks,power:false}}}})){renderChecklist();msg('전원을 기록했어요. 장비와 맞는지 다시 확인해 주세요.');}else renderChecklist();};
function renderHistory(){
  const rows=state.records.filter(r=>r.equipment===$('#history-equipment').value);const seen=new Set();const anchors=[];
  rows.slice().sort((a,b)=>Date.parse(b.time)-Date.parse(a.time)).forEach(r=>{const key=seriesKey(r);if(!seen.has(key)){seen.add(key);anchors.push(r);}});
  options($('#series-select'),anchors.map(r=>[r.id,label(r)]));const anchor=selectedAnchor();const data=anchor?series(state.records,anchor):[];const d=anchor?drift(state.records,anchor):null;
  $('#drift').textContent=d?`동일 조건 ${data.length}건 · 차이 변화 ${fmt(d.change)} ${anchor.unit} / ${fmt(d.hours)}시간 · 평균 시간에 따른 변화 ${fmt(d.perHour)} ${anchor.unit}/h`:'동일 조건에서 서로 다른 시각의 기록 2건 이상이 필요합니다.';
  $('#history-table').innerHTML=table(['시각','켜 둔 시간','기준값','측정한 값','차이','조건','출처'],data.map(r=>[date(r.time),r.warmMinutes!==undefined&&r.warmMinutes!==''?`${r.warmMinutes}분`:'미기록',`${fmt(r.reference)} ${r.unit}`,fmt(r.actual),fmt(offset(r)),r.settings,r.synthetic?'합성':'실측']));
  $('#trend').innerHTML='';if(data.length>1){const vals=data.map(offset),min=Math.min(...vals),max=Math.max(...vals),span=max-min||1;const t0=Date.parse(data[0].time),dt=Date.parse(data.at(-1).time)-t0||1;const points=data.map(r=>`${45+(Date.parse(r.time)-t0)/dt*600},${115-(offset(r)-min)/span*80}`).join(' ');$('#trend').innerHTML=`<svg viewBox="0 0 700 155" role="img" aria-label="시간에 따른 기준 차이 추세"><text x="8" y="18">차이 (${esc(anchor.unit)}) · ${esc(fmt(min))} ~ ${esc(fmt(max))}</text><polyline points="${points}" fill="none" stroke="#2467a6" stroke-width="2"/><text x="45" y="145">${esc(date(data[0].time))}</text><text x="420" y="145">${esc(date(data.at(-1).time))}</text></svg>`;}
}
function renderActions(){
  const ids=equipment.filter(e=>e.seat===Number($('#seat').value)).map(e=>e.id),actions=state.actions.filter(a=>ids.includes(a.equipment)).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
  const card=a=>{
    const c=actionComparison(state.records,state.actions,a),value=r=>r?`${fmt(offset(r))} ${esc(r.unit)}`:'기록 없음';
    const result=!c.before?'작업 전 기록이 필요해요.':!c.after?'작업 후 재측정이 필요해요.':!c.comparable?'조건 변경 · 변화량 비교 안 함':c.reduction>0?`기준과의 차이 ${fmt(c.reduction)} ${esc(c.after.unit)} 감소`:c.reduction<0?`기준과의 차이 ${fmt(-c.reduction)} ${esc(c.after.unit)} 증가`:'기준과의 차이 변화 없음';
    const before=c.before?Math.abs(offset(c.before)):0,after=c.after?Math.abs(offset(c.after)):0,max=Math.max(before,after)||1;
    const percent=before>0?Math.round(Math.abs(c.reduction)/before*1000)/10:null;
    const headline=!c.comparable?result:c.reduction>0?`기준과의 차이가 ${percent}% 줄었어요`:c.reduction<0?`기준과의 차이가 ${percent===null?'커졌어요':percent+'% 늘었어요'}`:'기준과의 차이가 같아요';
    const bars=c.comparable?`<small>기준에서 벗어난 크기 · 작을수록 기준에 가까워요</small><div class="impact-bar-row"><span>작업 전</span><div class="impact-track"><i style="width:${before/max*100}%"></i></div><b>${fmt(before)} ${esc(c.before.unit)}</b></div><div class="impact-bar-row after"><span>작업 후</span><div class="impact-track"><i style="width:${after/max*100}%"></i></div><b>${fmt(after)} ${esc(c.after.unit)}</b></div>`:'';
    return `<article class="impact-card ${c.comparable&&c.reduction<0?'impact-increased':''}"><div class="impact-heading"><strong>${esc(a.equipment)} · ${esc(a.kind)}</strong>${c.before?.synthetic||c.after?.synthetic?'<span class="demo-badge">합성 예시</span>':''}</div><p class="impact-headline">${headline}</p>${bars}${!c.after?`<button type="button" data-impact-measure="${esc(a.equipment)}">이 장비 다시 측정하기 →</button>`:''}<details><summary>숫자·측정 기록 보기</summary><small>작업 전 차이: ${value(c.before)} / 작업 후 차이: ${value(c.after)}</small><small>작업: ${esc(date(a.time))} · ${esc(a.note)}</small><small>전: ${c.before?esc(date(c.before.time)):'없음'} / 후: ${c.after?esc(date(c.after.time)):'없음'}</small>${c.comparable?`<small>${result}</small>`:''}</details></article>`;
  };
  $('#action-table').innerHTML=actions.length?actions.map(card).join(''):'<p>작업을 남기면 전후 차이가 보여요.</p>';
  $('#work-impact').innerHTML=actions.length?`<h3>최근 작업 전후</h3>${card(actions[0])}<small>작업 직전·직후 기록을 비교해요. 작업 효과나 전체 정확도를 보장하지 않아요.</small>`:'';
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-impact-measure]');if(!button)return;const select=$('#baseline-form [name=equipment]');if(select.value!==button.dataset.impactMeasure){select.value=button.dataset.impactMeasure;clearMeasurement();}updateEquipmentHelp();location.hash='baseline';$('#baseline').scrollIntoView({behavior:'smooth'});});
function renderCompare(){const seen=new Set(),anchors=[];state.records.slice().reverse().forEach(r=>{const k=comparisonKey(r);if(!seen.has(k)){seen.add(k);anchors.push(r);}});options($('#compare-select'),anchors.map(r=>[r.id,label(r)]));const anchor=state.records.find(r=>r.id===$('#compare-select').value);$('#compare-table').innerHTML=table(['좌석','장비','시각','기준값','측정한 값','차이','출처'],Array.from({length:seatCount},(_,i)=>{const r=anchor&&latest(state.records.filter(r=>Number(r.equipment.slice(1))===i+1&&comparisonKey(r)===comparisonKey(anchor)));return r?[i+1,r.equipment,date(r.time),`${fmt(r.reference)} ${r.unit}`,fmt(r.actual),fmt(offset(r)),r.synthetic?'합성':'실측']:[i+1,'—','—','—','—','—','동일 조건 기준 확인 필요'];}));}
function renderDemo(){const type=$('#demo-type').value;let before=[],after=[];const rows=Array.from({length:seatCount},(_,i)=>{const records=state.records.filter(r=>r.synthetic&&r.equipment===type+(i+1));const b=latest(records.filter(r=>r.phase==='before')),a=latest(records.filter(r=>r.phase==='after'));if(b&&a){before.push(Math.abs(offset(b)));after.push(Math.abs(offset(a)));}return[i+1,b?fmt(b.actual):'—',b?fmt(offset(b)):'—',a?fmt(a.actual):'—',a?fmt(offset(a)):'—'];});let summary='';if(before.length===seatCount){const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;const b=mean(before),a=mean(after);summary=`<p>합성 데이터 · 평균 절대 기준 차이: ${fmt(b)} → ${fmt(a)} V (${fmt((b-a)/b*100)}% 감소). 계산된 값이며 AI 판정이 아닙니다.</p>`;}$('#demo-table').innerHTML=summary+table(['좌석','조건 맞춤 전 측정한 값(V)','전 차이(V)','조건 맞춤 후 측정한 값(V)','후 차이(V)'],rows);}
function renderExperimentOptions(){const id=$('#experiment-form [name=equipment]').value;options($('#experiment-baseline'),state.records.filter(r=>r.equipment===id&&Date.parse(r.time)<=Date.now()).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time)).map(r=>[r.id,`${date(r.time)} · ${label(r)}`]));}
function renderExperiments(){$('#experiment-table').innerHTML=table(['실험 / 시각','장비','측정한 값 (그대로 보존)','당시 기준 측정'],state.experiments.slice().reverse().map(e=>[e.title+' / '+date(e.time),e.equipment,fmt(e.raw)+' '+e.baseline.unit,label(e.baseline)+' / 차이 '+fmt(offset(e.baseline))+' / '+date(e.baseline.time)]));}
function formHandler(id,fn){$(id).addEventListener('submit',event=>{event.preventDefault();try{fn(Object.fromEntries(new FormData(event.target)));}catch(e){msg(e.message);}});}
formHandler('#baseline-form',v=>{for(const k of ['protocol','source','settings']){v[k]=v[k].trim();if(!v[k])throw Error('문자 입력란에 공백만 입력할 수 없습니다.');}for(const k of ['actual','reference','temperature']){v[k]=Number(v[k]);if(!Number.isFinite(v[k]))throw Error('유효한 수치를 입력하세요.');}const t=Date.parse(v.time);if(!Number.isFinite(t)||t>Date.now())throw Error('기준 측정 시각은 현재 또는 과거여야 합니다.');const record={...v,inputPower:currentChecklist().inputPower||'unknown',powerChecked:currentChecklist().checks?.power===true,id:crypto.randomUUID(),time:new Date(t).toISOString(),warm:v.warm==='true',synthetic:v.synthetic==='on'};if(commit({...state,records:[...state.records,record]})){render(); if(record.equipment===document.querySelector('#experiment-form [name=equipment]').value)document.querySelector('#experiment-baseline').value=record.id;msg(`저장 완료 · 기준 차이 ${fmt(offset(record))} ${record.unit}`);}});
formHandler('#action-form',v=>{if(!v.note.trim())throw Error('조치 내용을 입력하세요.');if(commit({...state,actions:[...state.actions,{...v,id:crypto.randomUUID(),time:new Date().toISOString()}]})){render();msg('조치를 기록했습니다. 이후 기준 측정으로 재확인하세요.');}});
formHandler('#experiment-form',v=>{const baseline=state.records.find(r=>r.id===v.baseline&&r.equipment===v.equipment);if(!baseline)throw Error('해당 장비의 기준 기록을 선택하세요.');const raw=Number(v.raw);if(!Number.isFinite(raw))throw Error('측정한 값을 확인하세요.');const now=Date.now(),seat=Number(v.equipment.slice(1));const pending=state.actions.filter(a=>a.equipment===v.equipment&&Date.parse(a.time)>=Date.parse(baseline.time));if(pending.length)throw Error('선택 기준 측정 이후 조치가 있습니다. 조치 후 기준 측정을 저장하고 선택하세요.');const newest=latest(state.records.filter(r=>r.equipment===v.equipment&&condition(r)===condition(baseline)));if(newest.id!==baseline.id)throw Error('같은 조건의 더 최근 기준 기록을 선택하세요.');const exp={id:crypto.randomUUID(),title:v.title.trim(),time:new Date(now).toISOString(),equipment:v.equipment,raw,baseline:structuredClone(baseline),pendingActions:structuredClone(pending),model:null,estimated:null,seatState:equipment.filter(e=>e.seat===seat).map(e=>({id:e.id,baseline:structuredClone(latest(state.records.filter(r=>r.equipment===e.id))||null),pendingActions:structuredClone(state.actions.filter(a=>{const b=latest(state.records.filter(r=>r.equipment===e.id));return a.equipment===e.id&&(!b||Date.parse(a.time)>=Date.parse(b.time));}))}))};if(!exp.title)throw Error('실험명을 입력하세요.');if(commit({...state,experiments:[...state.experiments,exp]})){renderExperiments();msg('측정한 값과 당시 장비 상태를 저장했습니다.');}});
$('#seat').onchange=render;$('#history-equipment').onchange=renderHistory;$('#series-select').onchange=renderHistory;$('#compare-select').onchange=renderCompare;$('#demo-type').onchange=renderDemo;$('#experiment-form [name=equipment]').onchange=renderExperimentOptions;
$('#demo').onclick=()=>{if(!confirm('현재 기록을 합성 시연 데이터로 교체할까요? 기존 기록은 삭제됩니다.'))return;if(commit(demoData())){render();msg(`합성 데이터 ${equipment.length*4}건과 조치 ${equipment.length}건을 불러왔습니다.`);}};
$('#reset').onclick=()=>{if(!confirm('이 브라우저의 WhyLab 기록을 모두 삭제할까요?'))return;if(commit(empty())){render();msg('초기화했습니다.');}};
function simplifyScreen(){
  workspace=createWorkspace({state:()=>state,seat:()=>Number($('#seat').value),device:()=>activeDevice,checklist:currentChecklist,examples:overviewExamples,
    select:id=>{if(id!==activeDevice){$('#seat').value=id.slice(1);activeDevice=id;clearMeasurement();render();}},
    limitChanged:renderNextActions,
    review:()=>{const seat=$('#seat').value,p=state.progress?.[seat];if(p?.recordId&&!p.reviewed)commit({...state,progress:{...state.progress,[seat]:{...p,reviewed:true}}});}
  });
}
document.querySelector('#seat').value=activeDevice.slice(1);simplifyScreen();$('#baseline-form [name=time]').value=localTime();render();workspace.start();
