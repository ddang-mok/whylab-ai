export const modelFeatures = {
  E36312A: [
    "channels",
    "voltage-setting",
    "current-setting",
    "current-limit",
    "cv-cc",
    "output-enable",
    "protection",
    "output-reference",
  ],
  DSOX1204G: [
    "vertical-scale",
    "horizontal-scale",
    "trigger",
    "probe-attenuation",
    "coupling",
    "input-impedance",
    "measurements",
    "display-vs-signal",
  ],
  "34461A": [
    "dc-voltage",
    "ac-voltage",
    "dc-current",
    "ac-current",
    "resistance",
    "input-terminals",
    "range",
    "resolution",
    "two-four-wire",
    "safety-limits",
  ],
  "33512B": [
    "waveform",
    "frequency",
    "amplitude",
    "dc-offset",
    "load-reference",
    "output-impedance",
    "channel-enable",
  ],
} as const;
export type ReferenceModel = keyof typeof modelFeatures;
export type Feature<M extends ReferenceModel> =
  (typeof modelFeatures)[M][number];
export type SpecificationValue =
  | { kind: "number"; value: number; unit: string }
  | { kind: "range"; minimum: number; maximum: number; unit: string }
  | { kind: "choices"; values: readonly string[] }
  | { kind: "text"; value: string };
export interface SourceRecord {
  id: string;
  referenceModels: readonly ReferenceModel[];
  officialURL: string;
  kind:
    | "discovery"
    | "user-guide"
    | "datasheet"
    | "safety-manual"
    | "product-specification"
    | "application-note";
  documentTitle: string | null;
  revision: string | null;
  section: string | null;
  status: "unavailable" | "reviewed";
  accessedOn: string;
  note: string;
}
interface FactBase<M extends ReferenceModel> {
  id: string;
  referenceModel: M;
  feature: Feature<M>;
  labelKo: string;
  educationKo: string;
  sourceId: string;
  simulationLimitations: string;
  // Conditions must identify channel, waveform, load, option, and other relevant dependencies.
  conditions: string;
  sourceSection: string | null;
}
export type TechnicalFact<M extends ReferenceModel = ReferenceModel> =
  FactBase<M> &
    (
      | {
          verificationStatus: "unverified";
          verificationDate: null;
          value: null;
          reason: string;
        }
      | {
          verificationStatus: "verified";
          verificationDate: string;
          value: SpecificationValue;
          reason: null;
        }
    );
export type AnyTechnicalFact = {
  [M in ReferenceModel]: TechnicalFact<M>;
}[ReferenceModel];
export interface InstrumentKnowledge<M extends ReferenceModel> {
  referenceModel: M;
  instrumentId: string;
  publicCategory: string;
  facts: readonly TechnicalFact<M>[];
}
export interface GlossaryTerm {
  id: string;
  english: string;
  korean: string;
  explanationKo: string;
  limitationKo: string;
}
