export type InstrumentId =
  | "dc-power-supply"
  | "oscilloscope"
  | "digital-multimeter"
  | "function-generator";
export type RiskFactor =
  | "damaged-equipment"
  | "pe-bypass"
  | "reference-uncertain"
  | "incorrect-mode"
  | "rating-unknown"
  | "active-output-change"
  | "polarity-error"
  | "short-circuit"
  | "protection-unknown"
  | "category-unknown"
  | "resistance-energized"
  | "external-output-voltage"
  | "amplitude-offset-limit";
export type Observation = "present" | "absent" | "unknown";
export type SafetyOutcome =
  | "no-modeled-warning"
  | "potential-hazard"
  | "additional-information"
  | "instructor-review";
export interface RuleResult {
  outcome: SafetyOutcome;
  messages: string[];
}
export interface SafetyScenario {
  id: string;
  title: string;
  situation: string;
  affected: readonly string[];
  observations: Partial<Record<RiskFactor, Observation>>;
  hazards: readonly { id: string; label: string }[];
  correctHazards: readonly string[];
  reasons: readonly { id: string; label: string }[];
  correctReason: string;
  explanation: string;
  knowledgeFeatures: readonly string[];
}
export interface InstrumentSafetyModule {
  id: InstrumentId;
  title: string;
  topics: readonly { title: string; explanation: string }[];
  scenarios: readonly SafetyScenario[];
}
export const checklistIds = [
  "input-rating",
  "condition",
  "reference",
  "mode",
  "expected-range",
  "experiment-risk",
  "instructor-review",
] as const;
export type ChecklistId = (typeof checklistIds)[number];
export type ChecklistAnswer = "not-reviewed" | "understood" | "uncertain";
export interface TrainingState {
  version: 1;
  completedScenarios: string[];
  attempts: {
    scenarioId: string;
    hazards: string[];
    reasonId: string;
    correct: boolean;
  }[];
  checklist: Record<ChecklistId, ChecklistAnswer>;
  riskNotes: string;
  instructorNotes: string;
}
