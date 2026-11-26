import { normalized, recordSchema, type MeasurementRecord } from './model';
export const evidenceStates = ['insufficient', 'comparison', 'provisional', 'supported', 'recheck'] as const;
export type EvidenceState = typeof evidenceStates[number];
/** Stable one-pass sample statistics. SE assumes independent repeated observations; not a calibration uncertainty. */
export function statistics(values: readonly number[]) {
  if (!values.length) return null;
  if (!values.every(Number.isFinite)) throw Error('NONFINITE_DATA');
  const offset = values[0],
    deltas = values.map(x => x - offset);
  if (!deltas.every(Number.isFinite)) throw Error('NUMERICAL_OVERFLOW');
  const scale = Math.max(...deltas.map(Math.abs)) || 1;
  let n = 0,
    meanDelta = 0,
    m2 = 0,
    min = Infinity,
    max = -Infinity;
  for (const x of values) {
    const shifted = (x - offset) / scale;
    n++;
    const delta = shifted - meanDelta;
    meanDelta += delta / n;
    m2 += delta * (shifted - meanDelta);
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  const mean = offset + meanDelta * scale;
  const std = n > 1 ? Math.sqrt(Math.max(0, m2 / (n - 1))) * scale : null,
    se = std === null ? null : std / Math.sqrt(n);
  if (![mean, min, max, std ?? 0, se ?? 0].every(Number.isFinite)) throw Error('NUMERICAL_OVERFLOW');
  if (n > 1 && min !== max && std === 0) throw Error('NUMERICAL_UNDERFLOW');
  return {
    n,
    mean,
    std,
    se,
    min,
    max
  };
}
function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b),
    mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
export function comparableKey(r: MeasurementRecord) {
  const v = recordSchema.parse(r);
  return JSON.stringify([v.origin, v.instrument.id, v.instrument.physicalId, v.instrument.category, v.configuration, normalized(v).family, v.environment.temperatureC, v.environment.humidityPercent, v.environment.warmUp, v.environment.conditionTag, v.reference.type, v.reference.source, v.reference.physicalId, v.reference.method, v.reference.independent]);
}
export function referenceEligible(r: MeasurementRecord, mode: 'actual' | 'synthetic-demo' = 'actual') {
  recordSchema.parse(r);
  const ac = !['ACV', 'ACI', 'Vpp'].includes(r.configuration.function) || r.configuration.source.frequencyHz !== null && r.configuration.source.frequencyHz > 0 && r.configuration.source.waveform !== null;
  return ac && r.timestampBasis === 'measurement' && r.origin === (mode === 'actual' ? 'actual' : 'synthetic') && r.reference.type === 'characterized' && r.reference.independent && r.reference.uncertainty !== null && !!r.reference.source.trim() && !!r.reference.method.trim() && !!r.configuration.range?.trim() && !!r.environment.conditionTag?.trim() && r.environment.warmUp === true && (r.instrument.category !== 'oscilloscope' || !!r.configuration.channel && r.configuration.probeAttenuation !== null && r.configuration.coupling !== null && r.configuration.inputImpedanceOhm !== null);
}
export function comparison(record: MeasurementRecord) {
  const v = normalized(record);
  return v.reference === null ? null : {
    difference: v.measured - v.reference,
    kind: record.reference.type === 'theory' ? 'circuit-deviation' : referenceEligible(record) ? 'indication-difference' : 'reference-difference',
    family: v.family
  };
}
export function linearFit(points: readonly {
  x: number;
  y: number;
}[]) {
  if (points.length < 3) return null;
  const mx = statistics(points.map(p => p.x))!.mean,
    my = statistics(points.map(p => p.y))!.mean;
  let xx = 0,
    xy = 0;
  for (const p of points) {
    xx += (p.x - mx) ** 2;
    xy += (p.x - mx) * (p.y - my);
  }
  if (!(xx > 0) || !Number.isFinite(xx) || !Number.isFinite(xy)) return null;
  const gain = xy / xx,
    offset = my - gain * mx;
  if (!(gain > 0) || ![gain, offset].every(Number.isFinite)) return null;
  const residuals = points.map(p => p.y - (my + gain * (p.x - mx))),
    residual = statistics(residuals)!;
  return {
    gain,
    offset,
    residual,
    residuals,
    xx
  };
}
export function analyze(records: readonly MeasurementRecord[], selected: MeasurementRecord, mode: 'actual' | 'synthetic-demo' = 'actual') {
  const parsed = records.map(r => recordSchema.parse(r));
  recordSchema.parse(selected);
  const key = comparableKey(selected),
    comparable = parsed.filter(r => comparableKey(r) === key),
    all = comparable.filter(r => referenceEligible(r, mode));
  const latest = all.length ? Math.max(...all.map(r => Date.parse(r.timestamp))) : Date.parse(selected.timestamp);
  const rows = all.filter(r => latest - Date.parse(r.timestamp) <= 30 * 86400000);
  const values = rows.map(r => ({
      ...normalized(r),
      record: r
    })),
    errors = values.map(v => v.measured - v.reference!);
  const stats = statistics(errors),
    levels = new Map<number, number>();
  for (const v of values) levels.set(v.reference!, (levels.get(v.reference!) ?? 0) + 1);
  const minReference = values.length ? Math.min(...values.map(v => v.reference!)) : null,
    maxReference = values.length ? Math.max(...values.map(v => v.reference!)) : null;
  const maxU = values.length ? Math.max(...values.map(v => v.uncertainty!)) : 0;
  const knownEnvironment = rows.length > 0 && rows.every(r => r.environment.temperatureC !== null);
  const coverage = selected.configuration.rangeSI && minReference !== null && maxReference !== null ? (maxReference - minReference) / selected.configuration.rangeSI : 0;
  const candidate = levels.size >= 3 && [...levels.values()].every(n => n >= 3) && coverage >= 0.2 ? linearFit(values.map(v => ({
    x: v.reference!,
    y: v.measured
  }))) : null;
  const residuals = candidate?.residuals ?? errors;
  const center = residuals.length ? median(residuals) : 0,
    mad = residuals.length ? median(residuals.map(x => Math.abs(x - center))) : 0;
  const outliers = residuals.map((x, i) => Math.abs(x - center) > Math.max(6 * 1.4826 * mad, 3 * maxU, 1e-12) ? rows[i].id : null).filter((x): x is string => x !== null);
  // Each reference retains its own stated uncertainty; a large U must not mask
  // disagreement in more precise observations. This screen is conservative, not a full uncertainty budget.
  const individuallyConsistent = residuals.every((x, i) => Math.abs(x - center) <= Math.max(3 * values[i].uncertainty!, 32 * Number.EPSILON * Math.max(Math.abs(values[i].measured), Math.abs(values[i].reference!))));
  const stable = individuallyConsistent && !!stats && stats.n >= 3 && !outliers.length && (candidate ? candidate.residual.std !== null && candidate.residual.std <= 3 * maxU : levels.size === 1 && stats.std !== null && stats.std <= 3 * maxU);
  let state: EvidenceState = stats && stats.n >= 3 ? 'provisional' : comparison(selected) ? 'comparison' : 'insufficient';
  if (stats && stats.n >= 3 && (!stable || outliers.length)) state = 'recheck';
  if (stable && knownEnvironment && (levels.size === 1 && stats!.n >= 6 || !!candidate)) state = 'supported';
  const linear = state === 'supported' && candidate ? {
    gain: candidate.gain,
    offset: candidate.offset,
    residualStd: candidate.residual.std!
  } : null;
  const fixed = stable && levels.size === 1 ? {
    bias: stats!.mean,
    correction: -stats!.mean
  } : null;
  // Drift screening only at a single, fixed reference level with repeated observations on >=3 days.
  const dayCounts = new Map<string, number>();
  for (const r of all) {
    const d = r.timestamp.slice(0, 10);
    dayCounts.set(d, (dayCounts.get(d) ?? 0) + 1);
  }
  let trend: null | {
    slopePerDay: number;
    days: number;
    recheck: boolean;
  } = null;
  if (all.length >= 6 && dayCounts.size >= 3 && [...dayCounts.values()].every(n => n >= 2) && new Set(all.map(r => normalized(r).reference)).size === 1) {
    const first = Math.min(...all.map(r => Date.parse(r.timestamp))),
      points = all.map(r => ({
        x: (Date.parse(r.timestamp) - first) / 86400000,
        y: normalized(r).measured - normalized(r).reference!
      }));
    // Ordinary centered slope permits negative/zero slope; gain-fit positivity is inappropriate here.
    const mx = statistics(points.map(p => p.x))!.mean,
      my = statistics(points.map(p => p.y))!.mean;
    const xx = points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
    const slope = xx > 0 ? points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / xx : 0;
    const residual = points.reduce((s, p) => s + (p.y - my - slope * (p.x - mx)) ** 2, 0),
      slopeSE = Math.sqrt(residual / (points.length - 2) / xx);
    const duration = Math.max(...points.map(p => p.x)),
      uncertainty = Math.max(...all.map(r => normalized(r).uncertainty!));
    trend = {
      slopePerDay: slope,
      days: duration,
      recheck: Math.abs(slope) > 3 * slopeSE && Math.abs(slope * duration) > 3 * uncertainty
    };
    if (trend.recheck) state = 'recheck';
  }
  return {
    mode,
    state,
    groupKey: key,
    totalComparable: comparable.length,
    excluded: parsed.length - rows.length,
    eligibleIds: rows.map(r => r.id),
    stats,
    fixed,
    linear,
    minReference,
    maxReference,
    coverage,
    outliers,
    trend,
    canCorrect: state === 'supported',
    timeWindow: rows.length ? [Math.min(...rows.map(r => Date.parse(r.timestamp))), latest] as const : null,
    rawRange: values.length ? [Math.min(...values.map(v => v.measured)), Math.max(...values.map(v => v.measured))] as const : null
  };
}
export function correctedValue(record: MeasurementRecord, estimate: ReturnType<typeof analyze>) {
  if (!estimate.canCorrect || estimate.groupKey !== comparableKey(record) || !referenceEligible(record, estimate.mode) || !estimate.rawRange || !estimate.timeWindow) return null;
  const when = Date.parse(record.timestamp);
  if (when < estimate.timeWindow[0] || when > estimate.timeWindow[1]) return null;
  const v = normalized(record),
    tol = 32 * Number.EPSILON * Math.max(Math.abs(v.measured), Math.abs(v.reference ?? 0), ...estimate.rawRange.map(Math.abs), Math.abs(estimate.minReference ?? 0), Math.abs(estimate.maxReference ?? 0));
  if (v.measured < estimate.rawRange[0] - tol || v.measured > estimate.rawRange[1] + tol) return null;
  if (v.reference === null || v.reference < estimate.minReference! - tol || v.reference > estimate.maxReference! + tol) return null;
  if (estimate.linear) {
    const result = (v.measured - estimate.linear.offset) / estimate.linear.gain;
    return Number.isFinite(result) && result >= estimate.minReference! - tol && result <= estimate.maxReference! + tol ? result : null;
  }
  return estimate.fixed ? v.measured + estimate.fixed.correction : null;
}
