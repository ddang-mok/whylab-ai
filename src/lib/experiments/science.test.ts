import { describe, it, expect } from "vitest";
import { rcTransfer, magnitude, type Complex } from "./circuits";
import { runRC, runDC, defaultConfig, physicalKey } from "./run";
import {
  emptyExperiment,
  decodeExperiment,
  canRun,
  experimentStorageKey,
} from "./storage";
describe("RC scientific validation", () => {
  it("has the exact cutoff, time constant, -3.0103 dB and -45 degree point", () => {
    const R = 1000,
      C = 1e-6,
      fc = 1 / (2 * Math.PI * R * C);
    const h = rcTransfer(R, C, fc);
    expect(h.tau).toBe(0.001);
    expect(h.cutoff).toBeCloseTo(159.15494309189535, 10);
    expect(h.idealGain).toBeCloseTo(1 / Math.SQRT2, 14);
    expect(20 * Math.log10(h.idealGain)).toBeCloseTo(-3.010299956639812, 12);
    expect(h.idealPhase).toBeCloseTo(-Math.PI / 4, 14);
  });
  it("matches DC/unity and high-frequency asymptotes without invented discrepancies", () => {
    expect(rcTransfer(1000, 1e-6, 0).idealGain).toBe(1);
    expect(rcTransfer(1000, 1e-6, 0).idealPhase).toBeCloseTo(0, 14);
    const high = rcTransfer(1000, 1e-6, 1e9);
    expect(high.idealGain * 2 * Math.PI * 1e9 * 0.001).toBeCloseTo(1, 10);
    expect(high.idealPhase).toBeCloseTo(-Math.PI / 2, 6);
    for (const f of [10, 100, 1000]) {
      const h = rcTransfer(1000, 1e-6, f);
      expect(magnitude(h.output)).toBeCloseTo(h.idealGain, 14);
      expect(h.gainFromInput).toBeCloseTo(h.idealGain, 14);
    }
  });
  it("satisfies independent complex KCL at both nodes with source and probe loading", () => {
    const R = 2200,
      C = 470e-9,
      f = 600,
      Rs = 50,
      Rin = 1e6,
      Rout = 1e6,
      w = 2 * Math.PI * f;
    const h = rcTransfer(R, C, f, Rs, Rin, Rout);
    const sub = (a: Complex, b: Complex) => ({
      re: a.re - b.re,
      im: a.im - b.im,
    });
    const scale = (a: Complex, k: number) => ({ re: a.re * k, im: a.im * k });
    const sourceCurrent = scale(sub({ re: 1, im: 0 }, h.input), 1 / Rs);
    const seriesCurrent = scale(sub(h.input, h.output), 1 / R);
    const inputResidual = sub(
      sub(sourceCurrent, seriesCurrent),
      scale(h.input, 1 / Rin),
    );
    const capacitorCurrent = {
      re: -w * C * h.output.im,
      im: w * C * h.output.re,
    };
    const outputResidual = sub(
      sub(seriesCurrent, scale(h.output, 1 / Rout)),
      capacitorCurrent,
    );
    expect(magnitude(inputResidual)).toBeLessThan(1e-14);
    expect(magnitude(outputResidual)).toBeLessThan(1e-14);
  });
  it("matches the independent resistive DC divider including both probe loads", () => {
    const parallel = 1 / (1 / 1e6 + 1 / (1000 + 1e6));
    const vin = parallel / (50 + parallel);
    const vout = (vin * 1e6) / (1000 + 1e6);
    const h = rcTransfer(1000, 1e-6, 0, 50, 1e6, 1e6);
    expect(h.input.re).toBeCloseTo(vin, 14);
    expect(h.output.re).toBeCloseTo(vout, 14);
  });
  it("keeps axes and trigger effects outside circuit and measurement values", () => {
    const c = defaultConfig(),
      a = runRC(c);
    for (const patch of [
      { voltsDiv: 2 },
      { timeDiv: 0.002 },
      { verticalPosition: 1 },
      { horizontalPosition: 0.001 },
    ]) {
      const b = runRC({ ...c, scope: { ...c.scope, ...patch } });
      expect(b.physical).toEqual(a.physical);
      expect(b.acquisition.outputMetrics).toEqual(a.acquisition.outputMetrics);
      expect(b.acquisition.points).not.toEqual(a.acquisition.points);
      expect(
        physicalKey("rc-low-pass", { ...c, scope: { ...c.scope, ...patch } }),
      ).toBe(physicalKey("rc-low-pass", c));
    }
    const b = runRC({
      ...c,
      trigger: { source: 1, level: 0, slope: "rising" },
    });
    expect(b.physical).toEqual(a.physical);
    expect(b.acquisition.center.output).toBeCloseTo(0, 12);
    expect(b.acquisition.center.input).toBeGreaterThan(0);
    expect(b.acquisition.points[399].output).toBeLessThan(0);
    expect(b.acquisition.points[401].output).toBeGreaterThan(0);
  });
  it("models loading and probe error causally, and never measures phase with output OFF", () => {
    const c = defaultConfig();
    const ideal = runRC(c);
    expect(ideal.observedGain).toBeCloseTo(ideal.theory.gain, 14);
    expect(ideal.observedPhaseDeg).toBeCloseTo(ideal.theory.phaseDeg, 12);
    const source = runRC({ ...c, sourceResistance: 50 });
    expect(source.physical.input.peak).toBeLessThan(ideal.physical.input.peak);
    expect(source.observedGain).toBeCloseTo(ideal.observedGain!, 14);
    const loaded = runRC({ ...c, sourceResistance: 50, scopeLoading: true });
    expect(loaded.physical.gain).toBeLessThan(ideal.physical.gain);
    const error = runRC({ ...c, scope: { ...c.scope, configuredProbe: 10 } });
    expect(error.physical).toEqual(ideal.physical);
    expect(error.acquisition.outputMetrics.vpp).toBeCloseTo(
      10 * ideal.acquisition.outputMetrics.vpp,
      12,
    );
    expect(error.observedGain).toBeCloseTo(ideal.observedGain!, 14);
    const off = runRC({ ...c, enabled: false });
    expect(off.observedGain).toBeNull();
    expect(off.observedPhaseDeg).toBeNull();
    expect(off.acquisition.outputMetrics.vrms).toBe(0);
    expect(off.acquisition.triggered).toBe(false);
  });
  it("rejects invalid components, source and display settings", () => {
    expect(() => rcTransfer(0, 1e-6, 100)).toThrow();
    expect(() => rcTransfer(1000, -1, 100)).toThrow();
    expect(() => rcTransfer(1000, 1e-6, NaN)).toThrow();
    const c = defaultConfig();
    for (const patch of [
      { resistance: 0 },
      { capacitance: Infinity },
      { frequency: 0 },
      { vpp: 10, offset: 1 },
    ])
      expect(() => runRC({ ...c, ...patch })).toThrow();
    expect(() => runRC({ ...c, scope: { ...c.scope, voltsDiv: 0 } })).toThrow();
  });
});
describe("DC scientific validation", () => {
  it("preserves V=IR in CV, CC and OFF and computes correct terminal readings", () => {
    const c = defaultConfig();
    const a = runDC(c);
    expect(a.physical).toMatchObject({
      voltage: 5,
      current: 0.005,
      state: "CV",
    });
    expect(a.meter.value).toBe(5);
    const cc = runDC({
      ...c,
      currentLimit: 0.002,
      meter: { ...c.meter, mode: "DCI", terminal: "A" },
    });
    expect(cc.physical).toMatchObject({
      voltage: 2,
      current: 0.002,
      state: "CC",
    });
    expect(cc.physical.voltage - cc.physical.current * c.resistance).toBe(0);
    expect(cc.meter.value).toBe(0.002);
    expect(cc.theory.current).toBe(0.005);
    expect(runDC({ ...c, enabled: false }).physical).toMatchObject({
      voltage: 0,
      current: 0,
      state: "OFF",
    });
  });
  it("blocks incorrect terminals and overrange without changing physical results", () => {
    const c = defaultConfig(),
      a = runDC(c);
    const bad = runDC({ ...c, meter: { ...c.meter, mode: "DCI" } });
    expect(bad.physical).toEqual(a.physical);
    expect(bad.meter.value).toBeNull();
    expect(bad.meter.warning).toContain("단자");
    expect(
      runDC({ ...c, meter: { ...c.meter, range: 1 } }).meter.warning,
    ).toContain("OL");
  });
});
describe("experiment progression and versioned resume", () => {
  it("requires explicit predictions and invalidates physical-condition changes only", () => {
    const c = defaultConfig(),
      s = emptyExperiment();
    expect(canRun("rc-low-pass", s)).toBe(false);
    s.prediction = { first: "0.8", second: "-30", reason: "RC 방정식" };
    s.predictionKey = physicalKey("rc-low-pass", c);
    expect(canRun("rc-low-pass", s)).toBe(true);
    expect(
      canRun("rc-low-pass", { ...s, config: { ...c, frequency: 200 } }),
    ).toBe(false);
    expect(
      canRun("rc-low-pass", {
        ...s,
        config: { ...c, scope: { ...c.scope, voltsDiv: 2 } },
      }),
    ).toBe(true);
  });
  it("resumes config, run snapshot, prediction, reflection without storing fabricated measurements", () => {
    const s = emptyExperiment();
    s.step = 4;
    s.prediction = { first: "5", second: "5", reason: "V/R" };
    s.runConfig = structuredClone(s.config);
    s.runPrediction = { ...s.prediction };
    s.runDate = "2026-11-23T00:00:00.000Z";
    expect(decodeExperiment("dc-ohms-law", JSON.stringify(s))).toEqual(s);
    expect(experimentStorageKey("rc-low-pass")).not.toBe(
      experimentStorageKey("dc-ohms-law"),
    );
    for (const raw of [
      null,
      "{",
      JSON.stringify({ ...s, version: 2 }),
      JSON.stringify({ ...s, runConfig: null }),
      JSON.stringify({ ...s, config: { ...s.config, resistance: 0 } }),
    ])
      expect(decodeExperiment("dc-ohms-law", raw)).toEqual(emptyExperiment());
  });
});
