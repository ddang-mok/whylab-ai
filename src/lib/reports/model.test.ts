import { describe, it, expect } from "vitest";
import {
  captureReport,
  decodeReports,
  exportReport,
  reportSources,
  reportView,
  REPORT_KEY,
} from "./model";
import { emptyExperiment, experimentStorageKey } from "../experiments/storage";
import { defaultConfig, runRC, runDC } from "../experiments/run";
import { emptyState, STORAGE_KEY } from "../storage";
import { emptyInvestigation, investigationKey } from "../investigations/state";
import { caseById } from "../investigations/registry";
import { localTutorSources } from "../tutor/sources";
import { TUTOR_KEY } from "../tutor/sessions";
import { offlineDecision } from "../tutor/engine";
import { buildContext } from "../tutor/context";
import { type ContextInput, type TutorRequest } from "../tutor/contracts";
const id = "11111111-1111-4111-8111-111111111111",
  date = "2026-11-24T01:00:00.000Z";
function store() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    set: (key: string, value: unknown) => data.set(key, JSON.stringify(value)),
  };
}
function run(
  storage: ReturnType<typeof store>,
  kind: "rc-low-pass" | "dc-ohms-law" = "rc-low-pass",
) {
  const state = emptyExperiment();
  state.step = 5;
  state.runConfig = defaultConfig();
  state.runPrediction = {
    first: " 0.8 ",
    second: "-30",
    reason: " original 예측 ",
  };
  state.runDate = date;
  state.reflection = {
    hypothesis: "처음 가설",
    evidence: "직접 기록한 근거",
    explanation: "수정 설명",
    nextTest: "다음 조건",
  };
  storage.set(experimentStorageKey(kind), state);
  return state;
}
describe("provenance-preserving learning reports", () => {
  it("never manufactures records, reflections or feedback", () => {
    const storage = store();
    expect(reportSources(storage)).toEqual([]);
    run(storage);
    const source = reportSources(storage)[0];
    expect(() => captureReport(storage, source, " ", id, date)).toThrow();
    const report = captureReport(storage, source, "  my own 성찰  ", id, date);
    expect(report.personalReflection).toBe("  my own 성찰  ");
    expect(report.source.tutor).toBeNull();
    expect(report.safety.lessons).toEqual([]);
    expect(reportView(report).context.references).toEqual([]);
  });
  it.each(["rc-low-pass", "dc-ohms-law"] as const)(
    "recomputes %s from the frozen run, not edited settings or stored fabricated numbers",
    (kind) => {
      const storage = store(),
        state = run(storage, kind);
      state.config.voltage = 9;
      storage.set(experimentStorageKey(kind), state);
      const report = captureReport(
        storage,
        reportSources(storage)[0],
        "student reflection",
        id,
        date,
      );
      expect(
        (report.source.context as Extract<ContextInput, { kind: "experiment" }>)
          .prediction.reason,
      ).toBe(" original 예측 ");
      const view = reportView(report);
      if (kind === "rc-low-pass")
        expect(
          view.context.facts.find((f) => f.id === "rc.output")?.value,
        ).toBe(runRC(defaultConfig()).acquisition.outputMetrics.vpp);
      else
        expect(
          view.context.facts.find((f) => f.id === "dc.current")?.value,
        ).toBe(runDC(defaultConfig()).physical.current);
      const frozen = JSON.stringify(report);
      state.runConfig!.voltage = 12;
      storage.set(experimentStorageKey(kind), state);
      expect(JSON.stringify(report)).toBe(frozen);
      expect(
        decodeReports(JSON.stringify([{ ...report, facts: [999] }])).rejected,
      ).toBe(1);
    },
  );
  it("records actual safety snapshot, isolates corrupt/duplicate reports and does not mutate learning storage", () => {
    const storage = store();
    run(storage);
    const learning = emptyState();
    learning.completedLessons = ["110v-r2", "invented"];
    storage.set(STORAGE_KEY, learning);
    const before = new Map(storage.data);
    const report = captureReport(
      storage,
      reportSources(storage)[0],
      "reflection",
      id,
      date,
    );
    expect(report.safety.lessons).toEqual(["110v-r2"]);
    expect(storage.data).toEqual(before);
    const restored = decodeReports(
      JSON.stringify([report, { ...report, version: 99 }, report]),
    );
    expect(restored.reports).toHaveLength(1);
    expect(restored.rejected).toBe(2);
    expect(decodeReports("corrupt").reports).toEqual([]);
    expect(REPORT_KEY).not.toBe(STORAGE_KEY);
  });
  it("retains controlled history and recomputes every trial without artificial discrepancies", () => {
    const storage = store(),
      s = emptyInvestigation();
    s.step = 5;
    s.unlocked = 5;
    s.prediction = "入力は同じ";
    s.predictionReason = "original reason";
    s.initialHypothesis = { id: "physical", reason: "first idea" };
    s.workingHypothesis = "measurement";
    s.workingReason = "evidence";
    s.evidence = "observed";
    s.conclusion = "revised";
    s.history = [
      {
        variable: "probe",
        value: 10,
        hypothesis: "measurement",
        reason: "controlled test",
        date,
      },
    ];
    storage.set(investigationKey("case-01"), s);
    expect(caseById("case-01")).toBeTruthy();
    const report = captureReport(
        storage,
        reportSources(storage)[0],
        "my explanation",
        id,
        date,
      ),
      view = reportView(report);
    expect(view.history).toHaveLength(1);
    expect(view.history[0].reason).toBe("controlled test");
    expect(view.comparisons.length).toBeGreaterThan(0);
    expect(report.source.reasoning.explanation).toBe("revised");
    expect(
      localTutorSources(storage)[0].context.studentReflection?.explanation,
    ).toBe("revised");
    const physical = view.comparisons.find(
      (v) => v.label.includes("물리") && v.unit === "V",
    );
    expect(physical).toBeDefined();
    expect(physical!.before).toBe(physical!.after);
  });
  it("keeps a selected tutor's exact frozen context and response provenance without merging a newer run", () => {
    const storage = store();
    run(storage);
    const source = reportSources(storage)[0],
      context = source.context;
    const req: TutorRequest = {
      context,
      locale: "en",
      stage: "observation",
      intent: "start",
      answers: [],
      hintLevel: 0,
    };
    const session = {
      id,
      createdAt: date,
      title: buildContext(context).title,
      context,
      answers: [],
      hintLevel: 0,
      responses: [
        {
          mode: "offline",
          reason: "practice-selected",
          afterAnswers: 0,
          decision: offlineDecision(req, buildContext(context)),
        },
      ],
    };
    storage.set(TUTOR_KEY, [session]);
    const selected = reportSources(storage).find((s) => s.origin === "tutor")!;
    const report = captureReport(storage, selected, "my own words", id, date),
      english = JSON.parse(exportReport(report, "en"));
    expect(english.derived.tutorFeedback[0].mode).toBe("offline");
    expect(english.derived.tutorFeedback[0].question).toContain(
      "What observation",
    );
    expect(english.record.personalReflection).toBe("my own words");
    expect(english.record.source.context).toEqual(context);
    expect(english.derived.context.facts).toEqual(
      reportView(report).context.facts.map((f) => ({
        ...f,
        label: english.derived.context.facts.find(
          (v: { id: string }) => v.id === f.id,
        ).label,
      })),
    );
    const bad = {
      ...report,
      source: { ...selected, context: { ...context, id: "dc-ohms-law" } },
    };
    expect(decodeReports(JSON.stringify([bad])).rejected).toBe(1);
  });
  it("preserves a complete repeated local investigation of 100 valid controlled trials", () => {
    const storage = store(),
      s = emptyInvestigation();
    s.step = 5;
    s.unlocked = 5;
    s.prediction = "original";
    s.predictionReason = "reason";
    s.initialHypothesis = { id: "measurement", reason: "test" };
    s.workingHypothesis = "measurement";
    s.workingReason = "test";
    s.history = Array.from({ length: 100 }, (_, i) => ({
      variable: "probe",
      value: i % 2 === 0 ? 10 : 1,
      hypothesis: "measurement",
      reason: "repeat controlled test",
      date,
    }));
    storage.set(investigationKey("case-01"), s);
    const source = reportSources(storage)[0];
    expect(source).toBeDefined();
    const r = captureReport(storage, source, "my reflection", id, date);
    expect(reportView(r).history).toHaveLength(100);
    expect(decodeReports(JSON.stringify([r])).reports).toHaveLength(1);
  });
  it("keeps blocked DMM observations null and explains the deterministic warning", () => {
    const storage = store(),
      s = run(storage, "dc-ohms-law");
    s.runConfig!.meter.mode = "DCI";
    storage.set(experimentStorageKey("dc-ohms-law"), s);
    const report = captureReport(
        storage,
        reportSources(storage)[0],
        "check terminal configuration",
        id,
        date,
      ),
      view = reportView(report);
    expect(
      view.context.facts.find((f) => f.id === "dc.meter")?.value,
    ).toBeNull();
    expect(view.warnings).toHaveLength(1);
    expect(
      JSON.parse(exportReport(report, "en")).derived.warnings[0],
    ).toContain("terminals");
  });
  it("rejects unsupported instrument configurations rather than exporting authentic-looking readings", () => {
    const storage = store();
    const s = run(storage);
    s.runConfig!.scope.voltsDiv = -1;
    storage.set(experimentStorageKey("rc-low-pass"), s);
    expect(reportSources(storage)).toEqual([]);
  });
});
