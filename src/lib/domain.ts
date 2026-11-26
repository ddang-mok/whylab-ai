export interface LabModule {
  id: string;
  subject: string;
  title: string;
  href: string;
}
export interface InstrumentDefinition {
  id: string;
  name: string;
  principle: string;
  quantity: string;
}
export interface InstrumentConfiguration {
  instrumentId: string;
  settings: Record<string, number | string>;
}
export interface SafetyLesson {
  id: string;
  title: string;
  content: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  scenario: string;
  visual: string;
  concepts: { label: string; description: string }[];
}
export interface ExperimentDefinition {
  id: string;
  title: string;
  assumptions: string[];
}
export interface SimulationInput {
  voltageV: number;
  resistanceOhm: number;
}
export interface SimulationResult {
  currentA: number;
  powerW: number;
  assumptions: string[];
}
export interface StudentPrediction {
  currentMA: string;
  reason: string;
}
export interface ReflectionSession {
  id: string;
  createdAt: string;
  observation: string;
  hypothesis: string;
  evidence: string;
  conclusion: string;
  source: "self";
}
