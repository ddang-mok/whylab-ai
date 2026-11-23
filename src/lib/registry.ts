import type {
  LabModule,
  InstrumentDefinition,
  SafetyLesson,
  ExperimentDefinition,
} from "./domain";
export const moduleRegistry: readonly LabModule[] = [
  {
    id: "electrical-safety",
    subject: "electrical",
    title: "안전 아카데미",
    href: "/safety",
  },
  {
    id: "electrical-instruments",
    subject: "electrical",
    title: "계측기 아카데미",
    href: "/instruments",
  },
  {
    id: "dc-resistor",
    subject: "electrical",
    title: "가상 실험실",
    href: "/lab",
  },
];
export const instruments: readonly InstrumentDefinition[] = [
  {
    id: "dc-power-supply",
    name: "DC Power Supply",
    principle:
      "직류 전원을 공급합니다. 설정 전압과 실제 출력은 부하와 전류 제한 조건에 따라 달라질 수 있습니다.",
    quantity: "전압 · 전류 제한",
  },
  {
    id: "oscilloscope",
    name: "Oscilloscope",
    principle:
      "시간에 따른 전압 변화를 관찰합니다. 시간축과 전압축 설정은 신호가 화면에 표현되는 방식을 바꿉니다.",
    quantity: "전압 · 시간",
  },
  {
    id: "digital-multimeter",
    name: "Digital Multimeter",
    principle:
      "측정 모드에 따라 전압, 전류 또는 저항을 관찰합니다. 입력 단자와 측정 모드의 의미를 먼저 이해해야 합니다.",
    quantity: "전압 · 전류 · 저항",
  },
  {
    id: "function-generator",
    name: "Function Generator",
    principle:
      "시간에 따라 변하는 신호를 만듭니다. 진폭과 주파수는 각각 신호의 크기와 반복 속도를 나타냅니다.",
    quantity: "진폭 · 주파수",
  },
];
export const safetyLessons: readonly SafetyLesson[] = [
  {
    id: "110v",
    title: "110 V 기초",
    content:
      "110 V는 이 학습에서 쓰는 교육용 분류입니다. 실제 공급 전압과 허용 입력 범위는 지역과 장비에 따라 다릅니다. 낮은 분류라고 감전 위험이 없는 것은 아닙니다. 장비 명판과 공식 설명서를 확인하고 실습은 담당자의 안전 절차를 따릅니다.",
    question: "110 V 분류의 장비를 판단할 때 먼저 확인할 근거는?",
    options: [
      "장비 명판과 공식 입력 정격",
      "전압 분류가 낮으므로 안전하다는 추측",
    ],
    answer: 0,
    explanation:
      "분류명은 실제 허용 범위나 안전을 보증하지 않습니다. 명판과 설명서의 정격이 기준입니다.",
  },
  {
    id: "220v",
    title: "220 V 기초",
    content:
      "220 V도 정확한 입력 정격을 대신하지 않는 교육용 분류입니다. 공급 조건이 장비 정격과 맞지 않으면 손상과 위험이 생길 수 있습니다. 외형이나 플러그 모양만으로 호환성을 판단할 수 없습니다. 이 수업은 실제 전원 배선 방법을 제공하지 않습니다.",
    question: "플러그 모양이 같으면 정격도 같을까요?",
    options: ["항상 같다", "아니다. 명판과 공식 사양을 확인한다"],
    answer: 1,
    explanation:
      "기계적인 모양만으로 전압, 주파수, 보호 조건을 판단할 수 없습니다.",
  },
  {
    id: "grounding",
    title: "L / N / PE와 접지",
    content:
      "L은 전원 회로의 선 도체, N은 중성선, PE는 보호 접지입니다. N을 만져도 안전하다고 가정해서는 안 됩니다. PE는 고장 시 보호를 위한 경로이며 우회하거나 제거하면 안 됩니다. 섀시 접지와 신호 기준점은 역할이 다르고 장비 내부에서 연결될 수도 있으므로 독립적이라고 가정하지 않습니다.",
    question: "보호 접지와 신호 기준점에 대한 올바른 태도는?",
    options: [
      "서로 독립적이라고 항상 가정한다",
      "역할과 연결 관계를 공식 설명서로 확인한다",
    ],
    answer: 1,
    explanation:
      "기준점 간 연결은 측정과 보호에 영향을 줍니다. 보호 접지는 우회하지 않습니다.",
  },
  {
    id: "protection",
    title: "장비와 측정 보호",
    content:
      "측정 모드, 입력 단자, 프로브 및 장비 정격을 이해해야 합니다. 허용 전압만으로 모든 측정 환경의 적합성을 판단할 수는 없습니다. 측정 범주와 액세서리의 조건도 중요합니다. 손상되거나 정격이 불명확한 장비는 사용하지 말고 담당자에게 확인합니다.",
    question: "입력 정격을 모르는 장비는 어떻게 할까요?",
    options: [
      "사용을 멈추고 담당자에게 확인한다",
      "작은 값부터 실제로 연결해 본다",
    ],
    answer: 0,
    explanation: "추측을 통한 실제 연결로 안전을 시험하지 않습니다.",
  },
  {
    id: "prelab",
    title: "실험 전 안전 점검",
    content:
      "실험 목적, 장비 정격, 보호 기능, 측정 모드, 중단 절차를 먼저 설명할 수 있어야 합니다. 이 플랫폼의 학습 완료 표시는 실제 장비의 안전 인증이나 실험 허가가 아닙니다. 실제 실습에는 현장 담당자의 감독과 절차가 필요합니다.",
    question: "이 학습을 마치면 실제 장비가 안전하다고 인증되나요?",
    options: [
      "아니요. 실제 현장 절차와 감독이 별도로 필요합니다",
      "네. 학습 기록이 장비 안전을 인증합니다",
    ],
    answer: 0,
    explanation:
      "학습 기록은 이해 확인에 한정됩니다. 실제 장비나 작업의 안전을 보증하지 않습니다.",
  },
];
export const dcExperiment: ExperimentDefinition = {
  id: "ideal-dc",
  title: "직류 저항 회로: 예측과 관찰",
  assumptions: [
    "이상적인 직류 전원과 저항",
    "잡음·온도 변화·배선 저항·계측기 부하 제외",
    "실제 장비 모델의 동작이나 정격을 재현하지 않음",
  ],
};
