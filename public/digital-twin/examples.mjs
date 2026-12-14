import {seatCount} from './core.mjs';
export function dashboardExamples(){
  const ends=Array.from({length:seatCount},(_,i)=>[1.2,8.3,15.6,2.1,4.5,6.2][i%6]);
  return ends.flatMap((end,i)=>['P','O','F','M'].flatMap(type=>[1.2,2.1,4.3,8.2,end].map((value,j)=>({id:`preview-${type}-${i}-${j}`,equipment:type+(i+1),reference:1,actual:1+value/1000*({P:0.7,O:1,F:1.1,M:0.5}[type]),unit:'V',protocol:'DC 1V 예시',source:'SYN-REF',settings:'DC / 같은 범위·연결',warm:true,temperature:23,inputPower:'220',synthetic:true,time:new Date(Date.now()-(4-j)*86400000).toISOString()}))));
}
