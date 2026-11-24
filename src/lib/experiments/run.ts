import { canonical } from "@/lib/i18n/canonical";
import {
  supplyReadings,
  defaultSupplies,
  meterReading,
  defaultScope,
  validateScope,
  triggerTime,
  type Signal,
} from "../virtual-instruments/models";
import { rcTransfer, magnitude } from "./circuits";
import { probeLoad } from "./loads";
import { experimentSource } from "./source";
import { acquire, type PhasedSignal } from "./acquisition";
import type { ExperimentConfig, ExperimentId } from "./types";
function bounded(v: number, min: number, max: number, name: string) {
  if (!Number.isFinite(v) || v < min || v > max)
    throw new RangeError(`${name}: ${min}–${max}`);
}
export function validateConfig(c: ExperimentConfig) {
  if (
    [c.enabled, c.scopeLoading, c.meter.energized].some(
      (v) => typeof v !== "boolean",
    )
  )
    throw new RangeError(canonical("m0975"));
  validateScope(c.scope);
  triggerTime(
    {
      shape: "sine",
      frequency: 100,
      peak: 1,
      offset: 0,
    },
    c.trigger,
  );
  bounded(c.voltage, 0, 12, canonical("m0976"));
  bounded(c.currentLimit, 0, 0.5, canonical("m0977"));
  experimentSource(c);
  meterReading(
    {
      shape: "sine",
      frequency: 0,
      peak: 0,
      offset: 0,
    },
    c.resistance,
    c.meter,
  );
  bounded(c.resistance, 100, 10000, canonical("m0978"));
  bounded(c.capacitance, 1e-8, 1e-5, canonical("m0979"));
  if (c.sourceResistance !== 0 && c.sourceResistance !== 50)
    throw new RangeError(canonical("m0980"));
}
export function runRC(c: ExperimentConfig) {
  validateConfig(c);
  const source = experimentSource(c);
  const load = probeLoad(c.scopeLoading, c.scope.actualProbe);
  const h = rcTransfer(
    c.resistance,
    c.capacitance,
    c.frequency,
    c.sourceResistance,
    load,
    load,
  );
  const dc = rcTransfer(
    c.resistance,
    c.capacitance,
    0,
    c.sourceResistance,
    load,
    load,
  );
  const input: PhasedSignal = {
    ...source,
    peak: source.peak * magnitude(h.input),
    offset: source.offset * dc.input.re,
    phase: Math.atan2(h.input.im, h.input.re),
  };
  const output: PhasedSignal = {
    ...source,
    peak: source.peak * magnitude(h.output),
    offset: source.offset * dc.output.re,
    phase: Math.atan2(h.output.im, h.output.re),
  };
  const acquisition = acquire(input, output, c.scope, c.trigger);
  return {
    kind: "rc" as const,
    theory: {
      tau: h.tau,
      cutoff: h.cutoff,
      gain: h.idealGain,
      phaseDeg: (h.idealPhase * 180) / Math.PI,
    },
    physical: {
      input,
      output,
      gain: h.gainFromInput,
      phaseDeg: (h.phaseFromInput * 180) / Math.PI,
      sourceToOutput: magnitude(h.output),
    },
    acquisition,
    observedGain:
      acquisition.inputMetrics.vpp > 0
        ? acquisition.outputMetrics.vpp / acquisition.inputMetrics.vpp
        : null,
    observedPhaseDeg:
      source.peak > 0 ? (h.phaseFromInput * 180) / Math.PI : null,
  };
}
export function runDC(c: ExperimentConfig) {
  validateConfig(c);
  const reading = supplyReadings([
    {
      voltage: c.voltage,
      currentLimit: c.currentLimit,
      enabled: c.enabled,
      loadOhm: c.resistance,
    },
    {
      ...defaultSupplies[1],
      enabled: false,
    },
  ])[0];
  const signal: Signal = {
    shape: "sine",
    frequency: 0,
    peak: 0,
    offset: reading.voltage,
  };
  const meter = meterReading(signal, c.resistance, {
    ...c.meter,
    energized: c.meter.energized || c.enabled,
  });
  return {
    kind: "dc" as const,
    theory: {
      voltage: c.voltage,
      current: c.voltage / c.resistance,
    },
    physical: reading,
    meter,
  };
}
export function runExperiment(id: ExperimentId, c: ExperimentConfig) {
  return id === "rc-low-pass" ? runRC(c) : runDC(c);
}
export function defaultConfig(): ExperimentConfig {
  return {
    resistance: 1000,
    capacitance: 1e-6,
    frequency: 100,
    vpp: 2,
    offset: 0,
    enabled: true,
    loadReference: "high-z",
    sourceResistance: 0,
    scopeLoading: false,
    voltage: 5,
    currentLimit: 0.05,
    scope: {
      ...defaultScope,
    },
    trigger: {
      source: 0,
      level: 0,
      slope: "rising",
    },
    meter: {
      mode: "DCV",
      terminal: "VΩ",
      range: "auto",
      wires: 2,
      leadOhm: 1,
      energized: false,
    },
  };
}
export function physicalKey(id: ExperimentId, c: ExperimentConfig) {
  return JSON.stringify(
    id === "rc-low-pass"
      ? [
          c.resistance,
          c.capacitance,
          c.frequency,
          c.vpp,
          c.offset,
          c.enabled,
          c.loadReference,
          c.sourceResistance,
          c.scopeLoading,
          c.scopeLoading ? c.scope.actualProbe : null,
        ]
      : [c.resistance, c.voltage, c.currentLimit, c.enabled],
  );
}
