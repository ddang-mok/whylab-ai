import { canonical } from "@/lib/i18n/canonical";
import type { SimulationInput, SimulationResult } from "../domain";
import { idealCurrent } from "./ohms-law";
export function simulateDC(input: SimulationInput): SimulationResult {
  const currentA = idealCurrent(input.voltageV, input.resistanceOhm);
  const powerW = input.voltageV * currentA;
  if (!Number.isFinite(powerW))
    throw new RangeError("Power exceeds numerical range");
  return {
    currentA,
    powerW,
    assumptions: [canonical("m1489")],
  };
}
export function sineSamples(amplitude: number, frequencyHz: number) {
  // Ten milliseconds, sampled uniformly; voltage in V and frequency in Hz.
  if (
    !Number.isFinite(amplitude) ||
    amplitude < 0 ||
    !Number.isFinite(frequencyHz) ||
    frequencyHz <= 0 ||
    frequencyHz > 1000
  )
    throw new RangeError(
      "Preview requires finite nonnegative amplitude and 0 < frequency <= 1000 Hz",
    );
  return Array.from(
    {
      length: 241,
    },
    (_, i) => ({
      time: i / 24,
      voltage: amplitude * Math.sin((2 * Math.PI * frequencyHz * i) / 24000),
    }),
  );
}
