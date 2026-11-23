import { describe, expect, it } from "vitest";
import { idealCurrent } from "./ohms-law";
describe("ideal DC model", () => {
  it("computes SI current and polarity deterministically", () => {
    expect(idealCurrent(5, 1000)).toBe(0.005);
    expect(idealCurrent(-5, 1000)).toBe(-0.005);
    expect(idealCurrent(0, 1000)).toBe(0);
  });
  it.each([0, -1, Infinity, NaN])("rejects invalid resistance %s", value => {
    expect(() => idealCurrent(5, value)).toThrow(RangeError);
  });
  it("rejects nonfinite voltage and overflow", () => {
    expect(() => idealCurrent(NaN, 1000)).toThrow(RangeError);
    expect(() => idealCurrent(Number.MAX_VALUE, Number.MIN_VALUE)).toThrow(RangeError);
  });
});
