import type {
  Observation,
  RiskFactor,
  RuleResult,
  SafetyOutcome,
  SafetyScenario,
} from "./types";
export const outcomeLabels: Record<SafetyOutcome, string> = {
  "no-modeled-warning": "모델상 경고 미검출",
  "potential-hazard": "잠재 위험 식별",
  "additional-information": "추가 정보 필요",
  "instructor-review": "강사 검토 필요",
};
const rules: {
  factor: RiskFactor;
  outcome: "potential-hazard" | "instructor-review";
  message: string;
}[] = [
  {
    factor: "pe-bypass",
    outcome: "instructor-review",
    message:
      "보호 접지 우회는 허용되지 않습니다. 실습을 멈추고 강사에게 확인하세요.",
  },
  {
    factor: "damaged-equipment",
    outcome: "instructor-review",
    message: "장비·커넥터 손상 징후는 중단 및 담당 강사 검토 사유입니다.",
  },
  {
    factor: "external-output-voltage",
    outcome: "instructor-review",
    message:
      "출력단에 외부 전압의 영향이 있습니다. 허용 조건을 추측하지 마세요.",
  },
  {
    factor: "resistance-energized",
    outcome: "instructor-review",
    message:
      "저항 관찰 대상의 외부·저장 에너지 가능성은 강사 검토가 필요합니다.",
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
      "incorrect-mode": "측정 목적과 모드·단자의 불일치가 있습니다.",
      "reference-uncertain":
        "측정 기준 관계를 추측해 위험한 경로가 생길 수 있습니다.",
      "active-output-change":
        "활성 출력 상태를 고려하지 않은 변경 위험이 있습니다.",
      "polarity-error": "극성 불일치로 부하 손상이 생길 수 있습니다.",
      "short-circuit": "의도하지 않은 낮은 저항 경로의 위험이 있습니다.",
      "amplitude-offset-limit":
        "진폭과 오프셋 조합의 부하 한계 초과가 식별되었습니다.",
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
    add(
      "additional-information",
      "미확인 조건이 있습니다. 추가 정보를 확인하기 전에는 적합성을 판단하지 않습니다.",
    );
  if (missingVerifiedEvidence)
    add("additional-information", "적용 정격·모델별 공식 근거가 미확인입니다.");
  for (const rule of rules)
    if (observations[rule.factor] === "present")
      add(rule.outcome, rule.message);
  for (const key of [
    "rating-unknown",
    "protection-unknown",
    "category-unknown",
  ] as const)
    if (observations[key] === "present")
      add("additional-information", "정격·보호·측정 범주 정보가 부족합니다.");
  if (needsInstructorReview)
    add(
      "instructor-review",
      "이해가 불확실하거나 강사에게 확인할 질문이 남아 있습니다.",
    );
  if (!messages.length)
    messages.push(
      "입력된 가상 조건과 구현된 규칙 범위에서만 경고가 검출되지 않았습니다.",
    );
  messages.push("모델 결과는 실제 장비의 안전 검증이나 실험 허가가 아닙니다.");
  return { outcome, messages };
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
