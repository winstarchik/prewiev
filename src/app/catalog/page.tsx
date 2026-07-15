import Image from "next/image";
import Link from "next/link";

import { CatalogControls } from "@/components/catalog-controls";
import { PageShell } from "@/components/store-shell";
import { getPublicProducts, productImageUrl } from "@/domain/catalog";
import { formatMoney, money } from "@/domain/money";

type Query = Record<string, string | string[] | undefined>;
function first(value: Query[string]) { return typeof value === "string" ? value : ""; }

export default async function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  const params = await searchParams;
  const products = getPublicProducts();
  const query = first(params.q);
  const sort = first(params.sort) || "popular";
  const category = first(params.category);
  const availability = first(params.availability);
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Каталог</p><h1>Професійний догляд</h1><p>Засоби для очищення, активного догляду, відновлення та щоденного захисту.</p></div></header><section className="shell catalog-page"><CatalogControls query={query} sort={sort} category={category} availability={availability} /><div className="catalog-result-bar" aria-live="polite"><span>Знайдено: {products.length}</span><span>Показано доступні позиції</span></div>{products.length ? <div className="evidence-grid">{products.map((product) => <Link className="evidence-card" href={`/products/${product.slug}`} key={product.id}><Image src={productImageUrl(product.image)} alt={`Фото товару ${product.name}`} width={900} height={900} /><div className="evidence-card-body"><p className="eyebrow">GeraMedic</p><h3>{product.name}</h3><p>{product.shortDescription}</p><strong>{formatMoney(money(product.priceMinor))}</strong></div></Link>)}</div> : <div className="empty-state catalog-empty"><div className="empty-state-mark">G</div><h2>Каталог готується до відкриття</h2><p>Доступні товари з’являться тут після завершення підготовки магазину.</p></div>}</section></main></PageShell>;
}
