"use client";

import { MEMORY_REFLECTION_PREFIX } from '@/lib/memory/reflection';
import { useEffect, useState, useRef } from 'react';
import { MEMORY_KEY, decodeMemory, exportMemory, memorySchema, emptyMemory, type LabMemory } from '@/lib/memory/model';
export function useLabMemory() {
  const expectedRaw=useRef<string|null>(null);
  const [conflict,setConflict]=useState(false);
  const [state, setState] = useState<LabMemory>(emptyMemory),
    [ready, setReady] = useState(false),
    [blocked, setBlocked] = useState(false),
    [error, setError] = useState(false);
  useEffect(() => {
    try {
      const raw=localStorage.getItem(MEMORY_KEY);expectedRaw.current=raw;const d = decodeMemory(raw);
      setState(d.state);
      setBlocked(d.error);
      setError(d.error);
    } catch {
      setBlocked(true);
      setError(true);
    }
    setReady(true);
  }, []);
  const save = (next: LabMemory) => {
    try {
      if (blocked) throw Error('RECOVERY_REQUIRED');
      const valid = memorySchema.parse(next),
        old = localStorage.getItem(MEMORY_KEY);
      if(old!==expectedRaw.current){const current=decodeMemory(old);if(current.error)setBlocked(true);else {setState(current.state);expectedRaw.current=old;}setConflict(true);throw Error('CONCURRENT_UPDATE');}
      if (old) {
        const d = decodeMemory(old);
        if (d.error) throw Error('RECOVERY_REQUIRED');
        if (d.migrated) localStorage.setItem(MEMORY_KEY + '.backup.v0', old);
      }
      const serialized=exportMemory(valid);localStorage.setItem(MEMORY_KEY, serialized);expectedRaw.current=serialized;setConflict(false);
      setState(valid);
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  };
  const recover = () => {
    try {
      const old = localStorage.getItem(MEMORY_KEY);
      if (old !== null) localStorage.setItem(MEMORY_KEY + '.recovery', old);
      localStorage.removeItem(MEMORY_KEY);expectedRaw.current=null;setConflict(false);
      setState(emptyMemory());
      setBlocked(false);
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  };
  const wipe=()=>{try{const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));for(const key of keys)if(key&&(key===MEMORY_KEY||key.startsWith(MEMORY_KEY+'.')||key.startsWith(MEMORY_REFLECTION_PREFIX)))localStorage.removeItem(key);expectedRaw.current=null;setConflict(false);setState(emptyMemory());setBlocked(false);setError(false);return true}catch{setError(true);return false}};
  return {
    conflict,
    wipe,
    state,
    save,
    ready,
    blocked,
    error,
    recover
  };
}
