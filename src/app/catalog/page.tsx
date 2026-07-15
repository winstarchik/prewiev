import { CatalogControls } from "@/components/catalog-controls";
import { PageShell } from "@/components/store-shell";
import { getPublicProducts } from "@/domain/catalog";

type Query = Record<string, string | string[] | undefined>;
function first(value: Query[string]) { return typeof value === "string" ? value : ""; }

export default async function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  const params = await searchParams;
  const products = getPublicProducts();
  const query = first(params.q);
  const sort = first(params.sort) || "popular";
  const category = first(params.category);
  const availability = first(params.availability);
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Каталог · {products.length} опубліковано</p><h1>Професійний догляд</h1><p>Засоби для очищення, активного догляду, відновлення та щоденного захисту.</p></div></header><section className="shell catalog-page"><CatalogControls query={query} sort={sort} category={category} availability={availability} /><div className="catalog-result-bar" aria-live="polite"><span>Знайдено: {products.length}</span><span>Показано лише перевірені та опубліковані позиції</span></div><div className="empty-state catalog-empty"><div className="empty-state-mark">G</div><h2>Каталог готується до відкриття</h2><p>Усі надані позиції мають статус NEEDS_REVIEW. Ми не показуємо неповні картки та не дозволяємо додавати їх у кошик.</p></div></section></main></PageShell>;
}
