import { it, expect, vi, afterEach } from "vitest";
import { onlineConfigured } from "../tutor/http";
afterEach(() => vi.unstubAllEnvs());
it("fails closed for online provider access on Vercel with process-local quotas", () => {
  vi.stubEnv("ENABLE_AI_REFLECTION", "true");
  vi.stubEnv("WHYLAB_OPENAI_API_KEY", "test-only-not-a-real-key");
  vi.stubEnv(
    "TUTOR_SESSION_SECRET",
    "test-only-signing-secret-longer-than-32-characters",
  );
  vi.stubEnv(
    "TUTOR_USERS_JSON",
    JSON.stringify({ learner: "test-only-long-password" }),
  );
  vi.stubEnv("VERCEL", "1");
  expect(onlineConfigured()).toBe(false);
  vi.stubEnv("VERCEL", "");
  expect(onlineConfigured()).toBe(true);
});
