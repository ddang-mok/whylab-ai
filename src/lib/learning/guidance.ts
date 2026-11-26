export type GuidanceLevel = "foundation" | "application";
export const guidanceStorageKey = "whylab.guidance.v1";
export function decodeGuidance(raw: string | null): GuidanceLevel {
  try {
    const data = JSON.parse(raw ?? "null");
    return data?.version === 1 && data.level === "application" ? "application" : "foundation";
  } catch { return "foundation"; }
}
