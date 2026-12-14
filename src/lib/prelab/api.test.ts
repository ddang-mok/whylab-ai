import { it, expect, vi, afterEach } from "vitest";
vi.mock("@/lib/ai/prelab", () => ({ extractCircuit: vi.fn() }));
import { POST } from "@/app/api/tutor/prelab/route";
import { extractCircuit } from "@/lib/ai/prelab";
import { issueSession, COOKIE } from "../tutor/http";
import { emptyExtraction } from "./model";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("requires configuration, origin, authenticated learner and CSRF before any file analysis", async () => {
  expect(
    (
      await POST(
        new Request("http://localhost/api/tutor/prelab", {
          method: "POST",
          headers: { origin: "http://evil.example" },
        }),
      )
    ).status,
  ).toBe(403);
  vi.stubEnv("ENABLE_AI_REFLECTION", "false");
  expect(
    (
      await POST(
        new Request("http://localhost/api/tutor/prelab", {
          method: "POST",
          headers: { origin: "http://localhost" },
        }),
      )
    ).status,
  ).toBe(503);
  expect(extractCircuit).not.toHaveBeenCalled();
});
it("validates uploaded bytes and returns honest provider-failure status without invented extraction", async () => {
  vi.stubEnv("WHYLAB_SINGLE_PROCESS_ONLINE", "true");
   vi.stubEnv("ENABLE_AI_REFLECTION", "true");
  vi.stubEnv("OPENAI_API_KEY", "test-only");
  vi.stubEnv("TUTOR_SESSION_SECRET", "test-prelab-session-secret-long-enough");
  vi.stubEnv(
    "TUTOR_USERS_JSON",
    JSON.stringify({ prelab_user: "test-only-password-long-enough" }),
  );
  const s = issueSession("prelab_user");
  const body = {
    name: "circuit.pdf",
    mime: "application/pdf",
    data:
      "data:application/pdf;base64," +
      Buffer.from("%PDF-1.7\n").toString("base64"),
    notes: "test",
    consent: true,
  };
  const request = (value: unknown, csrf = s.csrf) =>
    new Request("http://localhost/api/tutor/prelab", {
      method: "POST",
      headers: {
        origin: "http://localhost",
        cookie: `${COOKIE}=${s.token}`,
        "x-tutor-csrf": csrf,
      },
      body: JSON.stringify(value),
    });
  expect((await POST(request(body, "wrong"))).status).toBe(401);
  expect((await POST(request({ ...body, data: "made up" }))).status).toBe(400);
  expect(extractCircuit).not.toHaveBeenCalled();
  vi.mocked(extractCircuit).mockResolvedValue({...emptyExtraction(),topology:null});
  expect(await (await POST(request(body))).json()).toMatchObject({
    mode: "online",
    extraction: { circuit: "unknown", ambiguous: true },
  });
  vi.mocked(extractCircuit).mockRejectedValue(
    new Error("private provider message"),
  );
  const failed = await POST(request(body));
  expect(failed.status).toBe(502);
  expect(await failed.text()).not.toContain("private");
});

it("returns 502 for malformed topology and never promotes provider-resolved ambiguity into student confirmation",async()=>{
  vi.stubEnv("WHYLAB_SINGLE_PROCESS_ONLINE", "true");
   vi.stubEnv("ENABLE_AI_REFLECTION", "true");vi.stubEnv("OPENAI_API_KEY","test-only");
  vi.stubEnv("TUTOR_SESSION_SECRET","another-test-session-secret-long-enough");
  vi.stubEnv("TUTOR_USERS_JSON",JSON.stringify({import_user:"test-only-import-password-long"}));
  const session=issueSession("import_user");
  const {normalTopology}=await import("../../../tests/fixtures/circuit-topologies");
  const request=()=>new Request("http://localhost/api/tutor/prelab",{method:"POST",headers:{origin:"http://localhost",cookie:`${COOKIE}=${session.token}`,"x-tutor-csrf":session.csrf,"x-forwarded-for":"import-api-test"},body:JSON.stringify({name:"test.pdf",mime:"application/pdf",data:"data:application/pdf;base64,"+Buffer.from("%PDF-1.7\n").toString("base64"),notes:"",consent:true})});
  const g=normalTopology();g.ambiguities=[{id:"J1",kind:"junction",description:"Unclear crossing",resolved:true}];
  vi.mocked(extractCircuit).mockResolvedValue({...emptyExtraction(),topology:g});
  const response=await POST(request());expect(response.status).toBe(502);expect(await response.json()).toEqual({error:"ANALYSIS_UNAVAILABLE",mode:"unavailable"});
});
