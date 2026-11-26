import { it, expect } from "vitest";
import { safetyCautions } from "./model";
it.each(["120 V AC", "240VAC", "120 V 입력", "240V 교류"])("requires instructor review for nominal mains notation: %s", notes => {
  expect(safetyCautions(notes).instructor).toBe(true);
});

import { hasFileSignature } from "./signature";
it("shares MIME-specific container checks across browser and server without claiming content extraction", () => {
  const fixtures: [string, number[]][] = [
    ["application/pdf", [37,80,68,70,45]],
    ["image/png", [137,80,78,71,13,10,26,10]],
    ["image/jpeg", [255,216,255]],
    ["image/webp", [82,73,70,70,4,0,0,0,87,69,66,80]],
  ];
  for(const [mime, signature] of fixtures) {
    expect(hasFileSignature(mime, new Uint8Array(signature))).toBe(true);
    expect(hasFileSignature(mime, new Uint8Array(signature.slice(0,-1)))).toBe(false);
    expect(hasFileSignature(mime, new TextEncoder().encode("<html>invalid</html>"))).toBe(false);
  }
  expect(hasFileSignature("image/svg+xml", new TextEncoder().encode("<svg/>"))).toBe(false);
});
