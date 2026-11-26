import {it,expect} from 'vitest';
import {memoryRecord} from '../../../tests/fixtures/memory-records';
import {analyze,correctedValue,statistics} from '../memory/analysis';
import {recordSchema} from '../memory/model';

it('matches independent sample variance and standard error without rewriting raw values',()=>{
 const input=[.014,.016,.018,.02,.022];
 const s=statistics(input)!;
 expect(s.mean).toBeCloseTo(.018,14);
 expect(s.std).toBeCloseTo(Math.sqrt(.00001),14);
 expect(s.se).toBeCloseTo(Math.sqrt(.000002),14);
 expect(input).toEqual([.014,.016,.018,.02,.022]);
});
it('does not extrapolate a small SI signal using an absolute one-picovolt tolerance',()=>{
 const rows=Array.from({length:6},(_,i)=>memoryRecord(i,{raw:5.018e-15,reference:{...memoryRecord().reference,value:5e-15,uncertainty:1e-20}}));
 const e=analyze(rows,rows[0],'synthetic-demo');
 expect(e.canCorrect).toBe(true);
 expect(correctedValue(rows[0],e)).toBeCloseTo(5e-15,28);
 expect(correctedValue({...rows[0],raw:5.8e-15},e)).toBeNull();
});
it('one imprecise reference cannot hide disagreement among precise repeated references',()=>{
 const rows=Array.from({length:7},(_,i)=>memoryRecord(i,{raw:5+(i%2?.01:0),reference:{...memoryRecord().reference,uncertainty:i===6?.1:.000001}}));
 const e=analyze(rows,rows[0],'synthetic-demo');
 expect(e.state).toBe('recheck');
 expect(e.canCorrect).toBe(false);
 expect(e.stats?.n).toBe(7);
});
it('rejects nonzero stored values or positive uncertainties that underflow during SI conversion',()=>{
 const r=memoryRecord(0,{unit:'uV',raw:1e-320});
 expect(recordSchema.safeParse(r).success).toBe(false);
 const u=memoryRecord(0,{reference:{...memoryRecord().reference,unit:'uV',uncertainty:1e-320}});
 expect(recordSchema.safeParse(u).success).toBe(false);
});
