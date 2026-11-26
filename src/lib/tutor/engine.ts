import { questions, stages, axes, type Stage } from "./bank";
import {
  decisionSchema,
  type TutorDecision,
  type TutorRequest,
  type TutorResponse,
} from "./contracts";
import type { TutorContext } from "./context";
export function detectMisconception(
  text: string,
): TutorDecision["misconceptionId"] {
  if (
    /(오실로스코프|스코프).*(50|오십).*(내장|전환|선택)/i.test(text) &&
    !/(없|아니|않|미지원)/.test(text)
  )
    return "specification";
  if (
    /CC.*옴.*(깨|성립하지)/i.test(text) &&
    !/(깨지지|깨지는.*아니|성립하지.*아니)/.test(text)
  )
    return "ohms";
  if (
    /(volts\/div|V\/div|눈금).*(실제|물리).*(증가|커진|커집)/i.test(text) &&
    !/(않|아니|유지)/.test(text)
  )
    return "axes";
  const english = text.toLowerCase();
  const negated =
    /\b(no|not|never|doesn't|isn't|cannot|can't|unchanged|maintain|preserv)\b/.test(
      english,
    );
  if (
    !negated &&
    /(oscilloscope|scope).*(50\s*(ohm|Ω)).*(native|switch|toggle|input)|native.*50\s*(ohm|Ω).*input/i.test(
      text,
    )
  )
    return "specification";
  if (
    !negated &&
    /cc.*ohm.*(break|fail|invalid)|cc.*(break|fail).*ohm/i.test(text)
  )
    return "ohms";
  if (
    !negated &&
    (/(volts\/div|v\/div|scale).*(actual|physical).*(increas|chang|amplif)/i.test(
      text,
    ) ||
      /(volts\/div|v\/div|scale).*(increas|chang|amplif).*(actual|physical).*volt/i.test(
        text,
      ))
  )
    return "axes";
  return null;
}
export function responseStage(r: TutorRequest): Stage {
  const index = stages.indexOf(r.stage);
  let previousStage = 0;
  for (const answer of r.answers) {
    if (stages.indexOf(answer.stage) < previousStage)
      throw new Error("INVALID_HISTORY");
    previousStage = stages.indexOf(answer.stage);
    const q = questions[answer.questionId as keyof typeof questions];
    if (!q || q.stage !== answer.stage || stages.indexOf(answer.stage) > index)
      throw new Error("INVALID_HISTORY");
  }
  for (let i = 0; i < index; i++)
    if (!r.answers.some((a) => a.stage === stages[i]))
      throw new Error("INVALID_HISTORY");
  if (r.intent === "start" && (r.stage !== "observation" || r.answers.length))
    throw new Error("INVALID_HISTORY");
  if (
    ["reply", "advance"].includes(r.intent) &&
    !r.answers.some((a) => a.stage === r.stage)
  )
    throw new Error("ANSWER_REQUIRED");
  return r.intent === "advance" ? stages[Math.min(index + 1, 4)] : r.stage;
}
export function offlineDecision(
  r: TutorRequest,
  c: TutorContext,
): TutorDecision {
  const stage = responseStage(r),
    last = r.answers.at(-1)?.text ?? "",
    misconception = detectMisconception(last);
  const questionId =
    stage === "observation"
      ? misconception
        ? "observation_setting"
        : "observation"
      : stage === "interpretation"
        ? misconception
          ? "interpretation_layers"
          : "interpretation"
        : stage === "hypothesis"
          ? r.answers.filter((a) => a.stage === stage).length
            ? "hypothesis_control"
            : "hypothesis"
          : stage === "verification"
            ? c.facts.some((f) => f.value === null)
              ? "verification_missing"
              : "verification"
            : r.intent === "reply"
              ? "reflection_next"
              : "reflection";
  const feedback: TutorDecision["feedback"] = {
    observation: "pending",
    theory: "pending",
    hypothesis: "pending",
    evidence: "pending",
    reflection: "pending",
  };
  axes.forEach((a, i) => {
    if (r.answers.some((v) => v.stage === stages[i]))
      feedback[a] = (
        [
          "separate",
          "developing",
          "testable",
          "evidence",
          "uncertainty",
        ] as const
      )[i];
  });
  return {
    stage,
    questionId,
    hintId:
      r.intent === "hint"
        ? (["separate", "control", "limits"] as const)[Math.min(r.hintLevel, 2)]
        : null,
    misconceptionId: misconception,
    feedback,
    evidenceIds: c.facts.slice(0, 2).map((f) => f.id),
    referenceIds: c.references.slice(0, 1).map((f) => f.id),
  };
}
export function validateDecision(
  raw: unknown,
  r: TutorRequest,
  c: TutorContext,
): TutorDecision {
  const d = decisionSchema.parse(raw);
  const allowedHint =
    r.intent === "hint"
      ? (["separate", "control", "limits"] as const)[Math.min(r.hintLevel, 2)]
      : null;
  if (d.hintId !== allowedHint) throw new Error("HINT_SEQUENCE_REJECTED");
  if (d.stage !== responseStage(r) || questions[d.questionId].stage !== d.stage)
    throw new Error("INVALID_PROVIDER_OUTPUT");
  if (
    d.evidenceIds.some((id) => !c.facts.some((f) => f.id === id)) ||
    d.referenceIds.some((id) => !c.references.some((f) => f.id === id)) ||
    new Set(d.evidenceIds).size !== d.evidenceIds.length
  )
    throw new Error("UNGROUNDED_OUTPUT");
  if (
    d.misconceptionId &&
    d.misconceptionId !== detectMisconception(r.answers.at(-1)?.text ?? "")
  )
    throw new Error("UNSUPPORTED_ASSESSMENT");
  axes.forEach((axis, i) => {
    if (
      !r.answers.some((a) => a.stage === stages[i]) &&
      d.feedback[axis] !== "pending"
    )
      throw new Error("PREMATURE_FEEDBACK");
  });
  return d;
}
export async function tutorResponse(
  r: TutorRequest,
  c: TutorContext,
  provider?: () => Promise<unknown>,
): Promise<TutorResponse> {
  const fallback = offlineDecision(r, c);
  if (!provider)
    return { mode: "offline", reason: "not-configured", decision: fallback };
  try {
    return {
      mode: "online",
      reason: null,
      decision: validateDecision(await provider(), r, c),
    };
  } catch (error) {
    const status =
      typeof error === "object" && error && "status" in error
        ? error.status
        : null;
    return {
      mode: "offline",
      reason:
        status === 429
          ? "provider-rate-limit"
          : "provider-unavailable-or-invalid-output",
      decision: fallback,
    };
  }
}
