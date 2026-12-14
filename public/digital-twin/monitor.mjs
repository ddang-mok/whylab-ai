import {equipment,seatCount,offset,series,comparisonKey} from './core.mjs';
export const latest=rows=>rows.slice().sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0];
// Same priority and voltage-only tolerance rule as the existing action guide.
export function deviceState(id,records,actions,limit,now=Date.now()){
  const record=latest(records.filter(r=>r.equipment===id)),action=latest(actions.filter(a=>a.equipment===id));
  if(!record)return {key:'empty',label:'미측정',record:null};
  if(action&&Date.parse(action.time)>=Date.parse(record.time))return {key:'review',label:'작업 후 재측정',record};
  if(!record.warm)return {key:'review',label:'예열 확인',record};
  if(now-Date.parse(record.time)>86400000)return {key:'review',label:'최근 측정 필요',record};
  if(record.unit!=='V'||limit===null||!Number.isFinite(limit)||limit<0)return {key:'review',label:'허용 기준 확인',record};
  return {key:Math.abs(offset(record))>limit?'over':'within',label:Math.abs(offset(record))>limit?'기준 초과':'기준 이내',record};
}
export function candidates(records,actions,types,anchorByType,limit,now=Date.now()){
  if(limit===null||!Number.isFinite(limit)||limit<0||!types.length)return [];
  return Array.from({length:seatCount},(_,i)=>i+1).filter(seat=>types.every(type=>{
    const anchor=anchorByType[type],s=deviceState(type+seat,records,actions,limit,now),r=s.record;
    return anchor&&r&&s.key==='within'&&comparisonKey(r)===comparisonKey(anchor)&&series(records,r).filter(x=>now-Date.parse(x.time)<=86400000).length>=2;
  }));
}
export function inventory(records,actions,limit,now){return equipment.map(e=>({...e,...deviceState(e.id,records,actions,limit,now)}));}
export function matchingRows(records,anchor,{start='',end='',query=''}={}){
  if(!anchor)return [];
  const lower=start?Date.parse(start+'T00:00:00'):-Infinity,upper=end?Date.parse(end+'T23:59:59.999'):Infinity;
  return series(records,anchor).filter(r=>Date.parse(r.time)>=lower&&Date.parse(r.time)<=upper&&(!query||[r.equipment,r.protocol,r.source,r.settings].join(' ').toLowerCase().includes(query.toLowerCase())));
}
