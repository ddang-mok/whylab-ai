import { it, expect } from "vitest";
import ko from "./messages/ko.json" with { type: "json" };
import en from "./messages/en.json" with { type: "json" };
import { resolveLocale } from "./locale";
import { canonical } from "./canonical";
import { message, translate, translateRecord } from "./translate";
import { runRC, runDC, defaultConfig } from "../experiments/run";
import { buildContext } from "../tutor/context";
import { offlineDecision, detectMisconception } from "../tutor/engine";
import { requestSchema, type TutorRequest } from "../tutor/contracts";
it("keeps complete bilingual resources, matching placeholders, exact identifiers and units", () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(ko).sort());
  for (const [key, value] of Object.entries(ko)) {
    const english = en[key as keyof typeof en];
    expect(english.trim()).not.toBe("");
    expect(english).not.toMatch(/[가-힣]/);
    expect([...english.matchAll(/\{p\d+\}/g)].map((m) => m[0]).sort()).toEqual(
      [...value.matchAll(/\{p\d+\}/g)].map((m) => m[0]).sort(),
    );
  }
  const meanings = new Map<string, string>();
  for (const [id, source] of Object.entries(ko)) {
    const english = en[id as keyof typeof en].toLowerCase().trim();
    if (meanings.has(source)) expect(english, id).toBe(meanings.get(source));
    meanings.set(source, english);
  }
  expect(() => message("missing", "en")).toThrow("MISSING_TRANSLATION");
  expect(translate(canonical("m0114", { p0: "A.a5" }), "en")).toBe("Hole A.a5");
  expect(
    translateRecord(
      {
        id: "rc-low-pass",
        value: 1.234,
        unit: "Vpp",
        label: canonical("m0242"),
      },
      "en",
    ),
  ).toEqual({ id: "rc-low-pass", value: 1.234, unit: "Vpp", label: "Gain" });
});
it("prefers supported saved choices, then browser preference, with deterministic fallback", () => {
  expect(resolveLocale("ko", "en-US")).toBe("ko");
  expect(resolveLocale("en", "ko-KR")).toBe("en");
  expect(resolveLocale(undefined, "fr-FR,en-US;q=0.8,ko;q=0.4")).toBe("en");
  expect(resolveLocale("invalid", "de-DE")).toBe("ko");
  expect(resolveLocale(undefined, "en;q=0,ko;q=0.2")).toBe("ko");
});
it("preserves safety prohibitions and conceptual scope in both languages", () => {
  const warning = message("m1393", "en");
  expect(warning).toContain("not actual equipment safety verification");
  expect(warning).toContain("No live mains probing");
  expect(warning).toContain("protective-earth bypass");
  expect(message("m1439", "en")).toContain("N is not guaranteed safe to touch");
  expect(message("m1475", "en")).toContain("OFF does not mean energy removed");
  expect(message("m0870", "en")).toContain("no native 50 Ω input");
});
it("uses the same deterministic science and Socratic decisions for either language", () => {
  const config = defaultConfig(),
    rc = runRC(config),
    dc = runDC(config);
  const context = {
    kind: "experiment" as const,
    id: "rc-low-pass" as const,
    config,
    prediction: {
      first: ".8",
      second: "-30",
      reason: "student-written prediction",
    },
  };
  const request: TutorRequest = {
    context,
    stage: "observation",
    intent: "start",
    hintLevel: 0,
    answers: [],
    locale: "ko",
  };
  const c = buildContext(context);
  expect(offlineDecision({ ...request, locale: "en" }, c)).toEqual(
    offlineDecision(request, c),
  );
  expect(runRC(config)).toEqual(rc);
  expect(runDC(config)).toEqual(dc);
  expect(
    requestSchema.safeParse({ ...request, locale: "unsupported" }).success,
  ).toBe(false);
  expect(
    requestSchema.safeParse({ ...request, locale: undefined }).success,
  ).toBe(true);
  expect(message("m1492", "en")).toContain("?");
  expect(message("m1504", "en")).toContain(
    "do not fill it with an invented number",
  );
});
it("recognizes English misconceptions without penalizing explicit correct negations", () => {
  expect(detectMisconception("CC breaks Ohm's law.")).toBe("ohms");
  expect(detectMisconception("CC does not break Ohm's law.")).toBeNull();
  expect(detectMisconception("Volts/div increases actual voltage.")).toBe(
    "axes",
  );
  expect(
    detectMisconception("Volts/div does not change physical voltage."),
  ).toBeNull();
  expect(
    detectMisconception("The scope has a native 50 ohm input toggle."),
  ).toBe("specification");
  expect(
    detectMisconception("The scope has no native 50 ohm input."),
  ).toBeNull();
});

it("keeps instructor-review cautions equivalent for English and Korean energy concerns", async () => {
  const { safetyCautions } = await import("../prelab/model");
  for (const notes of [
    "고전압 회로",
    "high voltage circuit",
    "보호 접지 우회",
    "bypass protective earth",
    "unknown supply",
    "전원 불명",
  ])
    expect(safetyCautions(notes).instructor).toBe(true);
});
