const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=v=>Number(v.toFixed(3)).toString();
const latest=rows=>rows.slice().sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0];
import {comparisonKey,series,offset} from './core.mjs';
export function dashboardExamples(){
  const ends=[1.2,8.3,15.6,2.1,4.5];
  return ends.flatMap((end,i)=>['P','O','F','M'].flatMap(type=>[1.2,2.1,4.3,8.2,end].map((value,j)=>({id:`preview-${type}-${i}-${j}`,equipment:type+(i+1),reference:1,actual:1+value/1000*({P:0.7,O:1,F:1.1,M:0.5}[type]),unit:'V',protocol:'DC 1V 예시',source:'SYN-REF',settings:'DC / 같은 범위·연결',warm:true,temperature:23,inputPower:'220',synthetic:true,time:new Date(Date.now()-(4-j)*86400000).toISOString()}))));
}
export function drawDashboard({records,actions,seat,device,limit,preview}){
  const host=document.querySelector('#seat-map'),chart=document.querySelector('#overview-trend'),type=device[0];
  const anchor=latest(records.filter(r=>r.equipment===device))||latest(records.filter(r=>r.equipment[0]===type));
  const threshold=Number.isFinite(limit)&&limit>=0?limit:preview?0.01:null;
  const get=n=>anchor?latest(records.filter(r=>r.equipment===type+n&&comparisonKey(r)===comparisonKey(anchor))):null;
  const scale=r=>r?.unit==='V'?1000:1,unit=r=>r?.unit==='V'?'mV':r?.unit||'V';
  function status(r,n){
    if(!r)return ['unknown','기준 측정 필요'];
    const action=latest(actions.filter(a=>a.equipment===r.equipment));
    if(action&&Date.parse(action.time)>=Date.parse(r.time))return ['warn','작업 후 재측정'];
    if(!r.warm)return ['warn','예열 확인'];
    if(Date.now()-Date.parse(r.time)>86400000)return ['warn','최근 측정 필요'];
    if(r.unit!=='V'||threshold===null)return ['unknown','허용 기준 확인'];
    const value=Math.abs(offset(r)),basis=preview&&limit===null?'예시':'입력';return value>threshold?['bad',basis+' 기준 초과']:value>threshold*0.8?['warn','허용선 근처']:['good',basis+' 기준 이내'];
  }
  host.className='bench-grid';host.innerHTML=Array.from({length:6},(_,i)=>{
    const n=i+1,r=get(n),[tone,label]=status(r,n);return `<article class="bench-card ${tone} ${n===seat?'selected':''}"><button class="bench-seat" type="button" data-seat="${n}" aria-pressed="${n===seat}"><strong>${n}번 자리</strong><span>${n===seat?'선택됨':'자리 선택'}</span></button><div class="bench-devices">${['P','O','F','M'].map(t=>`<button type="button" data-dashboard-device="${t+n}" aria-label="${n}번 자리 ${t} 장비 선택" aria-pressed="${device===t+n}">${t+n}</button>`).join('')}</div><div class="desk-line"></div><div class="desk-chair"></div><strong class="bench-value">${r?(offset(r)>0?'+':'')+number(offset(r)*scale(r))+' '+unit(r):'—'}</strong><small>${esc(type+n)} 기준 차이 · ${label}</small></article>`;
  }).join('');
  document.querySelector('#board-data-label').textContent=preview?'보기 전용 합성 예시':records.some(r=>r.synthetic)?'저장 기록 · 합성 포함':'저장 기록';
  document.querySelector('#board-preview').textContent=preview?'내 기록 보기':'합성 예시 보기';
  const r=get(seat),s=r?series(records,r):[],[tone,label]=status(r,seat);
  const criterion=threshold!==null&&r?.unit==='V'?`${preview&&limit===null?'예시':'입력'} 허용 차이 ±${number(threshold*1000)} mV`:'허용 차이를 입력하면 기준선이 보여요.';
  document.querySelector('#board-conditions').textContent=anchor?`${esc(type)} 장비 · 기준 ${number(anchor.reference)} ${anchor.unit} · 같은 측정 조건끼리 비교 · ${criterion}`:'기준 신호를 측정하거나 합성 예시를 열어 보세요.';
  if(!s.length){chart.innerHTML=`<div class="trend-empty"><strong>${device} 측정 기록이 없어요.</strong><p>장비를 누르면 시간에 따른 변화가 여기에 보여요.</p></div>`;return;}
  const factor=scale(r),values=s.map(x=>offset(x)*factor),hasLimit=threshold!==null&&r.unit==='V',bound=hasLimit?threshold*factor:0;
  const min=Math.min(0,...values),max=Math.max(...values,bound,0),raw=(max-min)/4||1,magnitude=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].find(v=>v*magnitude>=raw)*magnitude,low=Math.floor(min/step)*step,high=Math.max(low+step,Math.ceil(max/step)*step);
  const x=i=>62+(s.length===1?0:(Date.parse(s[i].time)-Date.parse(s[0].time))/(Date.parse(s.at(-1).time)-Date.parse(s[0].time)||1))*610,y=v=>225-(v-low)/(high-low)*185;
  const ticks=Array.from({length:Math.round((high-low)/step)+1},(_,i)=>low+step*i);
  const guides=ticks.map(v=>`<line x1="62" x2="672" y1="${y(v)}" y2="${y(v)}" stroke="#3a4145" stroke-dasharray="3 5"/><text x="52" y="${y(v)+4}" text-anchor="end">${number(v)}</text>`).join('');
  const limits=hasLimit?[bound,-bound].filter(v=>v>=low&&v<=high).map(v=>`<line x1="62" x2="672" y1="${y(v)}" y2="${y(v)}" stroke="#8ebc8a" stroke-dasharray="6 4"/>`).join(''):'';
  const points=values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
  const dots=values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#80a6ff"><title>${esc(new Date(s[i].time).toLocaleString('ko-KR'))}: ${number(v)} ${unit(r)}</title></circle>`).join('');
  const dates=s.filter((_,i)=>i===0||i===s.length-1||s.length<=6).map(a=>{const i=s.indexOf(a);return `<text x="${x(i)}" y="252" text-anchor="middle">${new Date(a.time).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</text>`;}).join('');
  const delta=values.at(-1)-values[0];
  chart.innerHTML=`<div class="trend-title"><strong>${device} · 기준 차이 추적</strong><span class="trend-status ${tone}">${label}</span></div><p>${r.reference} ${esc(r.unit)} 기준 · 동일 조건 · ${r.synthetic?'합성 기록':'직접 측정'}</p><svg viewBox="0 0 710 280" role="img" aria-label="${device} 기준 차이 변화와 허용선"><text x="12" y="20">${unit(r)}</text>${guides}${limits}<polyline points="${points}" stroke="#80a6ff" stroke-width="2.5" fill="none"/>${dots}${dates}</svg><div class="trend-legend"><span>● 측정 차이</span>${hasLimit?'<span>┄ '+criterion+'</span>':''}</div><div class="trend-stats"><div><small>처음 차이</small><b>${number(values[0])} ${unit(r)}</b></div><div><small>최근 차이</small><b>${number(values.at(-1))} ${unit(r)}</b></div><div><small>시간에 따른 변화</small><b>${s.length>1?(delta>0?'+':'')+number(delta)+' '+unit(r):'추가 측정 필요'}</b></div></div><div class="trend-advice"><strong>다음 행동</strong><p>${tone==='bad'?'설정·연결 확인 → 작업 기록 → 같은 조건 재측정':tone==='good'?'입력 기준 이내예요. 실험 전 현재 조건이 같은지 확인하세요.':'예열·측정 조건을 확인하고 기준 신호를 다시 측정하세요.'}</p><a class="next-link" href="#action">작업 기록하기</a></div>`;
}
