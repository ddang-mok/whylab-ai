import {
  COOKIE,
  addressKey,
  boundedJSON,
  issueSession,
  onlineConfigured,
  rateLimit,
  sameOrigin,
  validCredentials,
} from "@/lib/tutor/http";
export const runtime = "nodejs";
export async function GET() {
  return Response.json(
    { onlineAvailable: onlineConfigured() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: "ORIGIN_REJECTED" }, { status: 403 });
  if (!onlineConfigured())
    return Response.json({ error: "ONLINE_UNAVAILABLE" }, { status: 503 });
  if (
    !rateLimit("login-global", 20) ||
    !rateLimit("login:" + addressKey(request), 5)
  )
    return Response.json(
      { error: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  try {
    const body = await boundedJSON(request, 2048);
    if (body?.consent !== true)
      return Response.json({ error: "CONSENT_REQUIRED" }, { status: 400 });
    if (
      typeof body?.username !== "string" ||
      typeof body?.password !== "string" ||
      body.username.length > 32 ||
      body.password.length > 128 ||
      !validCredentials(body.username, body.password)
    )
      return Response.json(
        { error: "AUTHENTICATION_REQUIRED" },
        { status: 401 },
      );
    const s = issueSession(body.username);
    return Response.json(
      { csrf: s.csrf },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": `${COOKIE}=${s.token}; HttpOnly; SameSite=Strict; Path=/api/tutor; Max-Age=3600${new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
        },
      },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error && error.message === "PAYLOAD_TOO_LARGE"
            ? "PAYLOAD_TOO_LARGE"
            : "INVALID_REQUEST",
      },
      {
        status:
          error instanceof Error && error.message === "PAYLOAD_TOO_LARGE"
            ? 413
            : 400,
      },
    );
  }
}
