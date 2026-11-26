import {it,expect} from 'vitest';
import {restoreMemoryReflection,memoryReflectionSchema} from './reflection';
it('preserves authored local reflection only for the exact record fingerprint, without inventing an answer',()=>{
 const id='10000000-0000-4000-8000-000000000001',hash='a'.repeat(64),blank=restoreMemoryReflection(null,id,hash);
 expect(blank.answers).toEqual(['','','','','','']);const saved={...blank,answers:['My authored observation','','','','',''],step:1};
 expect(restoreMemoryReflection(JSON.stringify(saved),id,hash)).toEqual(saved);
 expect(restoreMemoryReflection(JSON.stringify(saved),id,'b'.repeat(64)).answers).toEqual(['','','','','','']);
 expect(memoryReflectionSchema.safeParse({...saved,grade:100}).success).toBe(false);
});
