import { checklistIds, type TrainingState } from "./types";
import { allScenarios } from "./modules";
export const TRAINING_KEY = "whylab.instrument-safety.v1";
export function emptyTrainingState(): TrainingState {
  return {
    version: 1,
    completedScenarios: [],
    attempts: [],
    checklist: Object.fromEntries(
      checklistIds.map((id) => [id, "not-reviewed"]),
    ) as TrainingState["checklist"],
    riskNotes: "",
    instructorNotes: "",
  };
}
export function decodeTrainingState(raw: string | null): TrainingState {
  try {
    const d = JSON.parse(raw || "null");
    const ids = allScenarios.map((s) => s.id);
    if (
      d?.version !== 1 ||
      !Array.isArray(d.completedScenarios) ||
      !d.completedScenarios.every(
        (id: unknown) => typeof id === "string" && ids.includes(id),
      ) ||
      !Array.isArray(d.attempts) ||
      !d.attempts.every(
        (a: TrainingState["attempts"][number]) =>
          a &&
          ids.includes(a.scenarioId) &&
          typeof a.correct === "boolean" &&
          typeof a.reasonId === "string" &&
          Array.isArray(a.hazards) &&
          a.hazards.every((h) => typeof h === "string"),
      ) ||
      !d.checklist ||
      !checklistIds.every((id) =>
        ["not-reviewed", "understood", "uncertain"].includes(d.checklist[id]),
      ) ||
      typeof d.riskNotes !== "string" ||
      typeof d.instructorNotes !== "string"
    )
      return emptyTrainingState();
    return d as TrainingState;
  } catch {
    return emptyTrainingState();
  }
}
