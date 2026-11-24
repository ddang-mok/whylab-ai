import { canonical } from "@/lib/i18n/canonical";
export interface Complex {
  re: number;
  im: number;
}
export function positive(value: number, name: string) {
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError(
      canonical("m0969", {
        p0: name,
      }),
    );
}
export function magnitude(z: Complex) {
  return Math.hypot(z.re, z.im);
}
export function multiply(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}
/** Series R, shunt C. Node input/output may have explicit resistive probe loading. */
export function rcTransfer(
  resistance: number,
  capacitance: number,
  frequency: number,
  sourceResistance = 0,
  inputResistance = Infinity,
  outputResistance = Infinity,
) {
  positive(resistance, "R");
  positive(capacitance, "C");
  if (!Number.isFinite(frequency) || frequency < 0)
    throw new RangeError(canonical("m0800"));
  if (!Number.isFinite(sourceResistance) || sourceResistance < 0)
    throw new RangeError(canonical("m0970"));
  for (const r of [inputResistance, outputResistance])
    if (r !== Infinity) positive(r, canonical("m0971"));
  const tau = resistance * capacitance;
  positive(tau, canonical("m0972"));
  const x = 2 * Math.PI * frequency * tau;
  const gin = 1 / inputResistance;
  const gout = 1 / outputResistance;
  const a =
    (1 + sourceResistance * gin) * (1 + resistance * gout) +
    sourceResistance * gout;
  const b =
    2 *
    Math.PI *
    frequency *
    capacitance *
    ((1 + sourceResistance * gin) * resistance + sourceResistance);
  const scale = Math.hypot(a, b);
  if (!Number.isFinite(scale) || !Number.isFinite(x))
    throw new RangeError(canonical("m0973"));
  const output: Complex = {
    re: a / scale / scale,
    im: -(b / scale) / scale,
  };
  const input = multiply(output, {
    re: 1 + resistance * gout,
    im: x,
  });
  return {
    tau,
    cutoff: 1 / (2 * Math.PI * tau),
    idealGain: 1 / Math.hypot(1, x),
    idealPhase: -Math.atan(x),
    input,
    output,
    gainFromInput: 1 / Math.hypot(1 + resistance * gout, x),
    phaseFromInput: -Math.atan2(x, 1 + resistance * gout),
  };
}
