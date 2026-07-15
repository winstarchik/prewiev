import { PageShell } from "@/components/store-shell";

export default function CatalogLoading() {
  return <PageShell><main aria-busy="true"><header className="page-title"><div className="shell"><p className="eyebrow">Каталог</p><h1>Професійний догляд</h1></div></header><div className="shell catalog-skeleton"><span /><span /><span /></div></main></PageShell>;
}
