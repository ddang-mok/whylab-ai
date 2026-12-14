import { it, expect, vi, afterEach } from "vitest";
vi.mock("@/lib/ai/reflection", () => ({ createTutorDecision: vi.fn() }));
import { POST as tutorPOST } from "@/app/api/tutor/route";
import { POST as loginPOST } from "@/app/api/tutor/session/route";
import { createTutorDecision } from "@/lib/ai/reflection";
import { defaultConfig } from "../experiments/run";
import { offlineDecision } from "./engine";
import { buildContext } from "./context";
import type { TutorRequest } from "./contracts";
const body: TutorRequest = {
  context: {
    kind: "experiment",
    id: "dc-ohms-law",
    config: defaultConfig(),
    prediction: { first: "5", second: "5", reason: "V/R" },
  },
  stage: "observation",
  intent: "start",
  hintLevel: 0,
  answers: [],
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("requires same origin and configured credentials before any provider call", async () => {
  expect(
    (
      await tutorPOST(
        new Request("http://localhost/api/tutor", {
          method: "POST",
          headers: { origin: "http://evil.example" },
          body: "{}",
        }),
      )
    ).status,
  ).toBe(403);
  vi.stubEnv("ENABLE_AI_REFLECTION", "false");
  expect(
    (
      await tutorPOST(
        new Request("http://localhost/api/tutor", {
          method: "POST",
          headers: { origin: "http://localhost" },
          body: "{}",
        }),
      )
    ).status,
  ).toBe(503);
  expect(createTutorDecision).not.toHaveBeenCalled();
});
it("authenticates, validates context, sanitizes provider failures and cannot bypass per-user quota with new cookies", async () => {
  vi.stubEnv("WHYLAB_SINGLE_PROCESS_ONLINE", "true");
   vi.stubEnv("ENABLE_AI_REFLECTION", "true");
  vi.stubEnv("OPENAI_API_KEY", "test-only-not-a-real-key");
  vi.stubEnv("TUTOR_SESSION_SECRET", "test-api-session-signing-secret-long");
  vi.stubEnv(
    "TUTOR_USERS_JSON",
    JSON.stringify({ student_api: "test-account-password-long" }),
  );
  expect(
    (
      await tutorPOST(
        new Request("http://localhost/api/tutor", {
          method: "POST",
          headers: { origin: "http://localhost" },
          body: JSON.stringify(body),
        }),
      )
    ).status,
  ).toBe(401);
  const login = await loginPOST(
    new Request("http://localhost/api/tutor/session", {
      method: "POST",
      headers: {
        origin: "http://localhost",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        consent: true,
        username: "student_api",
        password: "test-account-password-long",
      }),
    }),
  );
  expect(login.status).toBe(200);
  expect(login.headers.get("set-cookie")).toContain(
    "HttpOnly; SameSite=Strict",
  );
  const { csrf } = await login.json();
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  const request = (value: unknown, token = csrf) =>
    new Request("http://localhost/api/tutor", {
      method: "POST",
      headers: {
        origin: "http://localhost",
        cookie,
        "x-tutor-csrf": token,
        "content-type": "application/json",
      },
      body: JSON.stringify(value),
    });
  expect((await tutorPOST(request(body, "wrong"))).status).toBe(401);
  expect((await tutorPOST(request({ context: null }))).status).toBe(400);
  vi.mocked(createTutorDecision).mockResolvedValue(
    offlineDecision(body, buildContext(body.context)),
  );
  expect(await (await tutorPOST(request(body))).json()).toMatchObject({
    mode: "online",
  });
  vi.mocked(createTutorDecision).mockRejectedValue(
    Object.assign(new Error("do not expose provider credentials"), {
      status: 429,
    }),
  );
  const fallback = await (await tutorPOST(request(body))).json();
  expect(fallback).toMatchObject({
    mode: "offline",
    reason: "provider-rate-limit",
  });
  expect(JSON.stringify(fallback)).not.toContain("credentials");
  for (let i = 0; i < 8; i++) await tutorPOST(request(body));
  const limited = await tutorPOST(request(body));
  expect(limited.status).toBe(429);
  expect(limited.headers.get("retry-after")).toBe("60");
  const relogin = await loginPOST(
    new Request("http://localhost/api/tutor/session", {
      method: "POST",
      headers: { origin: "http://localhost" },
      body: JSON.stringify({
        consent: true,
        username: "student_api",
        password: "test-account-password-long",
      }),
    }),
  );
  const next = await relogin.json();
  const rotated = new Request("http://localhost/api/tutor", {
    method: "POST",
    headers: {
      origin: "http://localhost",
      cookie: relogin.headers.get("set-cookie")!.split(";")[0],
      "x-tutor-csrf": next.csrf,
    },
    body: JSON.stringify(body),
  });
  expect((await tutorPOST(rotated)).status).toBe(429);
});
