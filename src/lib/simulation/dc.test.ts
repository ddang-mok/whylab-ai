import { expect, it } from "vitest";
import { simulateDC, sineSamples } from "./dc";
it("computes current and dissipated power in SI units", () => {
  const result = simulateDC({ voltageV: 5, resistanceOhm: 1000 });
  expect(result.currentA).toBe(0.005);
  expect(result.powerW).toBe(0.025);
  expect(simulateDC({ voltageV: 0, resistanceOhm: 1000 }).powerW).toBe(0);
  expect(() => simulateDC({ voltageV: 5, resistanceOhm: 0 })).toThrow();
});
it("represents 200 Hz and 2 V amplitude over a ten millisecond window", () => {
  const samples = sineSamples(2, 200);
  expect(samples[0].voltage).toBe(0);
  expect(samples.at(-1)?.time).toBe(10);
  expect(samples[30].voltage).toBeCloseTo(2);
  expect(samples[60].voltage).toBeCloseTo(0);
});

it("rejects overflowing power and invalid preview parameters", () => {
  expect(() => simulateDC({ voltageV: 1e200, resistanceOhm: 1 })).toThrow(
    RangeError,
  );
  expect(() => sineSamples(NaN, 200)).toThrow(RangeError);
  expect(() => sineSamples(2, 0)).toThrow(RangeError);
  expect(() => sineSamples(2, 2000)).toThrow(RangeError);
});
