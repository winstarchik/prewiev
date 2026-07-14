import { isServerConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function handle(request: Request) {
  if (!isServerConfigured()) {
    return Response.json(
      { error: "AUTH_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { auth } = await import("@/lib/auth");
  return auth.handler(request);
}

export const GET = handle;
export const POST = handle;
