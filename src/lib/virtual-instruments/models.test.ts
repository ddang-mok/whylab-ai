import { describe, it, expect } from "vitest";
import {
  supplyReadings,
  generatorSignals,
  signalMetrics,
  signalAt,
  scopeView,
  measuredSignal,
  meterReading,
  triggerTime,
  defaultSupplies,
  defaultGenerators,
  defaultScope,
  hardwareReadiness,
  teachingProfile,
  type Signal,
  type MeterSettings,
} from "./models";
const signal: Signal = { shape: "sine", frequency: 100, peak: 2, offset: 1 };
const trigger = { source: 0 as const, level: 0.5, slope: "rising" as const };
describe("teaching profile and DC supply", () => {
  it("keeps unverified hardware unavailable, including per-channel/aggregate profile", () => {
    expect(hardwareReadiness("dc-power-supply")).toMatchObject({
      available: false,
    });
    expect(hardwareReadiness("dc-power-supply").missing).toHaveLength(8);
    expect(teachingProfile.scopeInputOhm).toBe(1e6);
  });
  it("computes OFF, CV and CC from loads and limits without changing setpoints", () => {
    const a = supplyReadings(defaultSupplies);
    expect(a[0]).toMatchObject({ voltage: 5, current: 0.005, state: "CV" });
    expect(a[1].state).toBe("OFF");
    const limited = { ...defaultSupplies[0], loadOhm: 10, currentLimit: 0.02 };
    const b = supplyReadings([limited, defaultSupplies[1]])[0];
    expect(b).toMatchObject({ voltage: 0.2, current: 0.02, state: "CC" });
    expect(limited.voltage).toBe(5);
    expect(
      supplyReadings([{ ...limited, enabled: false }, defaultSupplies[1]])[0]
        .power,
    ).toBe(0);
  });
  it("rejects per-channel parameter/power and shared instrument power violations", () => {
    expect(() =>
      supplyReadings([
        { ...defaultSupplies[0], voltage: 13 },
        defaultSupplies[1],
      ]),
    ).toThrow(RangeError);
    expect(() =>
      supplyReadings([
        { ...defaultSupplies[0], loadOhm: 0 },
        defaultSupplies[1],
      ]),
    ).toThrow();
    expect(() =>
      supplyReadings([
        { voltage: 12, currentLimit: 0.5, loadOhm: 24, enabled: true },
        defaultSupplies[1],
      ]),
    ).toThrow("채널 전력");
    const high = { voltage: 12, currentLimit: 0.5, loadOhm: 48, enabled: true };
    expect(() => supplyReadings([high, high])).toThrow("총 전력");
    expect(() =>
      supplyReadings([
        { ...defaultSupplies[0], voltage: NaN },
        defaultSupplies[1],
      ]),
    ).toThrow();
  });
});
describe("signal source and impedance", () => {
  it("calculates sine/square RMS, mean, Vpp, frequency and period analytically", () => {
    const m = signalMetrics(signal);
    expect(m.vpp).toBe(4);
    expect(m.vrms).toBeCloseTo(Math.sqrt(3));
    expect(m.mean).toBe(1);
    expect(m.period).toBe(0.01);
    expect(signalMetrics({ ...signal, shape: "square" }).acRms).toBe(2);
    expect(signalAt(signal, 0.0025)).toBeCloseTo(3);
    expect(signalMetrics({ ...signal, peak: 0 }).frequency).toBeNull();
    expect(() => signalMetrics({ ...signal, peak: NaN })).toThrow();
  });
  it("separates load-reference reinterpretation, physical source impedance and fixed scope input", () => {
    const g = defaultGenerators[0];
    const a = generatorSignals(g, 1);
    const b = generatorSignals({ ...g, loadReference: "50-ohm" }, 1);
    expect(b.loaded.peak).toBeCloseTo(2 * a.loaded.peak);
    expect(a.effectiveLoad).toBeCloseTo(1 / (1 / 1000 + 1 / 1e6));
    const small = generatorSignals({ ...g, loadOhm: 100 }, 1);
    expect(small.loaded.peak).toBeLessThan(a.loaded.peak);
    expect(generatorSignals(g, 10).loaded.peak).toBeGreaterThan(a.loaded.peak);
    expect(generatorSignals({ ...g, enabled: false }, 1).loaded).toMatchObject({
      peak: 0,
      offset: 0,
    });
  });
  it("validates frequency, amplitude plus offset, loads and waveform constraints", () => {
    for (const g of [
      { ...defaultGenerators[0], frequency: 0 },
      { ...defaultGenerators[0], vpp: 10, offset: 1 },
      { ...defaultGenerators[0], offset: NaN },
      { ...defaultGenerators[0], loadOhm: 0 },
    ])
      expect(() => generatorSignals(g, 1)).toThrow(RangeError);
  });
});
describe("scope acquisition vs display", () => {
  const settings = [{ ...defaultScope }, { ...defaultScope }];
  it("changes display axes/positions without changing physical or measurement metrics", () => {
    const a = scopeView(defaultGenerators, settings, 0, trigger);
    for (const patch of [
      { voltsDiv: 2 },
      { timeDiv: 0.002 },
      { verticalPosition: 1 },
      { horizontalPosition: 0.001 },
    ]) {
      const b = scopeView(
        defaultGenerators,
        [{ ...defaultScope, ...patch }, defaultScope],
        0,
        trigger,
      );
      expect(b.metrics).toEqual(a.metrics);
      expect(b.physical).toEqual(a.physical);
      expect(b.points).not.toEqual(a.points);
    }
  });
  it("detects trigger level, slope and source, and reports missing crossings", () => {
    expect(triggerTime(signal, trigger)).not.toBe(
      triggerTime(signal, { ...trigger, slope: "falling" }),
    );
    expect(triggerTime(signal, { ...trigger, level: 10 })).toBeNull();
    const a = scopeView(defaultGenerators, settings, 0, trigger);
    const b = scopeView(defaultGenerators, settings, 0, {
      ...trigger,
      source: 1,
      level: 0,
    });
    expect(a.points).not.toEqual(b.points);
    expect(
      scopeView(defaultGenerators, settings, 1, trigger).metrics.frequency,
    ).toBe(200);
  });
  it("models AC DC removal and probe-mismatch error separately from physical voltage", () => {
    expect(
      measuredSignal(signal, { ...defaultScope, coupling: "AC" }).offset,
    ).toBe(0);
    expect(
      measuredSignal(signal, { ...defaultScope, actualProbe: 10 }).peak,
    ).toBe(0.2);
    expect(
      measuredSignal(signal, {
        ...defaultScope,
        actualProbe: 10,
        configuredProbe: 10,
      }).peak,
    ).toBe(2);
    const a = scopeView(
      defaultGenerators,
      [{ ...defaultScope, configuredProbe: 10 }, defaultScope],
      0,
      trigger,
    );
    const b = scopeView(defaultGenerators, settings, 0, trigger);
    expect(a.physical).toEqual(b.physical);
    expect(a.metrics.vpp).toBeCloseTo(b.metrics.vpp * 10);
    expect(a.probeMismatch).toBe(true);
    expect(() =>
      scopeView(
        defaultGenerators,
        [{ ...defaultScope, voltsDiv: 0 }, defaultScope],
        0,
        trigger,
      ),
    ).toThrow();
  });
});
describe("DMM reading model and virtual terminal safety", () => {
  const meter: MeterSettings = {
    mode: "DCV",
    terminal: "VΩ",
    range: "auto",
    wires: 2,
    leadOhm: 1,
    energized: false,
  };
  it("distinguishes five functions with SI units and DC-excluded AC RMS", () => {
    expect(meterReading(signal, 1000, meter).value).toBe(1);
    expect(
      meterReading(signal, 1000, { ...meter, mode: "ACV" }).raw,
    ).toBeCloseTo(Math.SQRT2);
    expect(
      meterReading(signal, 1000, { ...meter, mode: "DCI", terminal: "A" }),
    ).toMatchObject({ raw: 0.001, unit: "A" });
    expect(
      meterReading(signal, 1000, { ...meter, mode: "ACI", terminal: "A" }).raw,
    ).toBeCloseTo(Math.SQRT2 / 1000);
    expect(meterReading(signal, 1000, { ...meter, mode: "RES" }).value).toBe(
      1002,
    );
  });
  it("blocks wrong terminals, live-resistance conditions and overrange, with deterministic quantization", () => {
    expect(meterReading(signal, 1000, { ...meter, mode: "DCI" })).toMatchObject(
      { value: null, warning: expect.stringContaining("불일치") },
    );
    expect(
      meterReading(signal, 1000, { ...meter, mode: "RES", energized: true })
        .warning,
    ).toContain("에너지");
    expect(
      meterReading({ ...signal, offset: 2 }, 1000, { ...meter, range: 1 })
        .warning,
    ).toContain("OL");
    expect(
      meterReading({ ...signal, offset: 0.12345 }, 1000, { ...meter, range: 1 })
        .value,
    ).toBeCloseTo(0.1235);
    expect(
      meterReading({ ...signal, offset: 0.12345 }, 1000, {
        ...meter,
        range: 100,
      }).value,
    ).toBeCloseTo(0.12);
  });
  it("explains lead resistance in two-wire vs ideal four-wire and validates all ranges", () => {
    expect(
      meterReading(signal, 1000, { ...meter, mode: "RES", leadOhm: 3 }).value,
    ).toBe(1006);
    expect(
      meterReading(signal, 1000, {
        ...meter,
        mode: "RES",
        wires: 4,
        terminal: "4W",
        leadOhm: 3,
      }).value,
    ).toBe(1000);
    expect(
      meterReading(signal, 1000, { ...meter, mode: "RES", wires: 4 }).value,
    ).toBeNull();
    expect(() => meterReading(signal, 1000, { ...meter, range: 7 })).toThrow();
    expect(() =>
      meterReading(signal, 1000, { ...meter, leadOhm: -1 }),
    ).toThrow();
  });
});
