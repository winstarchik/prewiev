import Link from "next/link";

type CatalogControlsProps = Readonly<{
  query: string;
  sort: string;
  category: string;
  availability: string;
}>;

const categories = [
  ["", "Усі категорії"],
  ["cleansing", "Очищення"],
  ["active-care", "Активний догляд"],
  ["cream", "Креми"],
  ["sun-protection", "Захист"],
] as const;

export function CatalogControls({ query, sort, category, availability }: CatalogControlsProps) {
  return <form className="catalog-controls" action="/catalog" method="get" aria-label="Фільтри каталогу">
    <div className="catalog-search"><label htmlFor="catalog-search">Пошук</label><input id="catalog-search" name="q" type="search" defaultValue={query} placeholder="Назва або категорія" /></div>
    <label>Категорія<select name="category" defaultValue={category}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label>Наявність<select name="availability" defaultValue={availability}><option value="">Усі позиції</option><option value="in-stock">В наявності</option></select></label>
    <label>Сортування<select name="sort" defaultValue={sort}><option value="popular">Популярні</option><option value="price-asc">Від дешевших</option><option value="price-desc">Від дорожчих</option><option value="newest">Новинки</option></select></label>
    <div className="catalog-control-actions"><button className="button primary" type="submit">Застосувати</button><Link className="button secondary" href="/catalog">Скинути</Link></div>
  </form>;
}
