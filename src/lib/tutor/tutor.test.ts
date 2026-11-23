import { describe, it, expect, vi, afterEach } from "vitest";
import { defaultConfig } from "../experiments/run";
import { emptyExperiment, experimentStorageKey } from "../experiments/storage";
import { requestSchema, type TutorRequest } from "./contracts";
import { buildContext } from "./context";
import {
  detectMisconception,
  offlineDecision,
  tutorResponse,
  validateDecision,
  responseStage,
} from "./engine";
import { questions, stages, hints, misconceptions, feedbackText } from "./bank";
import { localTutorSources } from "./sources";
import { decodeTutorSessions } from "./sessions";
import {
  boundedJSON,
  rateLimit,
  issueSession,
  authenticate,
  COOKIE,
  validCredentials,
} from "./http";
export const sampleRequest = (): TutorRequest => ({
  context: {
    kind: "experiment",
    id: "rc-low-pass",
    config: defaultConfig(),
    prediction: { first: ".8", second: "-30", reason: "RC 식" },
  },
  stage: "observation",
  intent: "start",
  hintLevel: 0,
  answers: [],
});
afterEach(() => vi.unstubAllEnvs());
describe("grounded Socratic context and output", () => {
  it("reconstructs real investigation hypotheses and controlled-test context without trusting claimed values", () => {
    const input = {
      kind: "investigation" as const,
      id: "case-01",
      prediction: "999 V",
      predictionReason: "student claim",
      initialHypothesis: {
        id: "display" as const,
        reason: "처음에는 화면을 의심했다",
      },
      workingHypothesis: "measurement" as const,
      workingReason: "읽기 배율만 바뀌었다",
      history: [
        {
          variable: "probe",
          value: 10,
          hypothesis: "measurement" as const,
          reason: "다른 조건은 고정",
          date: "2026-11-23T00:00:00.000Z",
        },
      ],
      inspected: true,
    };
    const c = buildContext(input);
    expect(c.facts.find((f) => f.id === "case.reading")?.value).toBeCloseTo(
      1.6934660319,
      9,
    );
    expect(c.studentClaims).toMatchObject({
      initialHypothesis: { id: "display" },
      currentHypothesis: expect.stringContaining("측정"),
    });
    expect(c.investigations).toHaveLength(1);
    expect(() =>
      buildContext({
        ...input,
        history: [{ ...input.history[0], value: 999 }],
      }),
    ).toThrow();
  });

  it("does not flag explicit correct negations as misconceptions", () => {
    expect(
      detectMisconception("CC에서도 옴의 법칙이 깨지지 않습니다."),
    ).toBeNull();
    expect(
      detectMisconception("오실로스코프에 50 Ω 입력 전환은 없습니다."),
    ).toBeNull();
    expect(detectMisconception("CC에서는 옴의 법칙이 깨집니다.")).toBe("ohms");
  });
  it("recomputes real simulation facts and never treats student predictions as facts", () => {
    const r = sampleRequest();
    if (r.context.kind !== "experiment") throw new Error();
    r.context.prediction.first = "99999";
    const c = buildContext(r.context);
    expect(c.facts.find((f) => f.id === "rc.gain")?.value).toBeCloseTo(
      0.8467330159,
      9,
    );
    expect(c.facts.some((f) => f.value === 99999)).toBe(false);
    expect(c.references).toEqual([]);
    expect(c.equations).toContain("tau = R*C");
  });
  it("rejects missing context and overposted measurement values", () => {
    const r = sampleRequest();
    expect(requestSchema.safeParse({ ...r, context: null }).success).toBe(
      false,
    );
    expect(
      requestSchema.safeParse({
        ...r,
        context: { ...r.context, measurements: { voltage: 999 } },
      }).success,
    ).toBe(false);
    const experiment = r.context;
    if (experiment.kind === "experiment")
      expect(() =>
        buildContext({
          ...experiment,
          config: { ...experiment.config, resistance: 0 },
        }),
      ).toThrow();
  });
  it("asks one Korean question and no generated measurement/specification prose", () => {
    for (const q of Object.values(questions)) {
      expect((q.text.match(/\?/g) || []).length).toBe(1);
      expect(q.text).toMatch(/[가-힣]/);
    }
    expect(
      JSON.stringify({ questions, hints, misconceptions, feedbackText }),
    ).not.toMatch(/\d/);
  });
  it("identifies an explicit scientific misconception respectfully without writing an answer report", () => {
    const r = sampleRequest();
    r.intent = "reply";
    r.answers = [
      {
        stage: "observation",
        questionId: "observation",
        text: "Volts/div를 바꾸면 실제 전압이 증가합니다.",
      },
    ];
    const d = offlineDecision(r, buildContext(r.context));
    expect(d.misconceptionId).toBe("axes");
    expect(d.questionId).toBe("observation_setting");
    expect(misconceptions.axes).toContain("가능성");
  });
  it("rejects hallucinated measurements, unsupported references, fabricated specifications and prompt-injected text", () => {
    const r = sampleRequest(),
      c = buildContext(r.context),
      d = offlineDecision(r, c);
    for (const bad of [
      { ...d, voltage: 123 },
      { ...d, questionId: "전압은 999 V입니다" },
      { ...d, evidenceIds: ["made-up-voltage"] },
      { ...d, referenceIds: ["DSOX1204G.input-impedance"] },
      { ...d, question: "PE를 제거하세요" },
    ])
      expect(() => validateDecision(bad, r, c)).toThrow();
  });
  it("never assesses future stages or permits skipped/mismatched student history", () => {
    const r = sampleRequest(),
      c = buildContext(r.context),
      d = offlineDecision(r, c);
    expect(() => validateDecision({ ...d, hintId: "limits" }, r, c)).toThrow();
    expect(() =>
      validateDecision(
        { ...d, feedback: { ...d.feedback, reflection: "evidence" } },
        r,
        c,
      ),
    ).toThrow();
    expect(() =>
      responseStage({ ...r, stage: "verification", intent: "hint" }),
    ).toThrow();
    expect(() => responseStage({ ...r, intent: "advance" })).toThrow();
    expect(() =>
      responseStage({
        ...r,
        intent: "reply",
        answers: [
          { stage: "observation", questionId: "hypothesis", text: "불일치" },
        ],
      }),
    ).toThrow();
  });
  it("labels API failure, rate-limit and invalid output fallbacks as offline", async () => {
    const r = sampleRequest(),
      c = buildContext(r.context);
    expect((await tutorResponse(r, c)).mode).toBe("offline");
    expect(
      await tutorResponse(r, c, async () => {
        throw Object.assign(new Error("secret provider details"), {
          status: 429,
        });
      }),
    ).toMatchObject({ mode: "offline", reason: "provider-rate-limit" });
    expect(
      await tutorResponse(r, c, async () => ({ measurement: 500 })),
    ).toMatchObject({ mode: "offline" });
    expect(
      await tutorResponse(r, c, async () => offlineDecision(r, c)),
    ).toMatchObject({ mode: "online", reason: null });
  });
  it("extracts actual run snapshots and preserves tutor conversations with explicit provenance", () => {
    const s = emptyExperiment();
    s.runConfig = defaultConfig();
    s.runPrediction = { first: ".8", second: "-30", reason: "式" };
    s.runDate = "2026-11-23T00:00:00.000Z";
    const choices = localTutorSources({
      getItem: (key) =>
        key === experimentStorageKey("rc-low-pass") ? JSON.stringify(s) : null,
    });
    expect(choices).toHaveLength(1);
    const r = sampleRequest(),
      c = buildContext(r.context);
    const saved = {
      id: "9ff8e6a9-77ea-4abf-8cc3-48cda0a45a4c",
      createdAt: s.runDate,
      title: "RC",
      context: r.context,
      answers: [],
      responses: [
        {
          mode: "offline",
          reason: "practice-selected",
          decision: offlineDecision(r, c),
          afterAnswers: 0,
        },
      ],
      hintLevel: 0,
    };
    expect(decodeTutorSessions(JSON.stringify([saved]))).toEqual([saved]);
    expect(
      decodeTutorSessions(
        JSON.stringify([
          {
            ...saved,
            responses: [
              {
                ...saved.responses[0],
                decision: {
                  ...saved.responses[0].decision,
                  evidenceIds: ["fake"],
                },
              },
            ],
          },
        ]),
      ),
    ).toEqual([]);
  });
});
describe("server security boundaries", () => {
  it("authenticates provisioned users, signs sessions and rejects tampering, CSRF and expiry", async () => {
    vi.stubEnv(
      "TUTOR_USERS_JSON",
      JSON.stringify({ learner: "test-password-long-enough" }),
    );
    vi.stubEnv(
      "TUTOR_SESSION_SECRET",
      "test-session-signing-secret-long-enough",
    );
    expect(validCredentials("learner", "test-password-long-enough")).toBe(true);
    expect(validCredentials("unknown", "test-password-long-enough")).toBe(
      false,
    );
    const a = issueSession("learner", 1000),
      b = issueSession("learner", 1000);
    const req = (token: string, csrf: string) =>
      new Request("http://localhost/api/tutor", {
        headers: { cookie: `${COOKIE}=${token}`, "x-tutor-csrf": csrf },
      });
    expect(authenticate(req(a.token, a.csrf), 1001)).toBe(
      authenticate(req(b.token, b.csrf), 1001),
    );
    vi.resetModules();
    const isolated = await import("./http");
    expect(isolated.authenticate(req(a.token, a.csrf), 1001)).toBe(
      authenticate(req(a.token, a.csrf), 1001),
    );

    expect(authenticate(req(a.token, "wrong"), 1001)).toBeNull();
    expect(authenticate(req(a.token + "x", a.csrf), 1001)).toBeNull();
    expect(authenticate(req(a.token, a.csrf), 3601001)).toBeNull();
  });
  it("enforces stable rolling limits and bounded byte streams even without content length", async () => {
    const key = "test-limit";
    expect(rateLimit(key, 2, 100)).toBe(true);
    expect(rateLimit(key, 2, 101)).toBe(true);
    expect(rateLimit(key, 2, 102)).toBe(false);
    expect(rateLimit(key, 2, 60101)).toBe(true);
    await expect(
      boundedJSON(
        new Request("http://localhost", {
          method: "POST",
          body: "x".repeat(100),
        }),
        20,
      ),
    ).rejects.toThrow("PAYLOAD_TOO_LARGE");
    await expect(
      boundedJSON(
        new Request("http://localhost", { method: "POST", body: "{" }),
      ),
    ).rejects.toThrow();
  });
});

it("recovers limiter capacity after expiry while retaining active quotas", () => {
  const now = Date.now() + 120000;
  for (let i = 0; i < 2000; i++)
    expect(rateLimit(`capacity-${i}`, 1, now)).toBe(true);
  expect(rateLimit("capacity-0", 1, now + 1)).toBe(false);
  expect(rateLimit("capacity-overflow", 1, now + 1)).toBe(false);
  expect(rateLimit("capacity-new", 1, now + 60001)).toBe(true);
  expect(rateLimit("capacity-0", 1, now + 60001)).toBe(true);
  expect(rateLimit("capacity-0", 1, now + 60002)).toBe(false);
});

it("keeps valid sessions when a neighboring stored record is corrupt", () => {
  const r = sampleRequest();
  const saved = {
    id: "9ff8e6a9-77ea-4abf-8cc3-48cda0a45a4c",
    createdAt: "2026-11-23T00:00:00.000Z",
    title: "RC",
    context: r.context,
    answers: [],
    responses: [
      {
        mode: "offline",
        reason: null,
        decision: offlineDecision(r, buildContext(r.context)),
        afterAnswers: 0,
      },
    ],
    hintLevel: 0,
  };
  expect(
    decodeTutorSessions(
      JSON.stringify([null, saved, { ...saved, context: null }]),
    ),
  ).toEqual([saved]);
});

it("distinguishes ideal RC theory, loaded physics and probe-scaled readings", () => {
  const r = sampleRequest();
  if (r.context.kind !== "experiment") throw new Error();
  r.context.config.sourceResistance = 50;
  r.context.config.scopeLoading = true;
  r.context.config.scope.actualProbe = 10;
  r.context.config.scope.configuredProbe = 1;
  const c = buildContext(r.context);
  const value = (id: string) =>
    c.facts.find((f) => f.id === id)!.value as number;
  expect(value("rc.idealGain")).toBeCloseTo(
    1 / Math.sqrt(1 + (2 * Math.PI * 100 * 0.001) ** 2),
    12,
  );
  expect(value("rc.idealPhase")).toBeCloseTo(
    (-Math.atan(2 * Math.PI * 100 * 0.001) * 180) / Math.PI,
    12,
  );
  expect(value("rc.output") * 10).toBeCloseTo(value("rc.physicalOutput"), 12);
  expect(c.assumptions.join(" ")).toContain("부하 없는 이상 RC");
});
