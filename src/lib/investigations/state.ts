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
  initialHypothesis: { id: HypothesisId; reason: string } | null;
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
      return "이 사례는 연결 구조와 소스 주파수를 고정합니다. 화면의 주기·진폭 변화만으로 연결이나 실제 주파수가 달라졌다고 결론낼 수 없습니다.";
    case "source":
      return "이 비교에서는 신호원 설정과 회로의 물리값을 함께 확인해야 합니다. 읽기값 또는 화면만 달라지고 실제 전압이 유지된다면 신호원 변화 가설은 지지되지 않습니다. 이 사례의 통제 변수와 물리값 열을 확인하세요.";
    case "measurement":
      return "측정 보정만의 문제라면 물리값은 유지되어야 합니다. 실제 전압·이득이 함께 달라지거나 읽기값은 그대로인데 표시 좌표만 달라지면 이 설명만으로는 부족합니다.";
    case "display":
      return "표시만의 문제라면 물리값과 전체 파형 읽기값이 유지되어야 합니다. 두 열의 수치 변화가 있으면 화면 눈금만으로 설명할 수 없습니다.";
    case "component":
      return "이 사례에서 바뀐 통제 변수는 실제 R/C가 아닙니다. 부품값이 고정된 비교에서도 읽기나 화면이 변하면 공차만으로는 설명할 수 없습니다.";
    case "insufficient":
      return "확인 전 판단 보류는 타당합니다. 하지만 모델 조건을 확인하고 한 변수 실험으로 비교값이 변한 뒤에는 그 근거를 사용해 더 구체적인 원인 가설을 세울 수 있습니다.";
  }
}
