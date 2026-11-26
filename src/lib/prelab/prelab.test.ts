import { it, expect } from "vitest";
import {
  emptyExtraction,
  extractionSchema,
  safetyCautions,
  guidance,
  type UploadInput,
  MAX_FILE_BYTES,
} from "./model";
import { validateUpload } from "./upload";
const file = (mime: UploadInput["mime"], bytes: Buffer): UploadInput => ({
  name: "circuit",
  mime,
  data: `data:${mime};base64,${bytes.toString("base64")}`,
  consent: true,
  notes: "",
});
it("checks file signatures, canonical encoding and exact bounded sizes", () => {
  expect(
    validateUpload(file("application/pdf", Buffer.from("%PDF-1.7\n"))),
  ).toHaveLength(9);
  expect(
    validateUpload(
      file("image/png", Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    ),
  ).toHaveLength(8);
  expect(() =>
    validateUpload(file("image/png", Buffer.from("<script>"))),
  ).toThrow("INVALID_FILE");
  expect(() =>
    validateUpload({
      ...file("application/pdf", Buffer.from("%PDF-")),
      data: "data:application/pdf;base64,%%%",
    }),
  ).toThrow();
  const tooLarge = Buffer.alloc(MAX_FILE_BYTES + 1);
  tooLarge.write("%PDF-");
  expect(() => validateUpload(file("application/pdf", tooLarge))).toThrow(
    "PAYLOAD_TOO_LARGE",
  );
});
it("constrains visual output to uncertain observations rather than fabricated measurements or instructions", () => {
  const s = emptyExtraction();
  expect(extractionSchema.safeParse(s).success).toBe(true);
  for (const invalid of [
    { ...s, measurements: { voltage: 999 } },
    { ...s, visibleValues: ["접지를 제거하세요"] },
    { ...s, circuit: "verified-safe" },
    { ...s, questions: ["connect-mains"] },
  ])
    expect(extractionSchema.safeParse(invalid).success).toBe(false);
  expect(
    extractionSchema.safeParse({
      ...s,
      visibleValues: ["1 kΩ", "0.1 μF", "5 V"],
    }).success,
  ).toBe(true);
});
it("flags deterministic mains concerns and never treats the absence of a warning as certification", () => {
  for (const notes of [
    "220 V AC",
    "110V",
    "mains input",
    "고전압 회로",
    "보호 접지 우회",
  ])
    expect(safetyCautions(notes).instructor).toBe(true);
  expect(safetyCautions("RC 회로", true).instructor).toBe(true);
  expect(safetyCautions("RC 회로").messages.join(" ")).toContain(
    "실제 사용 가능 판정이 아닙니다",
  );
});
it("covers four supported circuit hypotheses without inventing numerical results", () => {
  expect(guidance["rc-low-pass"].equations).toContain("H(jω)=1/(1+jωRC)");
  expect(guidance.divider.behavior).toContain("무부하");
  expect(guidance["led-resistor"].behavior).toContain(
    "수치로 예측할 수 없습니다",
  );
  expect(guidance["dc-load"].behavior).toContain("CC");
  expect(guidance.unknown.points).toEqual([]);
});
