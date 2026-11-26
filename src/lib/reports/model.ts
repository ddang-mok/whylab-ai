import { canonical } from "../i18n/canonical";
import { runDC, runRC } from "../experiments/run";
import type { ExperimentConfig } from "../experiments/types";
import { translate } from "../i18n/translate";
import type { Locale } from "../i18n/locale";
import { questions, hints, feedbackText } from "../tutor/bank";
import { z } from "zod";
import { contextSchema, type ContextInput } from "../tutor/contracts";
import { buildContext } from "../tutor/context";
import {
  decodeTutorArchive,
  TUTOR_KEY,
  type TutorSession,
} from "../tutor/sessions";
import { experiments } from "../experiments/types";
import { decodeExperiment, experimentStorageKey } from "../experiments/storage";
import { investigationCases, caseById } from "../investigations/registry";
import { decodeInvestigation, investigationKey } from "../investigations/state";
import { observeCase, resolveParameters } from "../investigations/model";
import { safetyLessons } from "../safety";
import { decodeState, STORAGE_KEY } from "../storage";
import {
  decodeTrainingState,
  TRAINING_KEY,
} from "../instrument-safety/storage";
import { checklistIds } from "../instrument-safety/types";
import { allScenarios } from "../instrument-safety/modules";

export const REPORT_KEY = "whylab.reports.v1";
// Reports can retain all 100 validated local trials; online tutor requests remain capped at 20.
const contextShape = z.discriminatedUnion("kind", [
  contextSchema.options[0],
  contextSchema.options[1].extend({
    history: z
      .array(contextSchema.options[1].shape.history.element)
      .min(1)
      .max(100),
  }),
]);
const reportContext = z.custom<ContextInput>((value) => {
  const result = contextShape.safeParse(value);
  if (!result.success) return false;
  try {
    buildContext(result.data);
    return true;
  } catch {
    return false;
  }
});
const tutorShape = z.custom<TutorSession>(
  (value) => decodeTutorArchive(JSON.stringify([value])).sessions.length === 1,
);
const sourceSchema = z
  .object({
    key: z.string().min(1).max(100),
    origin: z.enum(["experiment", "investigation", "tutor"]),
    context: reportContext,
    runDate: z.string().datetime().nullable(),
    tutor: tutorShape.nullable(),
    reasoning: z
      .object({
        hypothesis: z.string().max(4000),
        evidence: z.string().max(4000),
        explanation: z.string().max(4000),
      })
      .strict(),
  })
  .strict()
  .superRefine((s, ctx) => {
    if (
      (s.origin !== "tutor" && s.context.kind !== s.origin) ||
      s.key !== `${s.origin}:${s.tutor?.id ?? s.context.id}` ||
      (s.tutor && s.runDate !== s.tutor.createdAt) ||
      (s.origin === "tutor") !== !!s.tutor ||
      (s.tutor && JSON.stringify(s.tutor.context) !== JSON.stringify(s.context))
    )
      ctx.addIssue({ code: "custom", message: "INVALID_SOURCE" });
  });
export type ReportSource = z.infer<typeof sourceSchema>;
const safetySchema = z
  .object({
    lessons: z
      .array(z.enum(safetyLessons.map((l) => l.id) as [string, ...string[]]))
      .max(6),
    scenarios: z
      .array(z.enum(allScenarios.map((s) => s.id) as [string, ...string[]]))
      .max(allScenarios.length),
    checklist: z.record(
      z.enum(checklistIds),
      z.enum(["not-reviewed", "understood", "uncertain"]),
    ),
    instructorNotes: z.string().max(10000),
  })
  .strict()
  .superRefine((s, ctx) => {
    if (
      new Set(s.lessons).size !== s.lessons.length ||
      new Set(s.scenarios).size !== s.scenarios.length
    )
      ctx.addIssue({ code: "custom", message: "DUPLICATE_COMPLETION" });
  });
const reportSchema = z
  .object({
    version: z.literal(1),
    modelRevision: z.literal("teaching-v1"),
    id: z.string().uuid(),
    createdAt: z.string().datetime(),
    source: sourceSchema,
    safety: safetySchema,
    personalReflection: z
      .string()
      .max(4000)
      .refine((v) => v.trim().length > 0),
  })
  .strict();
export type LearningReport = z.infer<typeof reportSchema>;
export type ReadStorage = Pick<Storage, "getItem">;

function rawValidatedTutorSessions(raw: string | null): TutorSession[] {
  try {
    const values: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(values) || values.length > 20) return [];
    // Existing decoder validates grounding but normalizes prediction whitespace.
    // Keep the original validated archive object for verbatim report provenance.
    return values.filter(
      (value) =>
        decodeTutorArchive(JSON.stringify([value])).sessions.length === 1,
    ) as TutorSession[];
  } catch {
    return [];
  }
}
export function reportSources(storage: ReadStorage): ReportSource[] {
  const sources: ReportSource[] = [];
  const add = (source: ReportSource) => {
    if (sourceSchema.safeParse(source).success) sources.push(source);
  };
  for (const session of rawValidatedTutorSessions(storage.getItem(TUTOR_KEY)))
    add({
      key: `tutor:${session.id}`,
      origin: "tutor",
      context: session.context,
      runDate: session.createdAt,
      tutor: session,
      reasoning: { hypothesis: "", evidence: "", explanation: "" },
    });
  for (const e of experiments) {
    const s = decodeExperiment(
      e.id,
      storage.getItem(experimentStorageKey(e.id)),
    );
    if (s.runConfig && s.runPrediction && s.runDate)
      add({
        key: `experiment:${e.id}`,
        origin: "experiment",
        context: {
          kind: "experiment",
          id: e.id,
          config: s.runConfig,
          prediction: s.runPrediction,
          studentReflection: s.reflection,
        },
        runDate: s.runDate,
        tutor: null,
        reasoning: {
          hypothesis: s.reflection.hypothesis,
          evidence: s.reflection.evidence,
          explanation: s.reflection.explanation,
        },
      });
  }
  for (const c of investigationCases) {
    const s = decodeInvestigation(c, storage.getItem(investigationKey(c.id)));
    if (s.initialHypothesis && s.history.length)
      add({
        key: `investigation:${c.id}`,
        origin: "investigation",
        context: {
          kind: "investigation",
          id: c.id,
          prediction: s.prediction,
          predictionReason: s.predictionReason,
          initialHypothesis: s.initialHypothesis,
          workingHypothesis: s.workingHypothesis,
          workingReason: s.workingReason,
          history: s.history,
          inspected: s.inspected,
          studentReflection: {
            hypothesis: s.initialHypothesis.reason,
            evidence: s.evidence,
            explanation: s.conclusion,
            nextTest: "",
          },
        },
        runDate: s.history.at(-1)!.date,
        tutor: null,
        reasoning: {
          hypothesis: s.initialHypothesis.reason,
          evidence: s.evidence,
          explanation: s.conclusion,
        },
      });
  }
  return sources;
}
export function captureReport(
  storage: ReadStorage,
  source: ReportSource,
  personalReflection: string,
  id: string,
  createdAt: string,
): LearningReport {
  const learning = decodeState(storage.getItem(STORAGE_KEY)),
    training = decodeTrainingState(storage.getItem(TRAINING_KEY));
  const report = {
    version: 1 as const,
    modelRevision: "teaching-v1" as const,
    id,
    createdAt,
    source,
    safety: {
      lessons: safetyLessons
        .filter((l) => learning.completedLessons.includes(l.id))
        .map((l) => l.id),
      scenarios: allScenarios
        .filter((s) => training.completedScenarios.includes(s.id))
        .map((s) => s.id),
      checklist: training.checklist,
      instructorNotes: training.instructorNotes,
    },
    personalReflection,
  };
  reportSchema.parse(report);
  return JSON.parse(JSON.stringify(report)) as LearningReport;
}
export function decodeReports(raw: string | null): {
  reports: LearningReport[];
  rejected: number;
} {
  try {
    const all: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(all) || all.length > 20)
      return { reports: [], rejected: 1 };
    const reports: LearningReport[] = [];
    const seen = new Set<string>();
    let rejected = 0;
    for (const value of all) {
      const parsed = reportSchema.safeParse(value);
      if (parsed.success && !seen.has(parsed.data.id)) {
        reports.push(parsed.data);
        seen.add(parsed.data.id);
      } else rejected++;
    }
    return { reports, rejected };
  } catch {
    return { reports: [], rejected: 1 };
  }
}
export function reportView(report: LearningReport) {
  reportSchema.parse(report);
  const context = buildContext(report.source.context);
  const input = report.source.context;
  const comparisons: {
    label: string;
    before: number | null;
    after: number | null;
    unit: string;
  }[] = [];
  const history: {
    variable: string;
    value: unknown;
    reason: string;
    date: string;
    hypothesis: string;
    fields: ReturnType<typeof observeCase>["fields"];
  }[] = [];
  if (input.kind === "experiment") {
    const byId = (id: string) => {
      const v = context.facts.find((f) => f.id === id)?.value;
      return typeof v === "number" ? v : null;
    };
    if (input.id === "rc-low-pass") {
      comparisons.push(
        {
          label: "gain",
          before: byId("rc.idealGain"),
          after: byId("rc.gain"),
          unit: "V/V",
        },
        {
          label: "phase",
          before: byId("rc.idealPhase"),
          after: byId("rc.phase"),
          unit: "°",
        },
      );
    } else
      comparisons.push({
        label: "current",
        before: byId("dc.idealCurrent"),
        after: byId("dc.current"),
        unit: "A",
      });
  } else {
    const s = caseById(input.id)!;
    const baseline = observeCase(s, s.initial);
    for (const trial of input.history) {
      const count = history.length + 1;
      history.push({
        variable: trial.variable,
        value: trial.value,
        hypothesis: trial.hypothesis,
        reason: trial.reason,
        date: trial.date,
        fields: observeCase(
          s,
          resolveParameters(s, input.history.slice(0, count)),
        ).fields,
      });
    }
    for (const f of context.facts) {
      const before = baseline.fields.find((v) => `case.${v.id}` === f.id);
      if (typeof before?.value === "number" && typeof f.value === "number")
        comparisons.push({
          label: f.label,
          before: before.value,
          after: f.value,
          unit: f.unit,
        });
    }
  }
  const config = context.settings as ExperimentConfig;
  const isRC =
    input.kind === "experiment"
      ? input.id === "rc-low-pass"
      : caseById(input.id)!.kind === "rc";
  const warnings: string[] = [];
  if (isRC) {
    if (config.scope.actualProbe !== config.scope.configuredProbe)
      warnings.push(canonical("r_probe_mismatch"));
    if (!runRC(config).acquisition.triggered) warnings.push(canonical("m0863"));
  } else {
    const warning = runDC(config).meter.warning;
    if (warning) warnings.push(warning);
  }
  return { context, comparisons, history, warnings };
}
export function exportReport(
  report: LearningReport,
  locale: Locale = "ko",
): string {
  const view = reportView(report);
  return JSON.stringify(
    {
      schema: "whylab.learning-report.v1",
      language: locale,
      record: report,
      provenance: {
        context: "validated source snapshot",
        safety:
          "stored learning progress at report capture; not equipment verification",
        personalReflection: "student-written, verbatim",
        facts:
          "recomputed deterministic theory/simulation, not hardware measurements",
        comparisons:
          report.source.context.kind === "experiment"
            ? "ideal theory versus simulated observation"
            : "initial simulation versus simulation after controlled tests",
        tutor:
          "recorded decision IDs with individual online/offline provenance; curated formative prompts, not grades",
        references:
          "verified registry entries only; missing entries are not invented",
      },
      derived: {
        ...view,
        warnings: view.warnings.map((v) => translate(v, locale)),
        context: {
          ...view.context,
          title: translate(view.context.title, locale),
          objectives: translate(view.context.objectives, locale),
          facts: view.context.facts.map((f) => ({
            ...f,
            label: translate(f.label, locale),
            value:
              typeof f.value === "string"
                ? translate(f.value, locale)
                : f.value,
          })),
          assumptions: view.context.assumptions.map((v) =>
            translate(v, locale),
          ),
          references: view.context.references.map((r) => ({
            ...r,
            label: translate(r.label, locale),
          })),
        },
        comparisons: view.comparisons.map((v) => ({
          ...v,
          label: translate(v.label, locale),
        })),
        history: view.history.map((t) => ({
          ...t,
          fields: t.fields.map((f) => ({
            ...f,
            label: translate(f.label, locale),
            value:
              typeof f.value === "string"
                ? translate(f.value, locale)
                : f.value,
          })),
        })),
        tutorFeedback:
          report.source.tutor?.responses.map((r) => ({
            mode: r.mode,
            afterAnswers: r.afterAnswers,
            question: translate(questions[r.decision.questionId].text, locale),
            hint: r.decision.hintId
              ? translate(hints[r.decision.hintId], locale)
              : null,
            feedback: Object.fromEntries(
              Object.entries(r.decision.feedback).map(([axis, id]) => [
                axis,
                translate(feedbackText[id], locale),
              ]),
            ),
            evidenceIds: r.decision.evidenceIds,
            referenceIds: r.decision.referenceIds,
          })) ?? [],
      },
    },
    null,
    2,
  );
}
