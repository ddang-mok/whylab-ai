import type {
  AnyTechnicalFact,
  SourceRecord,
  SpecificationValue,
} from "./types";
import { modelFeatures } from "./types";
import { sourceRegistry } from "./sources";
// User-specified design invariant; NOT an official-document verification record.
export const scopeInputPolicy = {
  referenceModel: "DSOX1204G",
  inputResistanceOhm: 1_000_000,
  native50OhmToggle: false,
  provenance: "project-requirement",
  officialVerification: "pending",
} as const;
const officialHosts = new Set([
  "www.keysight.com",
  "keysight.com",
  "helpfiles.keysight.com",
  "docs.keysight.com",
  "literature.cdn.keysight.com",
]);
export function isOfficialSourceURL(url: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" &&
      officialHosts.has(u.hostname) &&
      !u.username &&
      !u.password &&
      !u.port
    );
  } catch {
    return false;
  }
}
function validDate(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
function validValue(value: SpecificationValue): boolean {
  switch (value.kind) {
    case "number":
      return Number.isFinite(value.value) && !!value.unit.trim();
    case "range":
      return (
        Number.isFinite(value.minimum) &&
        Number.isFinite(value.maximum) &&
        value.minimum <= value.maximum &&
        !!value.unit.trim()
      );
    case "choices":
      return (
        value.values.length > 0 &&
        value.values.every((x) => !!x.trim()) &&
        new Set(value.values).size === value.values.length
      );
    case "text":
      return !!value.value.trim();
    default:
      return false;
  }
}
export function hasVerifiedEvidence(
  fact: AnyTechnicalFact,
  sources: readonly SourceRecord[] = sourceRegistry,
): boolean {
  if (
    fact.verificationStatus !== "verified" ||
    !validDate(fact.verificationDate) ||
    !validValue(fact.value) ||
    !fact.conditions.trim() ||
    !fact.simulationLimitations.trim()
  )
    return false;
  if (
    !(modelFeatures[fact.referenceModel] as readonly string[]).includes(
      fact.feature,
    )
  )
    return false;
  const source = sources.find((x) => x.id === fact.sourceId);
  if (
    !source ||
    source.status !== "reviewed" ||
    source.kind === "discovery" ||
    !isOfficialSourceURL(source.officialURL) ||
    !source.referenceModels.includes(fact.referenceModel) ||
    !source.documentTitle?.trim() ||
    !fact.sourceSection?.trim() ||
    !validDate(source.accessedOn) ||
    fact.verificationDate > source.accessedOn
  )
    return false;
  if (fact.referenceModel === "DSOX1204G" && fact.feature === "input-impedance")
    return (
      fact.value.kind === "number" &&
      fact.value.unit === "Ω" &&
      fact.value.value === scopeInputPolicy.inputResistanceOhm
    );
  return true;
}
export function formatSpecification(value: SpecificationValue): string {
  switch (value.kind) {
    case "number":
      return `${value.value} ${value.unit}`;
    case "range":
      return `${value.minimum}–${value.maximum} ${value.unit}`;
    case "choices":
      return value.values.join(" · ");
    case "text":
      return value.value;
  }
}
