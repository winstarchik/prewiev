import Image, { type StaticImageData } from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import bioreparantImage from "@/assets/catalog-evidence/products/bioreparant_ceramides.jpg";
import liftingImage from "@/assets/catalog-evidence/products/lifting_face_neck.jpg";
import spfImage from "@/assets/catalog-evidence/products/spf50_revitalizant.jpg";
import tonerImage from "@/assets/catalog-evidence/products/toner_exfoliant.jpg";
import { AdminReviewNotice } from "@/components/admin-review-notice";
import { PageShell } from "@/components/store-shell";
import { getAdminCatalogEvidence } from "@/domain/catalog";
import { formatMoney, money } from "@/domain/money";
import { isServerConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

const evidenceImages: Readonly<Record<string, StaticImageData>> = {
  "photos/products/bioreparant_ceramides.jpg": bioreparantImage,
  "photos/products/lifting_face_neck.jpg": liftingImage,
  "photos/products/spf50_revitalizant.jpg": spfImage,
  "photos/products/toner_exfoliant.jpg": tonerImage,
};

async function mayReadAdminCatalog(): Promise<boolean> {
  if (!isServerConfigured()) return false;
  const [{ auth }, { getPrisma }] = await Promise.all([import("@/lib/auth"), import("@/lib/db")]);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) return false;
  const assignments = await getPrisma().userRole.findMany({
    where: { userId: session.user.id },
    include: { role: true },
  });
  return assignments.some(({ role }) =>
    role.code === "SUPER_ADMIN" || role.code === "ADMIN" || role.code === "ORDER_MANAGER",
  );
}

export default async function AdminCatalogPage() {
  if (!(await mayReadAdminCatalog())) notFound();

  const products = getAdminCatalogEvidence();
  return (
    <PageShell><main>
      <header className="page-title"><div className="shell"><p className="eyebrow">Admin · evidence preview</p><h1>Перевірка каталогу</h1><p>Цей екран доступний лише уповноваженій команді. Публікація потребує заповнення блокувальних полів і окремого дозволу.</p></div></header>
      <div className="shell py-12"><AdminReviewNotice /><div className="evidence-grid mt-8">
        {products.map((product) => {
          const image = product.image ? evidenceImages[product.image] : undefined;
          return <article className="evidence-card" key={product.id}>{image ? <Image src={image} alt="" /> : <div className="evidence-card-placeholder">Фото відсутнє</div>}<div className="evidence-card-body"><p className="eyebrow">{product.status}</p><h3>{product.name}</h3><dl><dt>Ціна власниці</dt><dd>{formatMoney(money(product.price_minor))}</dd><dt>Відсутні поля</dt><dd className="missing">{product.missing_fields.length}</dd><dt>Review flags</dt><dd>{product.review_flags.length}</dd></dl></div></article>;
        })}
      </div></div>
    </main></PageShell>
  );
}
