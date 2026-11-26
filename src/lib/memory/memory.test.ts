import { it, expect } from 'vitest';
import { memoryRecord, memoryProfile } from '../../../tests/fixtures/memory-records';
import { recordSchema, normalized, emptyMemory, appendRecord, importMemory, exportMemory, decodeMemory, removeRecord } from './model';
import { statistics, analyze, correctedValue, comparison, linearFit } from './analysis';
it('saves immutable separately identified records and roundtrips export, migration and deletion without inventing context', () => {
  const empty = {
      ...emptyMemory(),
      instruments: [memoryProfile()]
    },
    r = memoryRecord(),
    state = appendRecord(empty, r);
  expect(empty.records).toEqual([]);
  expect(state.records[0]).toEqual(r);
  expect(importMemory(empty, exportMemory(state))).toEqual(state);
  expect(importMemory(state, exportMemory(state))).toEqual(state);
  expect(removeRecord(state, r.id).records).toEqual([]);
  expect(decodeMemory(JSON.stringify({
    version: 0,
    instruments: state.instruments,
    measurements: state.records
  }))).toMatchObject({
    state,
    error: false,
    migrated: true
  });
  expect(decodeMemory('{')).toMatchObject({
    error: true,
    migrated: false
  });
  expect(decodeMemory(null).state.records).toEqual([]);
  expect(() => importMemory(state, exportMemory({
    ...state,
    records: [{
      ...r,
      raw: 99
    }]
  }))).toThrow('CONFLICTING_IMMUTABLE_RECORD');
});
it('normalizes compatible units and rejects incompatible functions/references and nonfinite values', () => {
  const r = memoryRecord(0, {
    raw: 5018,
    unit: 'mV'
  });
  expect(normalized(r).measured).toBeCloseTo(5.018, 12);
  expect(normalized(r).reference).toBe(5);
  for (const invalid of [{
    ...r,
    raw: NaN
  }, {
    ...r,
    unit: 'A'
  }, {
    ...r,
    reference: {
      ...r.reference,
      unit: 'ohm'
    }
  }, {
    ...r,
    reference: {
      ...r.reference,
      physicalId: r.instrument.physicalId
    }
  }]) expect(recordSchema.safeParse(invalid).success).toBe(false);
  expect(() => statistics([Infinity])).toThrow();
  expect(statistics([])).toBeNull();
  expect(statistics([1])).toMatchObject({
    std: null,
    se: null
  });
  expect(statistics([1e12 + 1, 1e12 + 2, 1e12 + 3])).toMatchObject({
    mean: 1e12 + 2,
    std: 1
  });
});
it('excludes simulated/theory/uncharacterized data and synthetic fixtures from actual-instrument correction', () => {
  const data = Array.from({
    length: 6
  }, (_, i) => memoryRecord(i));
  expect(analyze(data, data[0]).canCorrect).toBe(false);
  expect(analyze(data, data[0], 'synthetic-demo').canCorrect).toBe(true);
  for (const origin of ['simulation', 'prediction', 'unknown'] as const) {
    const rows = data.map(r => ({
      ...r,
      origin
    }));
    expect(analyze(rows, rows[0]).canCorrect).toBe(false);
  }
  const theory = data.map(r => ({
    ...r,
    origin: 'actual' as const,
    reference: {
      ...r.reference,
      type: 'theory' as const
    }
  }));
  expect(analyze(theory, theory[0]).state).toBe('comparison');
  expect(analyze(theory, theory[0]).fixed).toBeNull();
  expect(comparison(theory[0])?.kind).toBe('circuit-deviation');
});
it('computes indication error, fixed bias and optional correction without replacing raw readings', () => {
  const rows = Array.from({
    length: 6
  }, (_, i) => memoryRecord(i));
  const before = JSON.stringify(rows);
  const e = analyze(rows, rows[0], 'synthetic-demo');
  expect(e.state).toBe('supported');
  expect(e.stats?.mean).toBeCloseTo(0.018, 12);
  expect(e.fixed?.correction).toBeCloseTo(-0.018, 12);
  expect(correctedValue(rows[0], e)).toBeCloseTo(5, 12);
  expect(JSON.stringify(rows)).toBe(before);
  expect(analyze(rows.slice(0, 2), rows[0], 'synthetic-demo').canCorrect).toBe(false);
  expect(analyze(rows.slice(0, 3), rows[0], 'synthetic-demo').state).toBe('provisional');
  expect(analyze(rows.map(r => ({
    ...r,
    environment: {
      ...r.environment,
      temperatureC: null
    }
  })), {
    ...rows[0],
    environment: {
      ...rows[0].environment,
      temperatureC: null
    }
  }, 'synthetic-demo').canCorrect).toBe(false);
  expect(correctedValue(memoryRecord(99, {
    raw: 50
  }), e)).toBeNull();
});
it.each(['physical', 'function', 'range', 'channel', 'probe', 'temperature', 'reference'] as const)('does not pool incompatible %s records', kind => {
  const base = memoryRecord(),
    other = memoryRecord(1);
  if (kind === 'physical') other.instrument = memoryProfile('10000000-0000-4000-8000-000000000002');
  if (kind === 'function') other.configuration = {
    ...other.configuration,
    function: 'ACV'
  };
  if (kind === 'range') other.configuration = {
    ...other.configuration,
    range: '100 V'
  };
  if (kind === 'channel') other.configuration = {
    ...other.configuration,
    channel: 'CH2'
  };
  if (kind === 'probe') other.configuration = {
    ...other.configuration,
    probeAttenuation: 10
  };
  if (kind === 'temperature') other.environment = {
    ...other.environment,
    temperatureC: 21
  };
  if (kind === 'reference') other.reference = {
    ...other.reference,
    source: 'Different characterized source'
  };
  expect(analyze([base, other], base, 'synthetic-demo').stats?.n).toBe(1);
});
it('fits only sufficiently repeated distinct levels with coverage/residual support, and never extrapolates', () => {
  const rows = [1, 5, 9].flatMap((x, j) => Array.from({
    length: 3
  }, (_, i) => memoryRecord(j * 3 + i, {
    raw: 1.002 * x + 0.01,
    reference: {
      ...memoryRecord().reference,
      value: x
    }
  })));
  const e = analyze(rows, rows[0], 'synthetic-demo');
  expect(e.linear?.gain).toBeCloseTo(1.002, 12);
  expect(e.linear?.offset).toBeCloseTo(0.01, 12);
  expect(correctedValue(rows[0], e)).toBeCloseTo(1, 12);
  expect(e.fixed).toBeNull();
  expect(linearFit([{
    x: 1,
    y: 2
  }, {
    x: 1,
    y: 2
  }, {
    x: 1,
    y: 2
  }])).toBeNull();
  expect(analyze(rows.filter((_, i) => i % 3 === 0), rows[0], 'synthetic-demo').linear).toBeNull();
  const outside = memoryRecord(90, {
    raw: 10.03,
    reference: {
      ...rows[0].reference,
      value: 10
    }
  });
  expect(correctedValue(outside, e)).toBeNull();
});
it('flags outliers/stability and repeated time trend without removing points or certifying drift', () => {
  const rows = Array.from({
    length: 6
  }, (_, i) => memoryRecord(i));
  rows[5].raw = 5.2;
  const e = analyze(rows, rows[0], 'synthetic-demo');
  expect(e.state).toBe('recheck');
  expect(e.outliers).toContain(rows[5].id);
  expect(e.stats?.n).toBe(6);
  expect(e.canCorrect).toBe(false);
  const trend = [0, 1, 2].flatMap(d => Array.from({
    length: 2
  }, (_, i) => memoryRecord(d * 2 + i, {
    timestamp: `2026-11-${String(18 + d).padStart(2, '0')}T12:00:00.000Z`,
    raw: 5 + 0.02 * d
  })));
  const t = analyze(trend, trend[0], 'synthetic-demo');
  expect(t.trend?.slopePerDay).toBeCloseTo(0.02, 12);
  expect(t.trend?.recheck).toBe(true);
  expect(t.state).toBe('recheck');
});
it('keeps small-scale spread representable and refuses time extrapolation', () => {
  const stats = statistics([1e-200, 2e-200, 3e-200]);
  expect(stats?.std).toBeGreaterThan(0);
  expect(stats!.std! / 1e-200).toBeCloseTo(1, 12);
  const rows = Array.from({
      length: 6
    }, (_, i) => memoryRecord(i)),
    e = analyze(rows, rows[0], 'synthetic-demo');
  expect(correctedValue(memoryRecord(99, {
    timestamp: '2026-12-20T12:00:00.000Z'
  }), e)).toBeNull();
});
it('does not substitute record entry time for known measurement time in correction evidence', () => {
  const rows = Array.from({
    length: 6
  }, (_, i) => memoryRecord(i, {
    timestampBasis: 'entry'
  }));
  expect(analyze(rows, rows[0], 'synthetic-demo').canCorrect).toBe(false);
  expect(analyze(rows, rows[0], 'synthetic-demo').eligibleIds).toEqual([]);
});
