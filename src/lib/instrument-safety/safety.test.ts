import { describe, it, expect } from "vitest";
import { evaluateSafety, gradeScenario } from "./rules";
import { safetyModules, allScenarios } from "./modules";
import { emptyTrainingState, decodeTrainingState } from "./storage";
import { prelabChecklist } from "./checklist";
import { knowledgeForInstrument } from "../knowledge/registry";
describe("deterministic safety warnings", () => {
  it("does not clear missing evidence, empty observations or unknown states", () => {
    expect(evaluateSafety({ "short-circuit": "absent" }).outcome).toBe(
      "additional-information",
    );
    expect(evaluateSafety({}, false).outcome).toBe("additional-information");
    expect(evaluateSafety({ "rating-unknown": "unknown" }, false).outcome).toBe(
      "additional-information",
    );
    expect(evaluateSafety({ "short-circuit": "absent" }, false).outcome).toBe(
      "no-modeled-warning",
    );
  });
  it("retains all messages and applies instructor > hazard > missing information precedence", () => {
    const a = evaluateSafety({
      "short-circuit": "present",
      "pe-bypass": "present",
      "rating-unknown": "unknown",
    });
    expect(a.outcome).toBe("instructor-review");
    expect(a.messages.join(" ")).toContain("낮은 저항");
    expect(a.messages.join(" ")).toContain(
      "보호 접지 우회는 허용되지 않습니다",
    );
    expect(evaluateSafety({ "polarity-error": "present" }).outcome).toBe(
      "potential-hazard",
    );
    expect(
      evaluateSafety({ "short-circuit": "absent" }, false, true).outcome,
    ).toBe("instructor-review");
  });
  it.each([
    "damaged-equipment",
    "external-output-voltage",
    "resistance-energized",
    "pe-bypass",
  ] as const)("requires instructor review for %s", (factor) => {
    expect(evaluateSafety({ [factor]: "present" }, false).outcome).toBe(
      "instructor-review",
    );
  });
  it("never interprets seven understanding responses as device clearance", () => {
    const s = emptyTrainingState();
    for (const c of prelabChecklist) s.checklist[c.id] = "understood";
    const result = evaluateSafety(
      { "rating-unknown": "unknown" },
      true,
      Object.values(s.checklist).some((x) => x === "uncertain"),
    );
    expect(result.outcome).toBe("additional-information");
    expect(result.messages.at(-1)).toContain(
      "실제 장비의 안전 검증이나 실험 허가가 아닙니다",
    );
  });
});
describe("instrument scenarios and recorded understanding", () => {
  it("maps all four instruments, eight scenarios and seven checklist concepts without unsupported features", () => {
    expect(safetyModules).toHaveLength(4);
    expect(allScenarios).toHaveLength(8);
    expect(new Set(allScenarios.map((s) => s.id)).size).toBe(8);
    expect(prelabChecklist).toHaveLength(7);
    for (const module of safetyModules) {
      const p = knowledgeForInstrument(module.id);
      expect(p?.publicCategory).toBe(module.title);
      for (const scenario of module.scenarios) {
        expect(scenario.affected).toEqual([
          "학생 본인",
          "주변 사람",
          "계측기",
          "측정 대상 장치",
        ]);
        for (const feature of scenario.knowledgeFeatures)
          expect(p?.facts.map((f) => f.feature)).toContain(feature);
      }
    }
  });
  it.each(allScenarios)(
    "requires both exact hazard identification and correct reason: $id",
    (s) => {
      expect(gradeScenario(s, s.correctHazards, s.correctReason)).toBe(true);
      expect(gradeScenario(s, s.correctHazards, "display")).toBe(false);
      expect(
        gradeScenario(s, s.correctHazards.slice(0, 1), s.correctReason),
      ).toBe(false);
      expect(
        gradeScenario(s, [...s.correctHazards, "none"], s.correctReason),
      ).toBe(false);
      expect(
        gradeScenario(
          s,
          [...s.correctHazards, s.correctHazards[0]],
          s.correctReason,
        ),
      ).toBe(false);
    },
  );
  it("has deterministic outcome expectations for each scenario", () => {
    const outcomes = Object.fromEntries(
      allScenarios.map((s) => [
        s.id,
        evaluateSafety(s.observations, true).outcome,
      ]),
    );
    expect(outcomes).toEqual({
      "supply-polarity-v1": "potential-hazard",
      "supply-short-v1": "potential-hazard",
      "scope-reference-v1": "instructor-review",
      "scope-probe-v1": "additional-information",
      "dmm-mode-v1": "potential-hazard",
      "dmm-resistance-v1": "instructor-review",
      "generator-level-v1": "potential-hazard",
      "generator-external-v1": "instructor-review",
    });
  });
  it("round trips attempts and checklist without touching earlier learning namespaces", () => {
    const s = emptyTrainingState();
    s.completedScenarios = [allScenarios[0].id];
    s.attempts = [
      {
        scenarioId: allScenarios[0].id,
        hazards: [...allScenarios[0].correctHazards],
        reasonId: allScenarios[0].correctReason,
        correct: true,
      },
    ];
    s.checklist.reference = "uncertain";
    s.instructorNotes = "기준점 질문";
    expect(decodeTrainingState(JSON.stringify(s))).toEqual(s);
    for (const raw of [
      null,
      "{",
      JSON.stringify({ ...s, version: 2 }),
      JSON.stringify({ ...s, completedScenarios: ["invented"] }),
      JSON.stringify({ ...s, checklist: null }),
      JSON.stringify({ ...s, attempts: [null] }),
    ])
      expect(decodeTrainingState(raw)).toEqual(emptyTrainingState());
  });
});
