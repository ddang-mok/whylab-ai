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
