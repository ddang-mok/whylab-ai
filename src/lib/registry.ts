import type {
  LabModule,
  InstrumentDefinition,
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
  {
    id: "breadboard-tutor",
    subject: "electrical",
    title: "Breadboard Tutor",
    href: "/lab/breadboard",
  },
  {
    id: "prelab-preview",
    subject: "electrical",
    title: "Pre-Lab Preview",
    href: "/prelab",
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
export { safetyLessons } from "./safety";
export const dcExperiment: ExperimentDefinition = {
  id: "ideal-dc",
  title: "직류 저항 회로: 예측과 관찰",
  assumptions: [
    "이상적인 직류 전원과 저항",
    "잡음·온도 변화·배선 저항·계측기 부하 제외",
    "실제 장비 모델의 동작이나 정격을 재현하지 않음",
  ],
};
