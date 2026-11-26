import { it, expect } from "vitest";
import { decodeGuidance } from "./guidance";
it("accepts only a supported version and level, without treating arbitrary stored data as applied guidance", () => {
  expect(decodeGuidance('{"version":1,"level":"application"}')).toBe("application");
  for (const raw of [null, "{", "null", "[]", '{"version":2,"level":"application"}', '{"version":1,"level":"advanced"}', '{"level":"application"}'])
    expect(decodeGuidance(raw)).toBe("foundation");
});
