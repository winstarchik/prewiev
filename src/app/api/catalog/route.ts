import { getPublicProducts } from "@/domain/catalog";

export async function GET() {
  return Response.json(
    { products: getPublicProducts() },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" } },
  );
}
