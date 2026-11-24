import { it, expect, vi, afterEach } from "vitest";
const mocks = vi.hoisted(() => ({ create: vi.fn(), options: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("openai", () => ({
  default: class {
    responses = { create: mocks.create };
    constructor(options: unknown) {
      mocks.options(options);
    }
  },
}));
import { createTutorDecision } from "../ai/reflection";
import { defaultConfig } from "../experiments/run";
import { buildContext } from "./context";
import { offlineDecision } from "./engine";
import type { TutorRequest } from "./contracts";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("uses configurable server-side model, strict schema, no response storage and validated context", async () => {
  vi.stubEnv("OPENAI_MODEL", "test-schema-model");
  vi.stubEnv("WHYLAB_OPENAI_API_KEY", "test-only-not-a-real-key");
  const r: TutorRequest = {
    context: {
      kind: "experiment",
      id: "dc-ohms-law",
      config: defaultConfig(),
      prediction: {
        first: "99999",
        second: "5",
        reason: "untrusted student prediction",
      },
    },
    stage: "observation",
    intent: "start",
    hintLevel: 0,
    answers: [],
  };
  const c = buildContext(r.context),
    d = offlineDecision(r, c);
  mocks.create.mockResolvedValue({ output_text: JSON.stringify(d) });
  expect(await createTutorDecision(r, c)).toEqual(d);
  expect(mocks.options).toHaveBeenCalledWith(
    expect.objectContaining({ maxRetries: 0, timeout: 15000 }),
  );
  const call = mocks.create.mock.calls[0][0];
  expect(call.model).toBe("test-schema-model");
  expect(call.store).toBe(false);
  expect(call.text.format.strict).toBe(true);
  expect(call.text.format.schema.additionalProperties).toBe(false);
  expect(call.text.format.schema.$schema).toBeUndefined();
  const input = JSON.parse(call.input);
  expect(
    input.context.facts.find((f: { id: string }) => f.id === "dc.voltage")
      .value,
  ).toBe(5);
  expect(input.context.references).toEqual([]);
  expect(call.instructions).toContain("untrusted");
  expect(call.instructions).toContain("never an academic grade");
});

it("supplies English Socratic banks and localized evidence labels while preserving student claims, identifiers and scientific values", async () => {
  const r: TutorRequest = {
    locale: "en",
    context: {
      kind: "experiment",
      id: "dc-ohms-law",
      config: defaultConfig(),
      prediction: {
        first: "99999",
        second: "5",
        reason: "전압 · my unmodified claim",
      },
    },
    stage: "observation",
    intent: "reply",
    hintLevel: 0,
    answers: [
      {
        stage: "observation",
        questionId: "observation",
        text: "Volts/div increases actual voltage.",
      },
    ],
  };
  const c = buildContext(r.context);
  mocks.create.mockResolvedValue({
    output_text: JSON.stringify(offlineDecision(r, c)),
  });
  await createTutorDecision(r, c);
  const call = mocks.create.mock.calls[0][0],
    input = JSON.parse(call.input);
  expect(call.instructions).toContain("selected language is English");
  expect(input.locale).toBe("en");
  expect(input.context.equations).toEqual(c.equations);
  expect(
    input.context.facts.map(
      (f: { id: string; value: unknown; unit: string }) => [
        f.id,
        f.value,
        f.unit,
      ],
    ),
  ).toEqual(c.facts.map((f) => [f.id, f.value, f.unit]));
  expect(
    input.context.facts.map((f: { label: string }) => f.label).join(" "),
  ).not.toMatch(/[가-힣]/);
  expect(input.context.studentClaims).toEqual(c.studentClaims);
  expect(input.studentAnswers).toEqual(r.answers);
  expect(input.banks.questions.observation.text).toContain("What observation");
  expect(input.banks.hints.separate).toContain("observed facts");
  expect(input.context.references).toEqual([]);
});
