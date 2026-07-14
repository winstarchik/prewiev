export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    {
      status: "ok",
      service: "geramedic-shop",
      paymentMode: process.env.PAYMENT_MODE ?? "mock",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
