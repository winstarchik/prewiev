import Link from "next/link";
import { PageShell } from "@/components/store-shell";

export function PublicEmptyPage({ eyebrow, title, description, note }: Readonly<{ eyebrow: string; title: string; description: string; note: string }>) {
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div></header><section className="shell empty-state"><div className="empty-state-mark">G</div><h2>Розділ готується до публікації</h2><p>{note}</p><Link className="button secondary" href="/">Повернутися на головну</Link></section></main></PageShell>;
}
