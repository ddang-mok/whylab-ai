export const stages = [
  "observation",
  "interpretation",
  "hypothesis",
  "verification",
  "reflection",
] as const;
export type Stage = (typeof stages)[number];
export const stageLabels: Record<Stage, string> = {
  observation: "관찰",
  interpretation: "해석",
  hypothesis: "가설",
  verification: "검증",
  reflection: "성찰",
};
export const questions = {
  observation: {
    stage: "observation",
    text: "예측과 비교할 때 가장 먼저 눈에 들어온 관찰은 무엇인가요?",
  },
  observation_setting: {
    stage: "observation",
    text: "관찰한 값과 그때의 계측기 설정을 어떻게 구분해 기록할 수 있을까요?",
  },
  interpretation: {
    stage: "interpretation",
    text: "그 관찰이 생긴 이유로 어떤 가능성을 먼저 생각했나요?",
  },
  interpretation_layers: {
    stage: "interpretation",
    text: "회로의 물리적 변화와 측정·표시 설정의 영향 중 어떤 근거로 구분할 수 있을까요?",
  },
  hypothesis: {
    stage: "hypothesis",
    text: "한 조건을 바꾸었을 때 예상되는 결과를 포함해 가설을 어떻게 세울 수 있을까요?",
  },
  hypothesis_control: {
    stage: "hypothesis",
    text: "가설을 시험하려면 어떤 조건을 고정하고 어떤 변수만 바꾸고 싶나요?",
  },
  verification: {
    stage: "verification",
    text: "어떤 관찰이 가설을 지지하거나 반박하며 그 근거는 무엇인가요?",
  },
  verification_missing: {
    stage: "verification",
    text: "결론을 내리기 전에 추가로 확인해야 할 정보는 무엇인가요?",
  },
  reflection: {
    stage: "reflection",
    text: "이번 근거로 설명을 어떻게 수정했고 아직 무엇이 불확실한가요?",
  },
  reflection_next: {
    stage: "reflection",
    text: "다음 실험에서는 어떤 조건을 바꾸어 이해를 더 확인하고 싶나요?",
  },
} as const satisfies Record<string, { stage: Stage; text: string }>;
export const hints = {
  separate: "관찰한 사실, 사용한 모델 가정, 자신의 해석을 따로 적어 보세요.",
  control: "나머지 조건을 고정하고 한 변수만 바꾼 관찰을 비교해 보세요.",
  limits:
    "값이 없거나 측정이 차단된 경우에는 임의의 숫자로 채우지 말고 필요한 정보를 먼저 확인해 보세요.",
} as const;
export const misconceptions = {
  axes: "화면 눈금과 물리 신호를 혼동할 가능성이 있습니다. 같은 조건에서 물리값과 표시 좌표를 나누어 확인해 보세요.",
  ohms: "전류 제한에서 옴의 법칙이 깨진다고 해석했을 가능성이 있습니다. 같은 실행의 실제 전압과 전류를 함께 확인해 보세요.",
  specification:
    "장비 기능을 단정하기 전에 공식 근거의 검증 상태를 확인해 보세요. 교육용 모델의 설정은 제조사 사양과 다릅니다.",
} as const;
export const feedbackText = {
  pending: "이 영역은 아직 대화 근거가 부족합니다.",
  developing: "설명을 구체화할 관찰이나 조건을 더 연결해 보세요.",
  separate: "관찰한 사실과 자신의 해석을 나누어 표현해 보세요.",
  testable: "어떤 변화가 가설을 반박할지도 함께 적어 보세요.",
  evidence: "관찰의 조건과 비교 근거가 가설에 어떻게 연결되는지 확인해 보세요.",
  uncertainty: "배운 점과 남은 불확실성을 구분해 보세요.",
} as const;
export const axes = [
  "observation",
  "theory",
  "hypothesis",
  "evidence",
  "reflection",
] as const;
export type QuestionId = keyof typeof questions;
