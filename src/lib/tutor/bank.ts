import { canonical } from "@/lib/i18n/canonical";
export const stages = [
  "observation",
  "interpretation",
  "hypothesis",
  "verification",
  "reflection",
] as const;
export type Stage = (typeof stages)[number];
export const stageLabels: Record<Stage, string> = {
  observation: canonical("m0460"),
  interpretation: canonical("m1490"),
  hypothesis: canonical("m0462"),
  verification: canonical("m1491"),
  reflection: canonical("m0464"),
};
export const questions = {
  observation: {
    stage: "observation",
    text: canonical("m1492"),
  },
  observation_setting: {
    stage: "observation",
    text: canonical("m1493"),
  },
  interpretation: {
    stage: "interpretation",
    text: canonical("m1494"),
  },
  interpretation_layers: {
    stage: "interpretation",
    text: canonical("m1495"),
  },
  hypothesis: {
    stage: "hypothesis",
    text: canonical("m1496"),
  },
  hypothesis_control: {
    stage: "hypothesis",
    text: canonical("m1497"),
  },
  verification: {
    stage: "verification",
    text: canonical("m1498"),
  },
  verification_missing: {
    stage: "verification",
    text: canonical("m1499"),
  },
  reflection: {
    stage: "reflection",
    text: canonical("m1500"),
  },
  reflection_next: {
    stage: "reflection",
    text: canonical("m1501"),
  },
} as const satisfies Record<
  string,
  {
    stage: Stage;
    text: string;
  }
>;
export const hints = {
  separate: canonical("m1502"),
  control: canonical("m1503"),
  limits: canonical("m1504"),
} as const;
export const misconceptions = {
  axes: canonical("m1505"),
  ohms: canonical("m1506"),
  specification: canonical("m1507"),
} as const;
export const feedbackText = {
  pending: canonical("m1508"),
  developing: canonical("m1509"),
  separate: canonical("m1510"),
  testable: canonical("m1511"),
  evidence: canonical("m1512"),
  uncertainty: canonical("m1513"),
} as const;
export const axes = [
  "observation",
  "theory",
  "hypothesis",
  "evidence",
  "reflection",
] as const;
export type QuestionId = keyof typeof questions;
