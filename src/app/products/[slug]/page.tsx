import Image from "next/image";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/store-shell";
import { findPublicProduct, findProductEvidence, productImageUrl } from "@/domain/catalog";
import { formatMoney, money } from "@/domain/money";

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = findPublicProduct(slug);
  if (!product) notFound();
  const evidence = findProductEvidence(product.id);
  if (!evidence) notFound();
  return <PageShell><main><section className="shell" style={{ paddingBlock: "56px 100px" }}><div className="editorial-grid" style={{ color: "var(--foreground)" }}><Image src={productImageUrl(product.image)} alt={`Фото товару ${product.name}`} width={1000} height={1000} style={{ width: "100%", height: "auto", background: "var(--surface)" }} /><div><p className="eyebrow">{evidence.category}</p><h1 style={{ fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(40px,5vw,64px)" }}>{product.name}</h1><p className="lede">{evidence.clean_description}</p><p style={{ fontSize: "24px", fontWeight: 700 }}>{formatMoney(money(product.priceMinor))} · {evidence.volume_ml} мл</p>{product.aroma ? <p><strong>Аромат:</strong> {product.aroma}</p> : null}<h2>Активні компоненти</h2><p>{evidence.active_ingredients.join(", ")}</p><h2>Спосіб застосування</h2><p>{evidence.usage}</p>{evidence.warnings.length ? <><h2>Застереження</h2><ul>{evidence.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></> : null}</div></div></section></main></PageShell>;
}
