import { describe, it, expect } from "vitest";
import {
  safetyLessons,
  safetyWarning,
  gradeSafetyAnswer,
  safetyCompletion,
} from "./safety";
describe("electrical safety course", () => {
  it("has six ordered revision-specific lessons with valid scenarios and unique quiz options", () => {
    expect(safetyLessons.map((x) => x.id)).toEqual([
      "110v-r2",
      "220v-r2",
      "comparison-r2",
      "grounding-r2",
      "protection-r2",
      "prelab-r2",
    ]);
    for (const l of safetyLessons) {
      expect(l.scenario.length).toBeGreaterThan(40);
      expect(l.visual.length).toBeGreaterThan(10);
      expect(l.concepts.length).toBeGreaterThanOrEqual(3);
      expect(l.explanation.length).toBeGreaterThan(40);
      expect(new Set(l.options).size).toBe(l.options.length);
      expect(l.answer).toBeGreaterThanOrEqual(0);
      expect(l.answer).toBeLessThan(l.options.length);
    }
  });
  it.each(safetyLessons)("grades $title and rejects invalid responses", (l) => {
    l.options.forEach((_, i) =>
      expect(gradeSafetyAnswer(l, i)).toBe(i === l.answer),
    );
    for (const invalid of [-1, NaN, Infinity, 0.5, 99])
      expect(gradeSafetyAnswer(l, invalid)).toBe(false);
  });
  it("does not turn prior revision checks or duplicate IDs into new completion", () => {
    expect(
      safetyCompletion(["110v", "220v", "grounding", "protection", "prelab"]),
    ).toBe(0);
    expect(
      safetyCompletion([safetyLessons[0].id, safetyLessons[0].id, "unknown"]),
    ).toBe(1);
    expect(safetyCompletion(safetyLessons.map((x) => x.id))).toBe(6);
  });
  it("covers essential limitations and grounding misconceptions", () => {
    expect(safetyWarning).toContain(
      "실제 장비 안전 확인·자격·실험 허가가 아닙니다",
    );
    expect(safetyWarning).toContain("콘센트 재배선");
    expect(safetyWarning).toContain("보호 접지 우회");
    expect(safetyWarning).toContain("고전압 실습 절차는 제공하지 않습니다");
    expect(safetyLessons[0].content).toContain("RMS");
    expect(safetyLessons[0].content).toContain(
      "안전한 전압으로 여기면 안 됩니다",
    );
    expect(safetyLessons[2].content).toContain(
      "모든 장비가 두 전압을 지원하지는 않습니다",
    );
    expect(safetyLessons[3].content).toContain("PE의 대체물이 아닙니다");
    expect(safetyLessons[3].content).toContain(
      "N도 안전하게 만질 수 있다고 보장되지 않습니다",
    );
    expect(safetyLessons[5].content).toContain("전기 에너지가 남을 수");
  });
});
