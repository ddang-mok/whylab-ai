// The unstructured legacy endpoint is retired. Online calls require /api/tutor authentication and grounding.
export async function POST() {
  return Response.json(
    {
      error:
        process.env.ENABLE_AI_REFLECTION === "true"
          ? "USE_TUTOR_API"
          : "REFLECTION_DISABLED",
    },
    { status: process.env.ENABLE_AI_REFLECTION === "true" ? 410 : 503 },
  );
}
