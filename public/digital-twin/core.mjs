export const DEFAULT_LAYOUT=Object.freeze({rows:2,columns:3});
export const LAYOUT_KEY='whylab-room-layout-v1';
export function normalizeLayout(value){
  const rows=Number(value?.rows),columns=Number(value?.columns);
  return Number.isInteger(rows)&&Number.isInteger(columns)&&rows>=1&&rows<=4&&columns>=1&&columns<=4?{rows,columns}:{...DEFAULT_LAYOUT};
}
export function buildEquipment(value){
  const {rows,columns}=normalizeLayout(value);
  return Array.from({length:rows*columns},(_,i)=>['P','O','F','M'].map(type=>({id:type+(i+1),type,seat:i+1}))).flat();
}
function readLayout(){try{return normalizeLayout(JSON.parse(globalThis.localStorage?.getItem(LAYOUT_KEY)||'null'));}catch{return {...DEFAULT_LAYOUT};}}
export const layout=readLayout();
export const seatCount=layout.rows*layout.columns;
export const equipment=buildEquipment(layout);
export const names={P:'Power Supply',O:'Oscilloscope',F:'Function Generator',M:'Multimeter'};
export const offset=r=>r.actual-r.reference;
export const condition=r=>JSON.stringify([r.protocol.trim(),r.source.trim(),r.settings.trim(),r.unit,r.warm,r.temperature,Boolean(r.synthetic),r.inputPower||'unknown']);
export const seriesKey=r=>JSON.stringify([r.equipment,condition(r),r.reference]);
export const comparisonKey=r=>JSON.stringify([r.equipment[0],condition(r),r.reference]);
export function series(rows,r){return rows.filter(x=>seriesKey(x)===seriesKey(r)).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));}
export function drift(rows,r){const s=series(rows,r);if(s.length<2)return null;const first=s[0],last=s.at(-1);const hours=(Date.parse(last.time)-Date.parse(first.time))/3600000;return hours>0?{change:offset(last)-offset(first),perHour:(offset(last)-offset(first))/hours,hours}:null;}
export function actionComparison(records,actions,action){
  const time=Date.parse(action.time),rows=records.filter(r=>r.equipment===action.equipment).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
  const next=actions.filter(a=>a.equipment===action.equipment&&Date.parse(a.time)>time).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time))[0];
  const before=rows.filter(r=>Date.parse(r.time)<time).at(-1)||null;
  const after=rows.find(r=>Date.parse(r.time)>time&&(!next||Date.parse(r.time)<Date.parse(next.time)))||null;
  const comparable=!!before&&!!after&&seriesKey(before)===seriesKey(after);
  return {before,after,comparable,reduction:comparable?Math.abs(offset(before))-Math.abs(offset(after)):null};
}
export function demoData(now=Date.now()){
  const records=[],actions=[];
  for(const e of equipment){
    const factor={P:1,O:-0.65,F:1.4,M:-0.35}[e.type];
    const initial=((e.seat-3.5)*0.012+0.04)*factor;
    for(let t=0;t<4;t++){
      const after=t>=2;const time=new Date(now-(4-t)*3600000).toISOString();
      records.push({id:`demo-${e.id}-${t}`,equipment:e.id,protocol:`${e.type}-DC-1V`,source:'SYN-REF-01',settings:'DC / 1 V / 고정 범위 / 동일 연결',reference:1,actual:1+(after?(e.seat-3.5)*0.001*factor:initial+t*0.002*factor),time,unit:'V',warm:after,temperature:23,synthetic:true,phase:after?'after':'before'});
      if(t===1)actions.push({id:`demo-action-${e.id}`,equipment:e.id,time:new Date(Date.parse(time)+1800000).toISOString(),kind:'예열·조건 맞춤',note:'합성 시연: 예열, 연결 및 설정 재확인',synthetic:true});
    }
  }
  return {records,actions,experiments:[],models:[]};
}
