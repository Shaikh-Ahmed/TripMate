import { NextRequest, NextResponse } from "next/server";
import { DiscoverInputSchema } from "../../../types";
import { getCache, setCache } from "../../../lib/cache";
import { runDiscoverWorkflow } from "../../../lib/agents/orchestrator";
import { DiscoverOutputSchema } from "../../../types";
import { isAppError, ValidationError, GenerationError } from "../../../lib/errors";

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    // 1. Parse body
    const body = await req.json();

    // 2. Validate with Zod (throw ValidationError on failure)
    const parsed = DiscoverInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid input", parsed.error.message);
    }

    // 3. Check cache
    const cached = await getCache(parsed.data);
    if (cached) {
      return NextResponse.json(
        { data: cached, cached: true },
        { headers: { "X-Cache": "HIT", "X-Request-ID": requestId } }
      );
    }

    // 4. Call AI / external service (Google ADK / Vertex AI Workflow)
    const result = await runDiscoverWorkflow(parsed.data);

    // 5. Validate AI output with Zod (AI can return garbage)
    const validated = DiscoverOutputSchema.safeParse(result);
    if (!validated.success) {
      throw new GenerationError("Invalid AI response");
    }

    // 6. Store in cache
    await setCache(parsed.data, validated.data);

    // 7. Return with diagnostic headers
    return NextResponse.json(
      { data: validated.data, cached: false },
      {
        headers: {
          "X-Cache": "MISS",
          "X-Request-ID": requestId,
          "X-Response-Time": `${Date.now() - startTime}ms`,
        },
      }
    );
  } catch (err: unknown) {
    if (isAppError(err)) {
      // @ts-expect-error - details might exist on ValidationError
      return NextResponse.json(
        { error: err.message, details: "details" in err ? err.details : undefined },
        { status: err.statusCode }
      );
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
