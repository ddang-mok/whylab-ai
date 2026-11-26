import { describe, it, expect } from "vitest";
import { instruments } from "../registry";
import {
  allFacts,
  knowledgeRegistry,
  knowledgeForInstrument,
} from "./registry";
import { sourceRegistry } from "./sources";
import {
  modelFeatures,
  type AnyTechnicalFact,
  type SourceRecord,
  type Feature,
} from "./types";
import {
  hasVerifiedEvidence,
  isOfficialSourceURL,
  scopeInputPolicy,
} from "./verification";
import { glossary } from "./glossary";
const fixtureSource: SourceRecord = {
  id: "test-only",
  referenceModels: ["E36312A"],
  officialURL: "https://www.keysight.com/test-only",
  kind: "datasheet",
  documentTitle: "TEST FIXTURE ONLY — not an actual reviewed document",
  revision: null,
  section: null,
  status: "reviewed",
  accessedOn: "2026-11-23",
  note: "Synthetic metadata test, never published as real evidence",
};
const fixtureFact: AnyTechnicalFact = {
  ...knowledgeRegistry.E36312A.facts[1],
  sourceId: "test-only",
  sourceSection: "TEST section",
  verificationStatus: "verified",
  verificationDate: "2026-11-23",
  value: { kind: "range", minimum: 0, maximum: 1, unit: "test-unit" },
  reason: null,
};
describe("instrument model and feature registry", () => {
  it("maps exactly the four existing public categories to the required internal models", () => {
    expect(Object.keys(knowledgeRegistry)).toEqual(
      expect.arrayContaining(["E36312A", "DSOX1204G", "34461A", "33512B"]),
    );
    expect(Object.keys(knowledgeRegistry)).toHaveLength(4);
    for (const instrument of instruments) {
      const p = knowledgeForInstrument(instrument.id);
      expect(p?.publicCategory).toBe(instrument.name);
      expect(p?.facts.map((f) => f.feature)).toEqual(
        modelFeatures[p!.referenceModel],
      );
    }
    expect(knowledgeForInstrument("missing")).toBeUndefined();
    expect(knowledgeForInstrument("digital-multimeter")?.referenceModel).toBe(
      "34461A",
    );
    expect(knowledgeForInstrument("function-generator")?.referenceModel).toBe(
      "33512B",
    );
  });
  it("has distinct IDs, resolvable official discovery records, conditions and limitations", () => {
    expect(allFacts).toHaveLength(33);
    expect(new Set(allFacts.map((f) => f.id)).size).toBe(allFacts.length);
    for (const fact of allFacts) {
      const source = sourceRegistry.find((s) => s.id === fact.sourceId);
      expect(source?.referenceModels).toContain(fact.referenceModel);
      expect(isOfficialSourceURL(source!.officialURL)).toBe(true);
      expect(fact.educationKo.length).toBeGreaterThan(20);
      expect(fact.conditions.length).toBeGreaterThan(20);
      expect(fact.simulationLimitations.length).toBeGreaterThan(20);
    }
  });
  it("does not promote blocked documents or invent operating limits", () => {
    for (const f of allFacts) {
      expect(f.verificationStatus).toBe("unverified");
      expect(f.value).toBeNull();
      expect(f.verificationDate).toBeNull();
      expect(hasVerifiedEvidence(f)).toBe(false);
    }
    expect(
      sourceRegistry.every(
        (s) => s.status === "unavailable" && s.documentTitle === null,
      ),
    ).toBe(true);
  });
  it("separates scope input, generator load reference and generator output impedance", () => {
    expect(scopeInputPolicy).toMatchObject({
      inputResistanceOhm: 1_000_000,
      native50OhmToggle: false,
      officialVerification: "pending",
      provenance: "project-requirement",
    });
    expect(modelFeatures.DSOX1204G).toContain("input-impedance");
    expect(modelFeatures.DSOX1204G).not.toContain("load-reference");
    expect(modelFeatures.DSOX1204G).not.toContain("native-50ohm-toggle");
    expect(
      knowledgeRegistry["33512B"].facts.find(
        (f) => f.feature === "load-reference",
      )?.id,
    ).not.toBe(
      knowledgeRegistry["33512B"].facts.find(
        (f) => f.feature === "output-impedance",
      )?.id,
    );
  });
  it("has unique Korean glossary terms and distinguishes resolution from accuracy", () => {
    expect(new Set(glossary.map((t) => t.id)).size).toBe(glossary.length);
    expect(glossary).toHaveLength(25);
    expect(glossary.find((t) => t.id === "resolution")?.limitationKo).toContain(
      "정확도",
    );
    expect(
      glossary.find((t) => t.id === "load-reference")?.limitationKo,
    ).toContain("네이티브 50 Ω 입력을 뜻하지 않습니다");
  });
});
describe("verification metadata gate (synthetic fixtures only)", () => {
  it("requires reviewed official document evidence and an exact section, not a discovery URL", () => {
    expect(hasVerifiedEvidence(fixtureFact, [fixtureSource])).toBe(true);
    for (const source of [
      { ...fixtureSource, kind: "discovery" as const },
      { ...fixtureSource, status: "unavailable" as const },
      { ...fixtureSource, documentTitle: null },
      { ...fixtureSource, referenceModels: ["34461A" as const] },
      {
        ...fixtureSource,
        officialURL: "https://keysight.com.evil.example/doc",
      },
    ])
      expect(hasVerifiedEvidence(fixtureFact, [source])).toBe(false);
    expect(
      hasVerifiedEvidence({ ...fixtureFact, sourceSection: null }, [
        fixtureSource,
      ]),
    ).toBe(false);
    expect(hasVerifiedEvidence(fixtureFact, [])).toBe(false);
  });
  it("rejects invalid dates, reversed ranges and nonfinite values", () => {
    expect(
      hasVerifiedEvidence({ ...fixtureFact, verificationDate: "2026-02-30" }, [
        fixtureSource,
      ]),
    ).toBe(false);
    expect(
      hasVerifiedEvidence({ ...fixtureFact, verificationDate: "2026-11-24" }, [
        fixtureSource,
      ]),
    ).toBe(false);
    expect(
      hasVerifiedEvidence(
        {
          ...fixtureFact,
          value: { kind: "range", minimum: 10, maximum: 1, unit: "test" },
        },
        [fixtureSource],
      ),
    ).toBe(false);
    expect(
      hasVerifiedEvidence(
        {
          ...fixtureFact,
          value: { kind: "number", value: Infinity, unit: "test" },
        },
        [fixtureSource],
      ),
    ).toBe(false);
  });
  it("rejects a native 50 Ohm scope impedance even with otherwise valid metadata", () => {
    const scope: AnyTechnicalFact = {
      ...knowledgeRegistry.DSOX1204G.facts[5],
      sourceId: "test-only",
      sourceSection: "TEST",
      verificationStatus: "verified",
      verificationDate: "2026-11-23",
      value: { kind: "number", value: 50, unit: "Ω" },
      reason: null,
    };
    const source = {
      ...fixtureSource,
      referenceModels: ["DSOX1204G" as const],
    };
    expect(hasVerifiedEvidence(scope, [source])).toBe(false);
    expect(
      hasVerifiedEvidence(
        { ...scope, value: { kind: "number", value: 1_000_000, unit: "Ω" } },
        [source],
      ),
    ).toBe(true);
  });
  it("rejects unofficial, insecure and credential-bearing source locators", () => {
    for (const url of [
      "http://www.keysight.com/a",
      "https://www.keysight.com.evil.example/a",
      "https://user@www.keysight.com/a",
      "https://www.keysight.com:444/a",
      "not a url",
    ])
      expect(isOfficialSourceURL(url)).toBe(false);
  });
});
// Compile-time contract: model-specific capabilities cannot be cross-mapped.
function featureTypeContract() {
  // @ts-expect-error Generator load reference is not an oscilloscope input feature.
  const invalid: Feature<"DSOX1204G"> = "load-reference";
  return invalid;
}
void featureTypeContract;
