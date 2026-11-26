import { requestSchema } from "@/lib/tutor/contracts";
import { buildContext } from "@/lib/tutor/context";
import { tutorResponse } from "@/lib/tutor/engine";
import { createTutorDecision } from "@/lib/ai/reflection";
import {
  addressKey,
  authenticate,
  boundedJSON,
  onlineConfigured,
  rateLimit,
  sameOrigin,
} from "@/lib/tutor/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: "ORIGIN_REJECTED" }, { status: 403 });
  if (!onlineConfigured())
    return Response.json({ error: "ONLINE_UNAVAILABLE" }, { status: 503 });
  const identity = authenticate(request);
  if (!identity)
    return Response.json({ error: "AUTHENTICATION_REQUIRED" }, { status: 401 });
  if (
    !rateLimit("global", 60) ||
    !rateLimit("user:" + identity, 10) ||
    !rateLimit("address:" + addressKey(request), 20)
  )
    return Response.json(
      { error: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  try {
    const parsed = requestSchema.safeParse(await boundedJSON(request));
    if (!parsed.success)
      return Response.json({ error: "INVALID_INPUT" }, { status: 400 });
    const context = buildContext(parsed.data.context);
    const result = await tutorResponse(parsed.data, context, () =>
      createTutorDecision(parsed.data, context),
    );
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "INVALID_CONTEXT";
    return Response.json(
      { error: code === "PAYLOAD_TOO_LARGE" ? code : "INVALID_CONTEXT" },
      { status: code === "PAYLOAD_TOO_LARGE" ? 413 : 400 },
    );
  }
}
