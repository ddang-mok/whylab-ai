/** Ideal DC resistor only: no noise, thermal drift, or hardware-specific behavior. SI units. */
export function idealCurrent(voltageV: number, resistanceOhm: number): number {
  if (
    !Number.isFinite(voltageV) ||
    !Number.isFinite(resistanceOhm) ||
    resistanceOhm <= 0
  ) {
    throw new RangeError(
      "Finite voltage and positive finite resistance required",
    );
  }
  const current = voltageV / resistanceOhm;
  if (!Number.isFinite(current))
    throw new RangeError("Current exceeds numerical range");
  return current;
}
