import { unknownConfiguration, type MeasurementRecord, type InstrumentProfile } from '../../src/lib/memory/model';
/** Synthetic QA fixtures only. Not actual user history or executed physical measurements. */
export const memoryProfile = (id = '10000000-0000-4000-8000-000000000001'): InstrumentProfile => ({
  id,
  physicalId: `synthetic-DMM-${id}`,
  category: 'digital-multimeter',
  model: null,
  university: null,
  laboratory: null
});
export const memoryRecord = (index = 0, patch: Partial<MeasurementRecord> = {}): MeasurementRecord => ({
  version: 1,
  id: `20000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
  timestamp: '2026-11-20T12:00:00.000Z',
  timestampBasis: 'measurement',
  localProfile: null,
  experiment: {
    id: 'synthetic-case',
    title: 'Synthetic metrology fixture — not physical observations',
    confirmedRevision: null,
    simulationId: null
  },
  instrument: memoryProfile(),
  configuration: {
    ...unknownConfiguration(),
    range: '10 V',
    rangeSI: 10
  },
  environment: {
    temperatureC: 20,
    humidityPercent: null,
    warmUp: true,
    conditionTag: 'Synthetic documented stable bench conditions',
    notes: 'Synthetic test fixture only'
  },
  origin: 'synthetic',
  raw: 5.018,
  unit: 'V',
  reference: {
    type: 'characterized',
    value: 5,
    unit: 'V',
    source: 'Synthetic independently characterized reference',
    physicalId: 'synthetic-reference',
    independent: true,
    uncertainty: 0.002,
    method: 'Synthetic standard uncertainty for unit testing, not a real certificate'
  },
  notes: 'Synthetic test fixture, never seed as real user history',
  ...patch
});
