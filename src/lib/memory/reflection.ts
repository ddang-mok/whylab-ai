import { z } from 'zod';
export const MEMORY_REFLECTION_PREFIX = 'whylab.memory.reflection.v1.';
export const memoryReflectionSchema = z.object({
  version: z.literal(1),
  recordId: z.string().uuid(),
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
  answers: z.array(z.string().max(2000)).length(6),
  step: z.number().int().min(0).max(5)
}).strict();
export function restoreMemoryReflection(raw: string | null, id: string, fingerprint: string) {
  try {
    const value = memoryReflectionSchema.parse(JSON.parse(raw ?? 'null'));
    if (value.recordId !== id || value.fingerprint !== fingerprint) throw Error();
    return value;
  } catch {
    return {
      version: 1 as const,
      recordId: id,
      fingerprint,
      answers: Array.from({
        length: 6
      }, () => ''),
      step: 0
    };
  }
}
