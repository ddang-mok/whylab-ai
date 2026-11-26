import { extractCircuit } from "@/lib/ai/prelab";
import { parseVisualExtraction, uploadSchema } from "@/lib/prelab/model";
import { validateUpload } from "@/lib/prelab/upload";
import {
  sameOrigin,
  onlineConfigured,
  authenticate,
  rateLimit,
  boundedJSON,
  addressKey,
} from "@/lib/tutor/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const json = (body: object, status = 200) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!sameOrigin(request)) return json({ error: "ORIGIN_REJECTED" }, 403);
  if (!onlineConfigured()) return json({ error: "ONLINE_UNAVAILABLE" }, 503);
  const identity = authenticate(request);
  if (!identity) return json({ error: "AUTHENTICATION_REQUIRED" }, 401);
  if (
    !rateLimit("global", 60) ||
    !rateLimit("user:" + identity, 10) ||
    !rateLimit("prelab:" + addressKey(request), 5)
  )
    return json({ error: "RATE_LIMITED" }, 429);
  let file;
  try {
    file = uploadSchema.parse(await boundedJSON(request, 2900000));
    validateUpload(file);
  } catch (e) {
    return json(
      {
        error:
          e instanceof Error && e.message === "PAYLOAD_TOO_LARGE"
            ? "PAYLOAD_TOO_LARGE"
            : "INVALID_UPLOAD",
      },
      e instanceof Error && e.message === "PAYLOAD_TOO_LARGE" ? 413 : 400,
    );
  }
  try {
    const extraction = parseVisualExtraction(await extractCircuit(file));
    return json({mode:"online",extraction});
  } catch {
    return json({ error: "ANALYSIS_UNAVAILABLE", mode: "unavailable" }, 502);
  }
}
