import {
  createHmac,
  randomBytes,
  timingSafeEqual,
  createHash,
} from "node:crypto";
export const COOKIE = "whylab_tutor";
type Bucket = { count: number; reset: number };
const shared = globalThis as typeof globalThis & {
  __whylabTutorRateBuckets?: Map<string, Bucket>;
};
const buckets = (shared.__whylabTutorRateBuckets ??= new Map<string, Bucket>());
export function rateLimit(key: string, limit: number, now = Date.now()) {
  if (buckets.size >= 2000)
    for (const [key, b] of buckets) if (b.reset <= now) buckets.delete(key);
  let b = buckets.get(key);
  if (!b || b.reset <= now) {
    if (buckets.size >= 2000) return false;
    b = { count: 0, reset: now + 60000 };
    buckets.set(key, b);
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}
export function addressKey(request: Request) {
  return createHash("sha256")
    .update(
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local",
    )
    .digest("hex");
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(request.url);
    const host = request.headers.get("host");
    // Next can construct request.url using its internal 0.0.0.0 bind address.
    // Browser Origin must match the actual HTTP Host, preserving the request scheme.
    // Do not infer public origins from untrusted X-Forwarded-* headers here.
    if (host) {
      const target = new URL(`${url.protocol}//${host}`);
      if (target.username || target.password || target.pathname !== "/" || target.search || target.hash) return false;
      return origin === target.origin;
    }
    return origin === url.origin;
  } catch { return false; }
}
export async function boundedJSON(request: Request, limit = 65536) {
  if (Number(request.headers.get("content-length") || 0) > limit)
    throw new Error("PAYLOAD_TOO_LARGE");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("INVALID_JSON");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new Error("PAYLOAD_TOO_LARGE");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } finally {
    reader.releaseLock();
  }
}
export function onlineConfigured() {
  // Process-local quotas are only suitable for an explicitly reviewed single-process host.
  if (process.env.WHYLAB_SINGLE_PROCESS_ONLINE !== "true") return false;
  return (
    process.env.ENABLE_AI_REFLECTION === "true" &&
    !!(process.env.WHYLAB_OPENAI_API_KEY || process.env.OPENAI_API_KEY) &&
    (process.env.TUTOR_SESSION_SECRET?.length ?? 0) >= 32 &&
    Object.keys(configuredUsers()).length > 0
  );
}
function sign(id: string) {
  if ((process.env.TUTOR_SESSION_SECRET?.length ?? 0) < 32)
    throw new Error("SESSION_NOT_CONFIGURED");
  return createHmac("sha256", process.env.TUTOR_SESSION_SECRET || "")
    .update(id)
    .digest("hex");
}
function configuredUsers(): Record<string, string> {
  try {
    const users = JSON.parse(process.env.TUTOR_USERS_JSON || "{}");
    if (
      !users ||
      typeof users !== "object" ||
      Array.isArray(users) ||
      Object.keys(users).length > 100
    )
      return {};
    if (
      Object.entries(users).some(
        ([name, pw]) =>
          !/^[a-zA-Z0-9_-]{3,32}$/.test(name) ||
          typeof pw !== "string" ||
          pw.length < 16 ||
          pw.length > 128,
      )
    )
      return {};
    return users;
  } catch {
    return {};
  }
}
export function validCredentials(username: string, password: string) {
  const users = configuredUsers();
  const expected = Object.hasOwn(users, username) ? users[username] : undefined;
  const a = createHash("sha256").update(password).digest();
  const b = createHash("sha256")
    .update(expected || "not-a-configured-account")
    .digest();
  return timingSafeEqual(a, b) && !!expected;
}
export function issueSession(principal: string, now = Date.now()) {
  if (!Object.hasOwn(configuredUsers(), principal))
    throw new Error("AUTHENTICATION_REQUIRED");
  const payload = Buffer.from(
    JSON.stringify({
      principal,
      expires: now + 3600000,
      nonce: randomBytes(24).toString("hex"),
    }),
  ).toString("base64url");
  return {
    token: `${payload}.${sign(payload)}`,
    csrf: sign("csrf:" + payload),
  };
}
export function authenticate(request: Request, now = Date.now()) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(COOKIE + "="))
    ?.slice(COOKIE.length + 1);
  if (!token || token.length > 700 || token.split(".").length !== 2)
    return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !/^[a-f0-9]{64}$/.test(signature)) return null;
  if (
    !timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(sign(payload), "hex"),
    )
  )
    return null;
  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    if (
      typeof session.principal !== "string" ||
      !Object.hasOwn(configuredUsers(), session.principal) ||
      !Number.isFinite(session.expires) ||
      session.expires <= now ||
      typeof session.nonce !== "string"
    )
      return null;
    if (request.headers.get("x-tutor-csrf") !== sign("csrf:" + payload))
      return null;
    return createHash("sha256").update(session.principal).digest("hex");
  } catch {
    return null;
  }
}
