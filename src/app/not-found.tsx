import Link from "next/link";
import { PageShell } from "@/components/store-shell";

export default function NotFound() {
  return <PageShell><main><section className="shell empty-state"><div className="empty-state-mark">G</div><p className="eyebrow">404</p><h1>Сторінку не знайдено</h1><p>Посилання могло бути змінене, або матеріал ще не опублікований.</p><Link className="button primary" href="/">На головну</Link></section></main></PageShell>;
}
