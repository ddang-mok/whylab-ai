import { canonical } from "@/lib/i18n/canonical";
import {
  hypotheses,
  type HypothesisId,
  type InvestigationCase,
} from "./registry";
import { resolveParameters, evidenceSupports, type Trial } from "./model";
export type Verdict = "supports" | "rejects" | "inconclusive";
export interface ConclusionAttempt {
  hypothesis: HypothesisId;
  reason: string;
  evidence: string;
  conclusion: string;
  verdict: Verdict;
  trialCount: number;
  inspected: boolean;
  outcome: "supported" | "revise" | "insufficient";
}
export interface InvestigationState {
  version: 1;
  step: number;
  unlocked: number;
  prediction: string;
  predictionReason: string;
  initialHypothesis: {
    id: HypothesisId;
    reason: string;
  } | null;
  workingHypothesis: HypothesisId;
  workingReason: string;
  history: Trial[];
  inspected: boolean;
  hints: number;
  evidence: string;
  conclusion: string;
  verdict: Verdict;
  attempts: ConclusionAttempt[];
}
export const investigationKey = (id: string) =>
  `whylab.investigations.v1.${id}`;
export function emptyInvestigation(): InvestigationState {
  return {
    version: 1,
    step: 0,
    unlocked: 0,
    prediction: "",
    predictionReason: "",
    initialHypothesis: null,
    workingHypothesis: "insufficient",
    workingReason: "",
    history: [],
    inspected: false,
    hints: 0,
    evidence: "",
    conclusion: "",
    verdict: "inconclusive",
    attempts: [],
  };
}
export function assessConclusion(
  s: InvestigationCase,
  history: readonly Trial[],
  inspected: boolean,
  hypothesis: HypothesisId,
  verdict: Verdict,
): ConclusionAttempt["outcome"] {
  if (!evidenceSupports(s, history, inspected)) return "insufficient";
  return hypothesis === s.expected && verdict === "supports"
    ? "supported"
    : "revise";
}
export function decodeInvestigation(
  s: InvestigationCase,
  raw: string | null,
): InvestigationState {
  try {
    const d = JSON.parse(raw || "null");
    const hypothesis = (v: unknown) => hypotheses.some((h) => h.id === v);
    const text = (v: unknown) => typeof v === "string" && v.length <= 4000;
    const verdict = (v: unknown) =>
      ["supports", "rejects", "inconclusive"].includes(String(v));
    if (
      d?.version !== 1 ||
      !Number.isInteger(d.step) ||
      !Number.isInteger(d.unlocked) ||
      d.step < 0 ||
      d.unlocked > 5 ||
      d.step > d.unlocked ||
      d.unlocked < 0 ||
      ![
        d.prediction,
        d.predictionReason,
        d.workingReason,
        d.evidence,
        d.conclusion,
      ].every(text) ||
      !hypothesis(d.workingHypothesis) ||
      !verdict(d.verdict) ||
      typeof d.inspected !== "boolean" ||
      !Number.isInteger(d.hints) ||
      d.hints < 0 ||
      d.hints > 3 ||
      !Array.isArray(d.history) ||
      d.history.length > 100 ||
      !Array.isArray(d.attempts) ||
      d.attempts.length > 100
    )
      return emptyInvestigation();
    if (
      d.initialHypothesis !== null &&
      (!hypothesis(d.initialHypothesis?.id) ||
        !text(d.initialHypothesis?.reason) ||
        !d.initialHypothesis.reason.trim())
    )
      return emptyInvestigation();
    if (
      (d.unlocked >= 1 &&
        (!d.prediction.trim() || !d.predictionReason.trim())) ||
      (d.unlocked >= 4 && !d.initialHypothesis) ||
      (d.unlocked >= 5 && !d.history.length)
    )
      return emptyInvestigation();
    if (
      !d.history.every(
        (t: Trial) =>
          t &&
          hypothesis(t.hypothesis) &&
          text(t.reason) &&
          t.reason.trim() &&
          typeof t.date === "string" &&
          Number.isFinite(Date.parse(t.date)),
      )
    )
      return emptyInvestigation();
    if (
      (d.history.length && (d.unlocked < 4 || !d.initialHypothesis)) ||
      (d.attempts.length && d.unlocked < 5) ||
      (d.inspected && d.unlocked < 4) ||
      (d.hints && d.unlocked < 1)
    )
      return emptyInvestigation();
    resolveParameters(s, d.history);
    if (
      !d.attempts.every(
        (a: ConclusionAttempt) =>
          a &&
          hypothesis(a.hypothesis) &&
          [a.reason, a.evidence, a.conclusion].every(
            (v) => text(v) && v.trim(),
          ) &&
          verdict(a.verdict) &&
          Number.isInteger(a.trialCount) &&
          a.trialCount > 0 &&
          a.trialCount <= d.history.length &&
          typeof a.inspected === "boolean" &&
          a.outcome ===
            assessConclusion(
              s,
              d.history.slice(0, a.trialCount),
              a.inspected,
              a.hypothesis,
              a.verdict,
            ),
      )
    )
      return emptyInvestigation();
    return d as InvestigationState;
  } catch {
    return emptyInvestigation();
  }
}
export function alternativeExplanation(
  s: InvestigationCase,
  hypothesis: HypothesisId,
) {
  if (hypothesis === s.expected) return s.mechanism;
  switch (hypothesis) {
    case "physical":
      return canonical("m1187");
    case "source":
      return canonical("m1188");
    case "measurement":
      return canonical("m1189");
    case "display":
      return canonical("m1190");
    case "component":
      return canonical("m1191");
    case "insufficient":
      return canonical("m1192");
  }
}
