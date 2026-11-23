import { createReflection } from "@/lib/ai/reflection";
export async function POST(request: Request) {
  // Deliberately gated until authentication, quotas, and abuse controls are implemented.
  if (process.env.ENABLE_AI_REFLECTION !== "true") return Response.json({ error: "REFLECTION_DISABLED" }, { status: 503 });
  if (!process.env.OPENAI_API_KEY) return Response.json({ error: "AI_NOT_CONFIGURED" }, { status: 503 });
  if (Number(request.headers.get("content-length") || 0) > 8192) return Response.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 8192) return Response.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
    body = JSON.parse(text);
  } catch { return Response.json({ error: "INVALID_JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("observation" in body) || typeof body.observation !== "string" || !body.observation.trim() || body.observation.length > 2000) {
    return Response.json({ error: "INVALID_OBSERVATION" }, { status: 400 });
  }
  try { return Response.json({ question: await createReflection(body.observation) }); }
  catch { return Response.json({ error: "AI_UNAVAILABLE" }, { status: 502 }); }
}
