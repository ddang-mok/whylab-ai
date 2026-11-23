import type {
  ScopeChannel,
  Trigger,
  MeterSettings,
} from "../virtual-instruments/models";
export const experimentIds = ["rc-low-pass", "dc-ohms-law"] as const;
export type ExperimentId = (typeof experimentIds)[number];
export interface ExperimentConfig {
  resistance: number;
  capacitance: number;
  frequency: number;
  vpp: number;
  offset: number;
  enabled: boolean;
  loadReference: "high-z" | "50-ohm";
  sourceResistance: 0 | 50;
  scopeLoading: boolean;
  voltage: number;
  currentLimit: number;
  scope: ScopeChannel;
  trigger: Trigger;
  meter: MeterSettings;
}
export interface Prediction {
  first: string;
  second: string;
  reason: string;
}
export interface Reflection {
  hypothesis: string;
  evidence: string;
  explanation: string;
  nextTest: string;
}
export interface ExperimentState {
  version: 1;
  step: number;
  config: ExperimentConfig;
  prediction: Prediction;
  predictionKey: string | null;
  runConfig: ExperimentConfig | null;
  runPrediction: Prediction | null;
  runDate: string | null;
  reflection: Reflection;
  saved: boolean;
}
export const experiments = [
  {
    id: "rc-low-pass",
    title: "RC 저역통과 필터",
    equipment: "Function Generator · Oscilloscope · R · C",
    objective: "주파수 응답, 차단 주파수, 이득, 위상, 시정수를 연결합니다.",
  },
  {
    id: "dc-ohms-law",
    title: "DC 전원과 옴의 법칙",
    equipment: "DC Power Supply · Digital Multimeter · R",
    objective: "V = IR, 설정 전압과 실제 출력, CV/CC와 측정 구성을 연결합니다.",
  },
] as const;
