import { describe, it, expect } from "vitest";
import {
  investigationCases,
  caseById,
  hypotheses,
  type InvestigationCase,
} from "./registry";
import {
  observeCase,
  referenceParameters,
  resolveParameters,
  evidenceSupports,
  applyTrial,
  type Trial,
} from "./model";
import {
  emptyInvestigation,
  decodeInvestigation,
  assessConclusion,
} from "./state";
const trial = (
  s: InvestigationCase,
  variable: string,
  value: Trial["value"],
): Trial => ({
  variable,
  value,
  hypothesis: s.expected,
  reason: "한 변수 비교 근거",
  date: "2026-11-23T00:00:00.000Z",
});
const field = (s: InvestigationCase, id: string, reference = false) =>
  observeCase(s, reference ? referenceParameters(s) : s.initial).fields.find(
    (f) => f.id === id,
  )!.value;
describe("causal troubleshooting model", () => {
  it("has eight distinct cases with no arbitrary readout offsets or stochastic noise", () => {
    expect(investigationCases).toHaveLength(8);
    expect(new Set(investigationCases.map((s) => s.id)).size).toBe(8);
    for (const s of investigationCases) {
      expect(s.hints).toHaveLength(3);
      expect(observeCase(s, s.initial)).toEqual(observeCase(s, s.initial));
      expect(hypotheses.map((h) => h.id)).toContain(s.expected);
    }
  });
  it("probe mismatch scales readings by ten while physical voltage and gain remain unchanged", () => {
    const s = caseById("case-01")!;
    expect(Number(field(s, "reading", true))).toBeCloseTo(
      10 * Number(field(s, "reading")),
      12,
    );
    expect(field(s, "physical", true)).toBe(field(s, "physical"));
    expect(Number(field(s, "gain", true))).toBeCloseTo(
      Number(field(s, "gain")),
      12,
    );
  });
  it("source reference reinterpretation doubles physical amplitude, never frequency", () => {
    const s = caseById("case-02")!;
    expect(Number(field(s, "reading"))).toBeCloseTo(
      2 * Number(field(s, "reading", true)),
      12,
    );
    expect(Number(field(s, "physical"))).toBeCloseTo(
      2 * Number(field(s, "physical", true)),
      12,
    );
    expect(field(s, "frequency")).toBe(field(s, "frequency", true));
  });
  it("scope axes change displayed height/window, not physical signal or full-period reading", () => {
    const a = caseById("case-03")!,
      b = caseById("case-04")!;
    expect(Number(field(a, "span"))).toBeCloseTo(
      10 * Number(field(a, "span", true)),
      12,
    );
    for (const s of [a, b]) {
      expect(field(s, "physical")).toBe(field(s, "physical", true));
      expect(field(s, "frequency")).toBe(field(s, "frequency", true));
      expect(field(s, "reading")).toBe(field(s, "reading", true));
    }
    expect(field(b, "periodDiv")).toBe(100);
    expect(field(b, "periodDiv", true)).toBe(10);
    expect(observeCase(a, a.initial).warning).toContain("잘립니다");
    expect(observeCase(a, referenceParameters(a)).warning).toBeNull();
  });
  it("trigger levels control detection without deleting the waveform", () => {
    const s = caseById("case-05")!;
    expect(field(s, "trigger")).toBe("미검출");
    expect(field(s, "trigger", true)).toBe("검출");
    expect(field(s, "physical")).toBe(field(s, "physical", true));
    expect(field(s, "reading")).toBe(field(s, "reading", true));
  });
  it("current limit causes real CC voltage and current changes consistent with Ohm's law", () => {
    const s = caseById("case-06")!;
    expect(field(s, "physical")).toBe(2);
    expect(field(s, "current")).toBe(2);
    expect(field(s, "state")).toBe("CC");
    expect(field(s, "physical", true)).toBe(5);
    expect(field(s, "state", true)).toBe("CV");
  });
  it("DC-excluded AC reading is zero, while wrong current terminals give missing information", () => {
    const s = caseById("case-07")!;
    expect(field(s, "physical")).toBe(5);
    expect(field(s, "reading")).toBe(0);
    expect(field(s, "reading", true)).toBe(5);
    const h = [trial(s, "mode", "DCI")];
    expect(
      observeCase(s, resolveParameters(s, h)).fields.find(
        (f) => f.id === "reading",
      )?.value,
    ).toBeNull();
    expect(evidenceSupports(s, h, true)).toBe(false);
  });
  it("fixed R/C tolerances enter the physical circuit before measurement, and resolve one at a time", () => {
    const s = caseById("case-08")!;
    const a = observeCase(s, s.initial);
    expect(a.config.resistance).toBe(1050);
    expect(a.config.capacitance).toBeCloseTo(1.1e-6, 16);
    expect(Number(field(s, "cutoff"))).toBeCloseTo(
      1 / (2 * Math.PI * 1050 * 1.1e-6),
      12,
    );
    expect(Number(field(s, "gain"))).toBeCloseTo(
      1 / Math.hypot(1, 2 * Math.PI * 100 * 1050 * 1.1e-6),
      12,
    );
    const h = [trial(s, "rPercent", 0), trial(s, "cPercent", 0)];
    expect(observeCase(s, resolveParameters(s, h)).fields).toEqual(
      observeCase(s, referenceParameters(s)).fields,
    );
    expect(applyTrial(s, s.initial, h[0]).cPercent).toBe(10);
  });
  it.each(investigationCases)(
    "requires actual information and numerical contrast for $id conclusions",
    (s) => {
      const variable = s.controls[0].id;
      const target = referenceParameters(s)[variable];
      const h = [trial(s, variable, target)];
      expect(evidenceSupports(s, h, true)).toBe(true);
      expect(assessConclusion(s, h, false, s.expected, "supports")).toBe(
        "insufficient",
      );
      expect(assessConclusion(s, [], true, s.expected, "supports")).toBe(
        "insufficient",
      );
      expect(assessConclusion(s, h, true, s.expected, "supports")).toBe(
        "supported",
      );
      expect(assessConclusion(s, h, true, "physical", "supports")).toBe(
        "revise",
      );
      expect(assessConclusion(s, h, true, s.expected, "inconclusive")).toBe(
        "revise",
      );
    },
  );
  it("rejects non-controlled or out-of-range changes and unchanged test values", () => {
    const s = caseById("case-01")!;
    expect(() => applyTrial(s, s.initial, trial(s, "probe", 1))).toThrow();
    expect(() => applyTrial(s, s.initial, trial(s, "probe", 20))).toThrow();
    expect(() =>
      applyTrial(s, s.initial, trial(s, "frequency", 200)),
    ).toThrow();
    expect(() => observeCase(s, { probe: 20 })).toThrow();
  });
});
describe("investigation record integrity", () => {
  it("restores original/revised reasoning and causal history while rejecting impossible outcomes", () => {
    const s = caseById("case-01")!;
    const d = emptyInvestigation();
    d.prediction = "1.69 Vpp";
    d.predictionReason = "공칭 RC 이론";
    d.step = 5;
    d.unlocked = 5;
    d.initialHypothesis = { id: "display", reason: "초기에는 화면을 의심했다" };
    d.workingHypothesis = s.expected;
    d.workingReason = "읽기 배율 변화";
    d.inspected = true;
    d.history = [trial(s, "probe", 10)];
    d.attempts = [
      {
        hypothesis: s.expected,
        reason: "읽기 배율 변화",
        evidence: "읽기만10배",
        conclusion: "보정 이유",
        verdict: "supports",
        trialCount: 1,
        inspected: true,
        outcome: "supported",
      },
    ];
    expect(decodeInvestigation(s, JSON.stringify(d))).toEqual(d);
    for (const raw of [
      null,
      "{",
      JSON.stringify({ ...d, version: 2 }),
      JSON.stringify({ ...d, history: [trial(s, "probe", 999)] }),
      JSON.stringify({ ...d, initialHypothesis: null }),
      JSON.stringify({
        ...d,
        attempts: [{ ...d.attempts[0], hypothesis: "physical" }],
      }),
    ])
      expect(decodeInvestigation(s, raw)).toEqual(emptyInvestigation());
  });
});
