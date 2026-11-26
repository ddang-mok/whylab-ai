import { z } from 'zod';
const text = z.string().max(2000),
  short = z.string().max(120),
  nullable = short.nullable();
const numeric = z.number().finite().min(-1e100).max(1e100);
export const units = {
  V: {
    family: 'voltage',
    factor: 1
  },
  mV: {
    family: 'voltage',
    factor: 1e-3
  },
  uV: {
    family: 'voltage',
    factor: 1e-6
  },
  A: {
    family: 'current',
    factor: 1
  },
  mA: {
    family: 'current',
    factor: 1e-3
  },
  uA: {
    family: 'current',
    factor: 1e-6
  },
  ohm: {
    family: 'resistance',
    factor: 1
  },
  kohm: {
    family: 'resistance',
    factor: 1e3
  },
  Mohm: {
    family: 'resistance',
    factor: 1e6
  },
  Hz: {
    family: 'frequency',
    factor: 1
  },
  kHz: {
    family: 'frequency',
    factor: 1e3
  }
} as const;
export const unitCodes = Object.keys(units) as [keyof typeof units, ...(keyof typeof units)[]];
export const unitSchema = z.enum(unitCodes);
export type Unit = z.infer<typeof unitSchema>;
export const categories = ['dc-power-supply', 'oscilloscope', 'digital-multimeter', 'function-generator'] as const;
export const profileSchema = z.object({
  id: z.string().uuid(),
  physicalId: short.trim().min(1),
  category: z.enum(categories),
  model: nullable,
  university: nullable,
  laboratory: nullable
}).strict();
export type InstrumentProfile = z.infer<typeof profileSchema>;
export const configurationSchema = z.object({
  function: z.enum(['DCV', 'ACV', 'DCI', 'ACI', 'RES', 'Vpp', 'frequency']),
  range: nullable,
  rangeSI: numeric.positive().nullable(),
  channel: nullable,
  probeAttenuation: numeric.positive().nullable(),
  coupling: z.enum(['AC', 'DC']).nullable(),
  inputImpedanceOhm: numeric.positive().nullable(),
  source: z.object({
    waveform: z.enum(['sine', 'square', 'other']).nullable(),
    frequencyHz: numeric.nullable(),
    vpp: numeric.nullable(),
    dcOffsetV: numeric.nullable(),
    resistanceOhm: numeric.nullable(),
    loadReference: z.enum(['high-z', '50-ohm']).nullable()
  }).strict()
}).strict();
export const referenceSchema = z.object({
  type: z.enum(['none', 'theory', 'characterized']),
  value: numeric.nullable(),
  unit: unitSchema,
  source: text,
  physicalId: nullable,
  independent: z.boolean(),
  uncertainty: numeric.positive().nullable(),
  method: text
}).strict().superRefine((r, ctx) => {
  if (r.type === 'none' && (r.value !== null || r.uncertainty !== null)) ctx.addIssue({
    code: 'custom',
    message: 'ABSENT_REFERENCE_HAS_VALUE'
  });
  if (r.type !== 'none' && (r.value === null || !r.source.trim())) ctx.addIssue({
    code: 'custom',
    message: 'REFERENCE_SOURCE_REQUIRED'
  });
});
export const recordSchema = z.object({
  version: z.literal(1),
  id: z.string().uuid(),
  timestamp: z.string().datetime(),
  timestampBasis: z.enum(['measurement', 'entry', 'unknown']).default('unknown'),
  localProfile: nullable,
  experiment: z.object({
    id: nullable,
    title: short,
    confirmedRevision: z.string().max(50000).nullable(),
    simulationId: nullable
  }).strict(),
  instrument: profileSchema,
  configuration: configurationSchema,
  environment: z.object({
    temperatureC: numeric.min(-273.15).max(1000).nullable(),
    humidityPercent: numeric.min(0).max(100).nullable(),
    warmUp: z.boolean().nullable(),
    conditionTag: nullable,
    notes: text
  }).strict(),
  origin: z.enum(['actual', 'simulation', 'prediction', 'synthetic', 'unknown']),
  raw: numeric,
  unit: unitSchema,
  reference: referenceSchema,
  notes: text
}).strict().superRefine((r, ctx) => {
  // Reject representational loss rather than silently turning evidence into zero.
  for (const [value, factor] of [[r.raw, units[r.unit].factor], [r.reference.value, units[r.reference.unit].factor], [r.reference.uncertainty, units[r.reference.unit].factor]] as const) {
    if (value !== null && value !== 0 && value * factor === 0) ctx.addIssue({code: 'custom', message: 'SI_CONVERSION_UNDERFLOW'});
  }
  const family = units[r.unit].family;
  if (r.reference.type !== 'none' && units[r.reference.unit].family !== family) ctx.addIssue({
    code: 'custom',
    message: 'INCOMPATIBLE_REFERENCE_UNIT'
  });
  const expected = {
    DCV: 'voltage',
    ACV: 'voltage',
    Vpp: 'voltage',
    DCI: 'current',
    ACI: 'current',
    RES: 'resistance',
    frequency: 'frequency'
  }[r.configuration.function];
  if (family !== expected) ctx.addIssue({
    code: 'custom',
    message: 'INCOMPATIBLE_FUNCTION_UNIT'
  });
  if (r.reference.type === 'characterized' && r.reference.independent && r.reference.physicalId === r.instrument.physicalId) ctx.addIssue({
    code: 'custom',
    message: 'SELF_REFERENCE'
  });
});
export type MeasurementRecord = z.infer<typeof recordSchema>;
export const memorySchema = z.object({
  version: z.literal(1),
  instruments: z.array(profileSchema).max(200),
  records: z.array(recordSchema).max(2000)
}).strict().superRefine((s, ctx) => {
  if (new Set(s.instruments.map(p => p.id)).size !== s.instruments.length || new Set(s.instruments.map(p => p.physicalId)).size !== s.instruments.length || new Set(s.records.map(p => p.id)).size !== s.records.length) ctx.addIssue({
    code: 'custom',
    message: 'DUPLICATE_IDENTITY'
  });
});
export type LabMemory = z.infer<typeof memorySchema>;
export const MEMORY_KEY = 'whylab.memory.v1';
export const emptyMemory = (): LabMemory => ({
  version: 1,
  instruments: [],
  records: []
});
export function decodeMemory(raw: string | null): {
  state: LabMemory;
  error: boolean;
  migrated: boolean;
} {
  if (raw === null) return {
    state: emptyMemory(),
    error: false,
    migrated: false
  };
  try {
    if (raw.length > 4000000) throw Error('PAYLOAD_TOO_LARGE');
    const d = JSON.parse(raw);
    // Only a field rename is migrated; provenance must already pass the complete record contract.
    if (d?.version === 0 && Array.isArray(d.measurements) && Array.isArray(d.instruments) && Object.keys(d).every(k => ['version', 'instruments', 'measurements'].includes(k))) return {
      state: memorySchema.parse({
        version: 1,
        instruments: d.instruments,
        records: d.measurements
      }),
      error: false,
      migrated: true
    };
    return {
      state: memorySchema.parse(d),
      error: false,
      migrated: false
    };
  } catch {
    return {
      state: emptyMemory(),
      error: true,
      migrated: false
    };
  }
  ;
}
export function appendRecord(state: LabMemory, input: unknown): LabMemory {
  const record = recordSchema.parse(input);
  if (!state.instruments.some(p => p.id === record.instrument.id && p.physicalId === record.instrument.physicalId)) throw Error('INSTRUMENT_NOT_REGISTERED');
  return memorySchema.parse({
    ...state,
    records: [record, ...state.records]
  });
}
export function exportMemory(state: LabMemory) {
  const raw = JSON.stringify(memorySchema.parse(state), null, 2);
  if (raw.length > 4000000) throw Error('PAYLOAD_TOO_LARGE');
  return raw;
}
export function importMemory(state: LabMemory, raw: string): LabMemory {
  const decoded = decodeMemory(raw);
  if (decoded.error) throw Error('INVALID_IMPORT');
  const merge = <T extends {
    id: string;
  },>(a: T[], b: T[]) => {
    const map = new Map(a.map(v => [v.id, v]));
    for (const v of b) {
      const old = map.get(v.id);
      if (old && JSON.stringify(old) !== JSON.stringify(v)) throw Error('CONFLICTING_IMMUTABLE_RECORD');
      map.set(v.id, v);
    }
    return [...map.values()];
  };
  return memorySchema.parse({
    version: 1,
    instruments: merge(state.instruments, decoded.state.instruments),
    records: merge(state.records, decoded.state.records)
  });
}
export function removeRecord(state: LabMemory, id: string): LabMemory {
  return memorySchema.parse({
    ...state,
    records: state.records.filter(r => r.id !== id)
  });
}
export function normalized(record: MeasurementRecord) {
  const r = recordSchema.parse(record);
  return {
    measured: r.raw * units[r.unit].factor,
    reference: r.reference.value === null ? null : r.reference.value * units[r.reference.unit].factor,
    uncertainty: r.reference.uncertainty === null ? null : r.reference.uncertainty * units[r.reference.unit].factor,
    family: units[r.unit].family
  };
}
export const unknownConfiguration = (): MeasurementRecord['configuration'] => ({
  function: 'DCV',
  range: null,
  rangeSI: null,
  channel: null,
  probeAttenuation: null,
  coupling: null,
  inputImpedanceOhm: null,
  source: {
    waveform: null,
    frequencyHz: null,
    vpp: null,
    dcOffsetV: null,
    resistanceOhm: null,
    loadReference: null
  }
});

export const unitLabel=(unit:Unit)=>({uV:'μV',uA:'μA',ohm:'Ω',kohm:'kΩ',Mohm:'MΩ'} as Partial<Record<Unit,string>>)[unit]??unit;
export const baseUnitLabel=(unit:Unit)=>({voltage:'V',current:'A',resistance:'Ω',frequency:'Hz'})[units[unit].family];
