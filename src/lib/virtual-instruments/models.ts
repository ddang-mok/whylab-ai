import { canonical } from "@/lib/i18n/canonical";
import {
  scopeInputPolicy,
  hasVerifiedEvidence,
} from "../knowledge/verification";
import { knowledgeForInstrument } from "../knowledge/registry";
/** Arbitrary teaching bounds, NOT manufacturer specifications. Hardware profiles remain unavailable. */
export const teachingProfile = {
  channels: 2,
  maxVoltageV: 12,
  maxCurrentA: 0.5,
  maxChannelPowerW: 3,
  maxTotalPowerW: 4,
  sourceResistanceOhm: 50,
  scopeInputOhm: scopeInputPolicy.inputResistanceOhm,
} as const;
export function hardwareReadiness(id: string) {
  const p = knowledgeForInstrument(id);
  return {
    available: false as const,
    missing: p?.facts
      .filter((f) => !hasVerifiedEvidence(f))
      .map((f) => f.labelKo) ?? [canonical("m1532")],
  };
}
export interface SupplyChannel {
  voltage: number;
  currentLimit: number;
  enabled: boolean;
  loadOhm: number;
}
export interface SupplyReading {
  voltage: number;
  current: number;
  power: number;
  state: "OFF" | "CV" | "CC";
}
export interface GeneratorChannel {
  shape: "sine" | "square";
  frequency: number;
  vpp: number;
  offset: number;
  enabled: boolean;
  loadReference: "high-z" | "50-ohm";
  loadOhm: number;
}
export interface Signal {
  shape: "sine" | "square";
  frequency: number;
  peak: number;
  offset: number;
}
export interface ScopeChannel {
  voltsDiv: number;
  timeDiv: number;
  verticalPosition: number;
  horizontalPosition: number;
  coupling: "DC" | "AC";
  actualProbe: 1 | 10;
  configuredProbe: 1 | 10;
}
export interface Trigger {
  source: 0 | 1;
  level: number;
  slope: "rising" | "falling";
}
function bounds(value: number, min: number, max: number, name: string) {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new RangeError(`${name}: ${min}–${max}`);
}
export function supplyReadings(
  channels: readonly SupplyChannel[],
): SupplyReading[] {
  if (channels.length !== 2) throw new RangeError(canonical("m1533"));
  const readings = channels.map((c) => {
    bounds(c.voltage, 0, 12, canonical("m0976"));
    bounds(c.currentLimit, 0, 0.5, canonical("m1534"));
    bounds(c.loadOhm, 1, 100000, canonical("m1535"));
    const current = c.enabled
      ? Math.min(c.voltage / c.loadOhm, c.currentLimit)
      : 0;
    const voltage = current * c.loadOhm;
    const power = voltage * current;
    if (power > 3 + 1e-12) throw new RangeError(canonical("m1536"));
    return {
      voltage,
      current,
      power,
      state: !c.enabled
        ? ("OFF" as const)
        : c.voltage / c.loadOhm > c.currentLimit
          ? ("CC" as const)
          : ("CV" as const),
    };
  });
  if (readings.reduce((sum, r) => sum + r.power, 0) > 4 + 1e-12)
    throw new RangeError(canonical("m1537"));
  return readings;
}
export type SignalSourceConfig = Omit<GeneratorChannel, "loadOhm">;
export function validateSource(c: SignalSourceConfig) {
  bounds(c.frequency, 10, 1000, canonical("m1538"));
  bounds(c.vpp, 0.1, 10, "Vpp");
  bounds(c.offset, -5, 5, canonical("m1539"));
  if (Math.abs(c.offset) + c.vpp / 2 > 5 + 1e-12)
    throw new RangeError(canonical("m1540"));
  if (
    !["sine", "square"].includes(c.shape) ||
    !["high-z", "50-ohm"].includes(c.loadReference)
  )
    throw new RangeError(canonical("m1541"));
}
/** Ideal Thevenin source, fixed 50 Ω teaching assumption; parallel scope resistive loading only. */
export function validateGenerator(c: GeneratorChannel) {
  validateSource(c);
  bounds(c.loadOhm, 100, 1e6, canonical("m1535"));
}
export function generatorSource(c: SignalSourceConfig): Signal {
  validateSource(c);
  const factor = c.loadReference === "50-ohm" ? 2 : 1;
  const enabled = c.enabled ? 1 : 0;
  return {
    shape: c.shape,
    frequency: c.frequency,
    peak: (c.vpp / 2) * factor * enabled,
    offset: c.offset * factor * enabled,
  } satisfies Signal;
}
export function generatorSignals(c: GeneratorChannel, actualProbe: 1 | 10) {
  validateGenerator(c);
  if (actualProbe !== 1 && actualProbe !== 10)
    throw new RangeError(canonical("m0974"));
  const source = generatorSource(c);
  const effectiveLoad =
    1 / (1 / c.loadOhm + 1 / (teachingProfile.scopeInputOhm * actualProbe));
  const ratio =
    effectiveLoad / (teachingProfile.sourceResistanceOhm + effectiveLoad);
  return {
    source,
    loaded: {
      ...source,
      peak: source.peak * ratio,
      offset: source.offset * ratio,
    },
    effectiveLoad,
  };
}
function validateSignal(s: Signal) {
  if (
    !Number.isFinite(s.frequency) ||
    s.frequency < 0 ||
    !Number.isFinite(s.peak) ||
    s.peak < 0 ||
    !Number.isFinite(s.offset) ||
    !["sine", "square"].includes(s.shape) ||
    (s.peak > 0 && s.frequency === 0)
  )
    throw new RangeError(canonical("m1542"));
}
export function signalAt(s: Signal, time: number) {
  validateSignal(s);
  if (!Number.isFinite(time)) throw new RangeError(canonical("m1543"));
  return (
    s.offset +
    s.peak *
      (s.shape === "sine"
        ? Math.sin(2 * Math.PI * s.frequency * time)
        : Math.sin(2 * Math.PI * s.frequency * time) >= 0
          ? 1
          : -1)
  );
}
export function signalMetrics(s: Signal) {
  validateSignal(s);
  const acRms = s.peak / (s.shape === "sine" ? Math.SQRT2 : 1);
  return {
    vpp: 2 * s.peak,
    vrms: Math.hypot(acRms, s.offset),
    mean: s.offset,
    acRms,
    frequency: s.peak > 0 ? s.frequency : null,
    period: s.peak > 0 ? 1 / s.frequency : null,
  };
}
export function measuredSignal(signal: Signal, c: ScopeChannel): Signal {
  validateScope(c);
  const ratio = c.configuredProbe / c.actualProbe;
  return {
    ...signal,
    peak: signal.peak * ratio,
    offset: c.coupling === "AC" ? 0 : signal.offset * ratio,
  };
}
export function validateScope(c: ScopeChannel) {
  bounds(c.voltsDiv, 0.1, 5, "V/div");
  bounds(c.timeDiv, 0.0001, 0.01, "s/div");
  bounds(c.verticalPosition, -4, 4, canonical("m1544"));
  bounds(c.horizontalPosition, -0.01, 0.01, canonical("m1545"));
  if (
    ![1, 10].includes(c.actualProbe) ||
    ![1, 10].includes(c.configuredProbe) ||
    !["AC", "DC"].includes(c.coupling)
  )
    throw new RangeError(canonical("m1546"));
}
export function triggerTime(s: Signal, trigger: Trigger): number | null {
  bounds(trigger.level, -10, 10, canonical("m1547"));
  if (
    (trigger.source !== 0 && trigger.source !== 1) ||
    !["rising", "falling"].includes(trigger.slope)
  )
    throw new RangeError(canonical("m1284"));
  if (s.peak === 0 || Math.abs(trigger.level - s.offset) >= s.peak) return null;
  if (s.shape === "square")
    return trigger.slope === "rising" ? 0 : 0.5 / s.frequency;
  const phase = Math.asin((trigger.level - s.offset) / s.peak) / (2 * Math.PI);
  return (
    (((trigger.slope === "rising" ? phase : 0.5 - phase) + 1) % 1) / s.frequency
  );
}
export function scopeView(
  generators: readonly GeneratorChannel[],
  settings: readonly ScopeChannel[],
  channel: 0 | 1,
  trigger: Trigger,
) {
  if (![0, 1].includes(channel)) throw new RangeError(canonical("m0849"));
  if (generators.length !== 2 || settings.length !== 2)
    throw new RangeError(canonical("m1548"));
  settings.forEach(validateScope);
  const signals = generators.map((g, i) =>
    generatorSignals(g, settings[i].actualProbe),
  );
  const acquired = signals.map((s, i) => measuredSignal(s.loaded, settings[i]));
  const crossing = triggerTime(acquired[trigger.source], trigger);
  const c = settings[channel];
  const points = Array.from(
    {
      length: 801,
    },
    (_, i) => {
      const x = i / 80 - 5;
      const time = (crossing ?? 0) + c.horizontalPosition + x * c.timeDiv;
      return {
        timeMs: x * c.timeDiv * 1000,
        input:
          signalAt(signals[channel].source, time) / c.voltsDiv +
          c.verticalPosition,
        output:
          signalAt(acquired[channel], time) / c.voltsDiv + c.verticalPosition,
      };
    },
  );
  return {
    points,
    metrics: signalMetrics(acquired[channel]),
    physical: signalMetrics(signals[channel].loaded),
    triggered: crossing !== null,
    center: points[400],
    probeMismatch: c.actualProbe !== c.configuredProbe,
  };
}
export type MeterMode = "DCV" | "ACV" | "DCI" | "ACI" | "RES";
export interface MeterSettings {
  mode: MeterMode;
  terminal: "VΩ" | "A" | "4W";
  range: "auto" | number;
  wires: 2 | 4;
  leadOhm: number;
  energized: boolean;
}
export function meterReading(
  signal: Signal,
  resistance: number,
  c: MeterSettings,
) {
  bounds(resistance, 1, 100000, canonical("m0978"));
  bounds(c.leadOhm, 0, 5, canonical("m1549"));
  if (
    !["DCV", "ACV", "DCI", "ACI", "RES"].includes(c.mode) ||
    !["VΩ", "A", "4W"].includes(c.terminal) ||
    ![2, 4].includes(c.wires)
  )
    throw new RangeError(canonical("m1550"));
  const unit = c.mode === "RES" ? "Ω" : c.mode.endsWith("I") ? "A" : "V";
  const terminal =
    c.mode === "RES" && c.wires === 4 ? "4W" : unit === "A" ? "A" : "VΩ";
  if (c.terminal !== terminal)
    return {
      value: null,
      raw: null,
      unit,
      warning: canonical("m1551"),
      range: null,
    };
  if (c.mode === "RES" && c.energized)
    return {
      value: null,
      raw: null,
      unit,
      warning: canonical("m1552"),
      range: null,
    };
  const m = signalMetrics(signal);
  const raw =
    c.mode === "DCV"
      ? m.mean
      : c.mode === "ACV"
        ? m.acRms
        : c.mode === "DCI"
          ? m.mean / resistance
          : c.mode === "ACI"
            ? m.acRms / resistance
            : resistance + (c.wires === 2 ? 2 * c.leadOhm : 0);
  const ranges =
    unit === "V"
      ? [1, 10, 100]
      : unit === "A"
        ? [0.001, 0.01, 0.1, 1]
        : [100, 1000, 10000, 100000];
  const range =
    c.range === "auto"
      ? (ranges.find((r) => r >= Math.abs(raw)) ?? ranges.at(-1)!)
      : c.range;
  if (!ranges.includes(range)) throw new RangeError(canonical("m1553"));
  if (Math.abs(raw) > range)
    return {
      value: null,
      raw,
      unit,
      warning: canonical("m1554"),
      range,
    };
  const resolution = range / 10000;
  return {
    value: Math.round(raw / resolution) * resolution,
    raw,
    unit,
    warning: null,
    range,
  };
}
export const defaultSupplies: SupplyChannel[] = [
  {
    voltage: 5,
    currentLimit: 0.05,
    enabled: true,
    loadOhm: 1000,
  },
  {
    voltage: 3,
    currentLimit: 0.02,
    enabled: false,
    loadOhm: 1000,
  },
];
export const defaultGenerators: GeneratorChannel[] = [
  {
    shape: "sine",
    frequency: 100,
    vpp: 2,
    offset: 1,
    enabled: true,
    loadReference: "high-z",
    loadOhm: 1000,
  },
  {
    shape: "square",
    frequency: 200,
    vpp: 1,
    offset: 0,
    enabled: true,
    loadReference: "high-z",
    loadOhm: 1000,
  },
];
export const defaultScope: ScopeChannel = {
  voltsDiv: 1,
  timeDiv: 0.001,
  verticalPosition: 0,
  horizontalPosition: 0,
  coupling: "DC",
  actualProbe: 1,
  configuredProbe: 1,
};
