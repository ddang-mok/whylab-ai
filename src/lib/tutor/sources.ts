import { experiments } from "../experiments/types";
import { decodeExperiment, experimentStorageKey } from "../experiments/storage";
import { investigationCases } from "../investigations/registry";
import { decodeInvestigation, investigationKey } from "../investigations/state";
import { contextSchema, type ContextInput } from "./contracts";
export interface SourceChoice {
  id: string;
  title: string;
  context: ContextInput;
}
export function localTutorSources(
  storage: Pick<Storage, "getItem">,
): SourceChoice[] {
  const choices: SourceChoice[] = [];
  for (const e of experiments) {
    const state = decodeExperiment(
      e.id,
      storage.getItem(experimentStorageKey(e.id)),
    );
    if (state.runConfig && state.runPrediction) {
      const parsed = contextSchema.safeParse({
        kind: "experiment",
        id: e.id,
        config: state.runConfig,
        prediction: state.runPrediction,
        studentReflection: state.reflection,
      });
      if (parsed.success)
        choices.push({ id: e.id, title: e.title, context: parsed.data });
    }
  }
  for (const s of investigationCases) {
    const d = decodeInvestigation(s, storage.getItem(investigationKey(s.id)));
    if (d.initialHypothesis && d.history.length && d.history.length <= 20) {
      const parsed = contextSchema.safeParse({
        kind: "investigation",
        id: s.id,
        prediction: d.prediction,
        predictionReason: d.predictionReason,
        initialHypothesis: d.initialHypothesis,
        workingHypothesis: d.workingHypothesis,
        workingReason: d.workingReason,
        history: d.history,
        inspected: d.inspected,
        studentReflection: {
          hypothesis: d.initialHypothesis.reason,
          evidence: d.evidence,
          explanation: d.conclusion,
          nextTest: "",
        },
      });
      if (parsed.success)
        choices.push({ id: s.id, title: s.title, context: parsed.data });
    }
  }
  return choices;
}
