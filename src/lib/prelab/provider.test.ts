import { it, expect, vi, afterEach } from "vitest";
const mocks = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("openai", () => ({
  default: class {
    responses = { create: mocks.create };
  },
}));
import { extractCircuit } from "../ai/prelab";
import { emptyExtraction, type UploadInput } from "./model";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("sends images and PDF as distinct server-only inputs with strict schema and no provider response storage", async () => {
  vi.stubEnv("OPENAI_VISION_MODEL", "test-only-vision-model");
  mocks.create.mockResolvedValue({
    output_text: JSON.stringify(emptyExtraction()),
  });
  for (const mime of ["image/png", "application/pdf"] as const) {
    const file: UploadInput = {
      name: "student.pdf",
      mime,
      data: `data:${mime};base64,dGVzdA==`,
      notes: "untrusted user claim",
      consent: true,
    };
    expect(await extractCircuit(file)).toEqual(emptyExtraction());
    const call = mocks.create.mock.lastCall![0];
    expect(call.model).toBe("test-only-vision-model");
    expect(call.store).toBe(false);
    expect(call.text.format.strict).toBe(true);
    expect(call.instructions).toContain("untrusted");
    expect(call.input[0].content[1].type).toBe(
      mime === "application/pdf" ? "input_file" : "input_image",
    );
    expect(JSON.stringify(call)).not.toContain("student.pdf");
  }
});
it("rejects hallucinated values, arbitrary guidance and unsupported circuits from provider output", async () => {
  for (const bad of [
    { ...emptyExtraction(), visibleValues: ["장비가 안전합니다"] },
    { ...emptyExtraction(), circuit: "mains-certified" },
    { ...emptyExtraction(), measuredVoltage: 999 },
  ]) {
    mocks.create.mockResolvedValue({ output_text: JSON.stringify(bad) });
    await expect(
      extractCircuit({
        name: "test.png",
        mime: "image/png",
        data: "test",
        notes: "",
        consent: true,
      }),
    ).rejects.toThrow();
  }
});
