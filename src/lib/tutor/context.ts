import { canonical } from "@/lib/i18n/canonical";
import { runExperiment } from "../experiments/run";
import { experiments } from "../experiments/types";
import { caseById, hypotheses } from "../investigations/registry";
import { observeCase, resolveParameters } from "../investigations/model";
import { allFacts } from "../knowledge/registry";
import { hasVerifiedEvidence } from "../knowledge/verification";
import { sourceRegistry } from "../knowledge/sources";
import type { ContextInput } from "./contracts";
export interface TutorContext {
  title: string;
  objectives: string;
  equations: string[];
  settings: unknown;
  facts: {
    id: string;
    label: string;
    value: number | string | null;
    unit: string;
    basis: "simulation" | "theory";
  }[];
  studentClaims: unknown;
  investigations: unknown;
  references: {
    id: string;
    label: string;
    url: string;
    section: string | null;
  }[];
  assumptions: string[];
}
export function buildContext(input: ContextInput): TutorContext {
  let facts: TutorContext["facts"],
    settings: unknown,
    title: string,
    objectives: string,
    studentClaims: unknown,
    investigations: unknown = null;
  let rc: boolean;
  if (input.kind === "experiment") {
    const r = runExperiment(input.id, input.config);
    const e = experiments.find((e) => e.id === input.id)!;
    title = e.title;
    objectives = e.objective;
    settings = input.config;
    studentClaims = {
      prediction: input.prediction,
      reflection: input.studentReflection ?? null,
    };
    rc = r.kind === "rc";
    if (r.kind === "rc")
      facts = [
        {
          id: "rc.gain",
          label: canonical("m1514"),
          value: r.observedGain,
          unit: "V/V",
          basis: "simulation",
        },
        {
          id: "rc.output",
          label: canonical("m1515"),
          value: r.acquisition.outputMetrics.vpp,
          unit: "Vpp",
          basis: "simulation",
        },
        {
          id: "rc.phase",
          label: canonical("m0229"),
          value: r.observedPhaseDeg,
          unit: "°",
          basis: "simulation",
        },
        {
          id: "rc.idealGain",
          label: canonical("m1516"),
          value: r.theory.gain,
          unit: "V/V",
          basis: "theory",
        },
        {
          id: "rc.idealPhase",
          label: canonical("m1517"),
          value: r.theory.phaseDeg,
          unit: "°",
          basis: "theory",
        },
        {
          id: "rc.physicalOutput",
          label: canonical("m1518"),
          value: 2 * r.physical.output.peak,
          unit: "Vpp",
          basis: "simulation",
        },
        {
          id: "rc.cutoff",
          label: canonical("m1519"),
          value: r.theory.cutoff,
          unit: "Hz",
          basis: "theory",
        },
        {
          id: "rc.tau",
          label: canonical("m1520"),
          value: r.theory.tau,
          unit: "s",
          basis: "theory",
        },
      ];
    else
      facts = [
        {
          id: "dc.voltage",
          label: canonical("m1521"),
          value: r.physical.voltage,
          unit: "V",
          basis: "simulation",
        },
        {
          id: "dc.current",
          label: canonical("m1522"),
          value: r.physical.current,
          unit: "A",
          basis: "simulation",
        },
        {
          id: "dc.state",
          label: canonical("m1124"),
          value: r.physical.state,
          unit: "",
          basis: "simulation",
        },
        {
          id: "dc.meter",
          label: canonical("m1122"),
          value: r.meter.value,
          unit: r.meter.unit,
          basis: "simulation",
        },
        {
          id: "dc.idealCurrent",
          label: canonical("m1523"),
          value: r.theory.current,
          unit: "A",
          basis: "theory",
        },
      ];
  } else {
    const s = caseById(input.id);
    if (!s) throw new Error("MISSING_CONTEXT");
    const p = resolveParameters(s, input.history);
    const o = observeCase(s, p);
    title = s.title;
    objectives = canonical("m1524");
    settings = o.config;
    rc = s.kind === "rc";
    facts = o.fields.map((f) => ({
      id: `case.${f.id}`,
      label: f.label,
      value: f.value,
      unit: f.unit,
      basis: f.id === "cutoff" ? ("theory" as const) : ("simulation" as const),
    }));
    studentClaims = {
      prediction: input.prediction,
      predictionReason: input.predictionReason,
      reflection: input.studentReflection ?? null,
      initialHypothesis: input.initialHypothesis,
      currentHypothesis: hypotheses.find(
        (h) => h.id === input.workingHypothesis,
      )?.label,
      reason: input.workingReason,
    };
    investigations = input.history.map((t, i) => ({
      variable: t.variable,
      value: t.value,
      hypothesis: t.hypothesis,
      reason: t.reason,
      observations: observeCase(
        s,
        resolveParameters(s, input.history.slice(0, i + 1)),
      ).fields,
    }));
  }
  const models = rc ? ["DSOX1204G", "33512B"] : ["E36312A", "34461A"];
  const references = allFacts
    .filter((f) => models.includes(f.referenceModel) && hasVerifiedEvidence(f))
    .map((f) => {
      const s = sourceRegistry.find((s) => s.id === f.sourceId)!;
      return {
        id: f.id,
        label: f.labelKo,
        url: s.officialURL,
        section: f.sourceSection,
      };
    });
  return {
    title,
    objectives,
    equations: rc
      ? [
          "fc = 1/(2*pi*R*C)",
          "tau = R*C",
          "H(jw) = 1/(1+j*w*R*C)",
          "Magnitude = 1/sqrt(1+(w*R*C)^2)",
          "Phase = -atan(w*R*C)",
        ]
      : ["V = I*R", "I = min(Vset/R, Ilimit)", "Vactual = I*R"],
    settings,
    facts,
    studentClaims,
    investigations,
    references,
    assumptions: [
      ...(rc ? [canonical("m1525"), canonical("m1526")] : [canonical("m1527")]),
      canonical("m1528"),
      canonical("m1529"),
      canonical("m1530"),
      canonical("m1531"),
    ],
  };
}
