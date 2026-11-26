import { it, expect } from "vitest";
import { emptyState } from "../storage";
import { safetyLessons } from "../safety";
import { emptyExperiment, experimentStorageKey } from "../experiments/storage";
import { learningOverview } from "./journey";
it("shows actual records only and keeps safety first, without counting unknown or duplicate completions", () => {
  const s = emptyState();
  s.completedLessons = [safetyLessons[0].id, safetyLessons[0].id, "unknown"];
  s.completedExperiments = ["rc-low-pass", "rc-low-pass", "fake"];
  const o = learningOverview(s, { getItem: () => null });
  expect(o.lessons).toBe(1);
  expect(o.completed).toBe(1);
  expect(o.recordedRuns).toHaveLength(0);
  expect(o.next.href).toBe("/safety");
});
it("resumes an actual in-progress experiment once safety concepts are complete and counts runs independently of reflection completion", () => {
  const s = emptyState();
  s.completedLessons = safetyLessons.map((l) => l.id);
  const run = emptyExperiment();
  run.step = 1;
  run.prediction.reason = "주파수 응답 예상";
  const storage = {
    getItem: (key: string) =>
      key === experimentStorageKey("rc-low-pass") ? JSON.stringify(run) : null,
  };
  const before = JSON.stringify(run);
  expect(learningOverview(s, storage).next.href).toBe(
    "/lab/experiments/rc-low-pass",
  );
  expect(JSON.stringify(run)).toBe(before);
  run.runConfig = run.config;
  run.runPrediction = { first: ".8", second: "-30", reason: "이론" };
  run.runDate = "2026-11-24T00:00:00Z";
  run.step = 4;
  const o = learningOverview(s, storage);
  expect(o.recordedRuns).toHaveLength(1);
  expect(o.completed).toBe(0);
});
it("handles corrupt or inaccessible storage without creating records or changing namespaces", () => {
  expect(
    learningOverview(emptyState(), { getItem: () => "{" }).recordedRuns,
  ).toEqual([]);
  expect(() =>
    learningOverview(emptyState(), {
      getItem: () => {
        throw Error("blocked");
      },
    }),
  ).not.toThrow();
});
it("separates a saved experiment continuation from the safety-first recommendation without fabricating activity", () => {
  expect(learningOverview(emptyState(), { getItem: () => null }).resume).toBeNull();
  const run = emptyExperiment();
  run.step = 1;
  run.prediction.reason = "My original reasoning";
  const key = experimentStorageKey("rc-low-pass");
  const raw = JSON.stringify(run);
  const overview = learningOverview(emptyState(), {getItem: k => k === key ? raw : null});
  expect(overview.next.href).toBe("/safety");
  expect(overview.resume?.href).toBe("/lab/experiments/rc-low-pass");
  expect(overview.completed).toBe(0);
  expect(JSON.stringify(run)).toBe(raw);
});
