import { defaultConfig, runExperiment, physicalKey } from "./run";
import type { ExperimentId, ExperimentState, Prediction } from "./types";
export const experimentStorageKey = (id: ExperimentId) =>
  `whylab.experiments.v1.${id}`;
export function emptyExperiment(): ExperimentState {
  return {
    version: 1,
    step: 0,
    config: defaultConfig(),
    prediction: { first: "", second: "", reason: "" },
    predictionKey: null,
    runConfig: null,
    runPrediction: null,
    runDate: null,
    reflection: { hypothesis: "", evidence: "", explanation: "", nextTest: "" },
    saved: false,
  };
}
export function validPrediction(p: Prediction) {
  return (
    [p.first, p.second].every(
      (v) =>
        typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)),
    ) &&
    typeof p.reason === "string" &&
    !!p.reason.trim()
  );
}
export function decodeExperiment(
  id: ExperimentId,
  raw: string | null,
): ExperimentState {
  try {
    const d = JSON.parse(raw || "null");
    const strings = (o: object, keys: string[]) =>
      o &&
      keys.every((k) => typeof (o as Record<string, unknown>)[k] === "string");
    if (
      d?.version !== 1 ||
      !Number.isInteger(d.step) ||
      d.step < 0 ||
      d.step > 5 ||
      typeof d.saved !== "boolean" ||
      !strings(d.prediction, ["first", "second", "reason"]) ||
      !strings(d.reflection, [
        "hypothesis",
        "evidence",
        "explanation",
        "nextTest",
      ]) ||
      !(d.predictionKey === null || typeof d.predictionKey === "string")
    )
      return emptyExperiment();
    runExperiment(id, d.config);
    if (d.runConfig !== null) {
      runExperiment(id, d.runConfig);
      if (
        !d.runPrediction ||
        !validPrediction(d.runPrediction) ||
        typeof d.runDate !== "string" ||
        !Number.isFinite(Date.parse(d.runDate))
      )
        return emptyExperiment();
    } else if (d.step >= 4 || d.saved) return emptyExperiment();
    return d as ExperimentState;
  } catch {
    return emptyExperiment();
  }
}
export function canRun(id: ExperimentId, s: ExperimentState) {
  return (
    validPrediction(s.prediction) &&
    s.predictionKey === physicalKey(id, s.config)
  );
}
