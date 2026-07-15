"use client";

import { PageShell } from "@/components/store-shell";

export default function CatalogError({ reset }: Readonly<{ error: Error; reset: () => void }>) {
  return <PageShell><main><section className="shell empty-state"><div className="empty-state-mark">!</div><h1>Не вдалося завантажити каталог</h1><p>Спробуйте ще раз. Дані чернеток не показуються як резервний варіант.</p><button className="button primary" type="button" onClick={reset}>Спробувати знову</button></section></main></PageShell>;
}
