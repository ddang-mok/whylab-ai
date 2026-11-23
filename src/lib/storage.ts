import type { ReflectionSession, StudentPrediction } from "./domain";
export interface LearningState {
  version: 1;
  completedLessons: string[];
  completedExperiments: string[];
  reflections: ReflectionSession[];
  prediction: StudentPrediction;
}
export const STORAGE_KEY = "whylab.learning.v1";
export function emptyState(): LearningState {
  return {
    version: 1,
    completedLessons: [],
    completedExperiments: [],
    reflections: [],
    prediction: { currentMA: "", reason: "" },
  };
}
export function decodeState(raw: string | null): LearningState {
  try {
    const d = JSON.parse(raw || "null");
    const strings = (v: unknown): v is string[] =>
      Array.isArray(v) && v.every((x) => typeof x === "string");
    if (
      d?.version !== 1 ||
      !strings(d.completedLessons) ||
      !strings(d.completedExperiments) ||
      !Array.isArray(d.reflections) ||
      !d.reflections.every(
        (s: ReflectionSession) =>
          s &&
          s.source === "self" &&
          [
            s.id,
            s.createdAt,
            s.observation,
            s.hypothesis,
            s.evidence,
            s.conclusion,
          ].every((x) => typeof x === "string"),
      ) ||
      typeof d.prediction?.currentMA !== "string" ||
      typeof d.prediction?.reason !== "string"
    )
      return emptyState();
    return d as LearningState;
  } catch {
    return emptyState();
  }
}
export function loadState(storage: Pick<Storage, "getItem">): LearningState {
  return decodeState(storage.getItem(STORAGE_KEY));
}
export function saveState(
  storage: Pick<Storage, "setItem">,
  state: LearningState,
) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
