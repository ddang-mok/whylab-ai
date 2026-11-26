import { canonical } from "@/lib/i18n/canonical";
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
    title: canonical("m0981"),
    equipment: "Function Generator · Oscilloscope · R · C",
    objective: canonical("m0982"),
  },
  {
    id: "dc-ohms-law",
    title: canonical("m0983"),
    equipment: "DC Power Supply · Digital Multimeter · R",
    objective: canonical("m0984"),
  },
] as const;
