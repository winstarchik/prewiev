import Image, { type StaticImageData } from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import foamImage from "@/assets/catalog-evidence/products/01_nizhna_pinka_pha_150ml.jpg";
import tonerImage from "@/assets/catalog-evidence/products/02_tonik_eksfoliant_100ml.jpg";
import bakuchiolImage from "@/assets/catalog-evidence/products/03_fliuid_bakuchiol_30ml.jpg";
import serumImage from "@/assets/catalog-evidence/products/04_syrovatka_botoks_efekt_30ml.jpg";
import niacinamideImage from "@/assets/catalog-evidence/products/05_krem_niatsynamid_10_50ml.jpg";
import bioreparantImage from "@/assets/catalog-evidence/products/06_krem_bioreparant_50ml.jpg";
import liftingImage from "@/assets/catalog-evidence/products/07_krem_liftynh_shyia_dekolte_50ml.jpg";
import spfImage from "@/assets/catalog-evidence/products/08_spf50_revitalizant_50ml.jpg";
import { AdminReviewNotice } from "@/components/admin-review-notice";
import { PageShell } from "@/components/store-shell";
import { getAdminCatalogEvidence } from "@/domain/catalog";
import { formatMoney, money } from "@/domain/money";
import { isServerConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

const evidenceImages: Readonly<Record<string, StaticImageData>> = {
  "images/products/01_nizhna_pinka_pha_150ml.jpg": foamImage,
  "images/products/02_tonik_eksfoliant_100ml.jpg": tonerImage,
  "images/products/03_fliuid_bakuchiol_30ml.jpg": bakuchiolImage,
  "images/products/04_syrovatka_botoks_efekt_30ml.jpg": serumImage,
  "images/products/05_krem_niatsynamid_10_50ml.jpg": niacinamideImage,
  "images/products/06_krem_bioreparant_50ml.jpg": bioreparantImage,
  "images/products/07_krem_liftynh_shyia_dekolte_50ml.jpg": liftingImage,
  "images/products/08_spf50_revitalizant_50ml.jpg": spfImage,
};

async function mayReadAdminCatalog(): Promise<boolean> {
  if (!isServerConfigured()) return false;
  const [{ auth }, { getPrisma }] = await Promise.all([import("@/lib/auth"), import("@/lib/db")]);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) return false;
  const assignments = await getPrisma().userRole.findMany({
    where: { userId: session.user.id }, include: { role: true },
  });
  return assignments.some(({ role }) => role.code === "SUPER_ADMIN" || role.code === "ADMIN");
}

export default async function AdminCatalogPage() {
  if (!(await mayReadAdminCatalog())) notFound();
  const products = getAdminCatalogEvidence();
  return <PageShell><main>
    <header className="page-title"><div className="shell"><p className="eyebrow">Admin · content review</p><h1>Перевірка каталогу</h1><p>Позиції залишаються чернетками до заповнення залишків, SKU, повного INCI та обов’язкових підтверджень.</p></div></header>
    <div className="shell py-12"><AdminReviewNotice /><div className="evidence-grid mt-8">
      {products.map((product) => <article className="evidence-card" key={product.catalog_id}>
        <Image src={evidenceImages[product.image]!} alt={`Фото товару ${product.name}`} />
        <div className="evidence-card-body"><p className="eyebrow">{product.status}</p><h3>{product.name}</h3><dl>
          <dt>Ціна</dt><dd>{formatMoney(money(product.price_minor))}</dd>
          <dt>Об’єм</dt><dd>{product.volume_ml} мл</dd>
          <dt>Аромат</dt><dd>{product.aroma ?? "Не вказано"}</dd>
          <dt>Потребує перевірки</dt><dd className="missing">{product.review_flags.length}</dd>
        </dl></div>
      </article>)}
    </div></div>
  </main></PageShell>;
}
