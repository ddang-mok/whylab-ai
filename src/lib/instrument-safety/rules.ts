import { canonical } from "@/lib/i18n/canonical";
import type {
  Observation,
  RiskFactor,
  RuleResult,
  SafetyOutcome,
  SafetyScenario,
} from "./types";
export const outcomeLabels: Record<SafetyOutcome, string> = {
  "no-modeled-warning": canonical("m1086"),
  "potential-hazard": canonical("m1087"),
  "additional-information": canonical("m1088"),
  "instructor-review": canonical("m0646"),
};
const rules: {
  factor: RiskFactor;
  outcome: "potential-hazard" | "instructor-review";
  message: string;
}[] = [
  {
    factor: "pe-bypass",
    outcome: "instructor-review",
    message: canonical("m1089"),
  },
  {
    factor: "damaged-equipment",
    outcome: "instructor-review",
    message: canonical("m1090"),
  },
  {
    factor: "external-output-voltage",
    outcome: "instructor-review",
    message: canonical("m1091"),
  },
  {
    factor: "resistance-energized",
    outcome: "instructor-review",
    message: canonical("m1092"),
  },
  ...(
    [
      "incorrect-mode",
      "reference-uncertain",
      "active-output-change",
      "polarity-error",
      "short-circuit",
      "amplitude-offset-limit",
    ] as const
  ).map((factor) => ({
    factor,
    outcome: "potential-hazard" as const,
    message: {
      "incorrect-mode": canonical("m1093"),
      "reference-uncertain": canonical("m1094"),
      "active-output-change": canonical("m1095"),
      "polarity-error": canonical("m1096"),
      "short-circuit": canonical("m1097"),
      "amplitude-offset-limit": canonical("m1098"),
    }[factor],
  })),
];
const rank: Record<SafetyOutcome, number> = {
  "no-modeled-warning": 0,
  "additional-information": 1,
  "potential-hazard": 2,
  "instructor-review": 3,
};
/** Evaluates a bounded virtual model. Unknown evidence defaults to a warning, never an operating clearance. */
export function evaluateSafety(
  observations: Partial<Record<RiskFactor, Observation>>,
  missingVerifiedEvidence = true,
  needsInstructorReview = false,
): RuleResult {
  let outcome: SafetyOutcome = "no-modeled-warning";
  const messages: string[] = [];
  function add(next: SafetyOutcome, message: string) {
    if (rank[next] > rank[outcome]) outcome = next;
    messages.push(message);
  }
  if (
    Object.keys(observations).length === 0 ||
    Object.values(observations).some((x) => x === "unknown")
  )
    add("additional-information", canonical("m1099"));
  if (missingVerifiedEvidence)
    add("additional-information", canonical("m1100"));
  for (const rule of rules)
    if (observations[rule.factor] === "present")
      add(rule.outcome, rule.message);
  for (const key of [
    "rating-unknown",
    "protection-unknown",
    "category-unknown",
  ] as const)
    if (observations[key] === "present")
      add("additional-information", canonical("m1101"));
  if (needsInstructorReview) add("instructor-review", canonical("m1102"));
  if (!messages.length) messages.push(canonical("m1103"));
  messages.push(canonical("m1104"));
  return {
    outcome,
    messages,
  };
}
export function gradeScenario(
  scenario: SafetyScenario,
  hazards: readonly string[],
  reasonId: string,
): boolean {
  return (
    new Set(hazards).size === hazards.length &&
    hazards.length === scenario.correctHazards.length &&
    hazards.every((h) => scenario.correctHazards.includes(h)) &&
    reasonId === scenario.correctReason
  );
}
